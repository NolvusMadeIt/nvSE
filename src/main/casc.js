const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function readBuildInfo(root) {
  const p = path.join(root, '.build.info');
  if (!fs.existsSync(p)) return [];
  const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/).filter(Boolean);
  const head = lines[0].split('|').map(h => h.split('!')[0]);
  return lines.slice(1).map(l => {
    const v = l.split('|'); const o = {};
    head.forEach((h, i) => { o[h] = v[i]; });
    return o;
  });
}

function parseConfig(text) {
  const o = {};
  for (const l of text.split(/\r?\n/)) {
    const m = l.match(/^([\w-]+)\s*=\s*(.*)$/);
    if (m) o[m[1]] = m[2].trim().split(/\s+/);
  }
  return o;
}

function blte(b) {
  if (b.readUInt32BE(0) !== 0x424c5445) throw new Error('Not BLTE');
  const hs = b.readUInt32BE(4);
  const chunks = [];
  let p;
  if (hs === 0) { chunks.push([b.length - 8, 0]); p = 8; }
  else {
    const n = b.readUInt32BE(8) & 0xffffff;
    for (let i = 0; i < n; i++) chunks.push([b.readUInt32BE(12 + i * 24), b.readUInt32BE(16 + i * 24)]);
    p = hs;
  }
  const out = [];
  for (const [cs, us] of chunks) {
    const c = b.subarray(p, p + cs); p += cs;
    const t = c[0];
    if (t === 0x4e) out.push(c.subarray(1));
    else if (t === 0x5a) out.push(zlib.inflateSync(c.subarray(1)));
    else if (t === 0x46) out.push(blte(c.subarray(1)));
    else if (t === 0x45) out.push(Buffer.alloc(us));
    else throw new Error('Unknown BLTE chunk ' + t);
  }
  return Buffer.concat(out);
}

class LocalCasc {
  constructor(wowRoot, product) {
    this.root = wowRoot;
    const rows = readBuildInfo(wowRoot);
    if (!rows.length) throw new Error('No .build.info in ' + wowRoot);
    let row = rows.find(r => r.Product === product) || rows.find(r => r.Active === '1') || rows[0];
    this.product = row.Product;
    this.dataDir = path.join(wowRoot, 'Data');
    const bk = row['Build Key'];
    this.build = parseConfig(fs.readFileSync(path.join(this.dataDir, 'config', bk.slice(0, 2), bk.slice(2, 4), bk), 'utf8'));
    this.index = new Map();
    this.loadIndexes();
    this.fds = new Map();
    this.encoding = null;
    this.rootMap = null;
  }

  loadIndexes() {
    const dir = path.join(this.dataDir, 'data');
    const best = {};
    for (const f of fs.readdirSync(dir)) {
      const m = f.match(/^([0-9a-f]{2})([0-9a-f]{8})\.idx$/i);
      if (!m) continue;
      const b = m[1].toLowerCase(), v = parseInt(m[2], 16);
      if (!best[b] || best[b].v < v) best[b] = { v, f };
    }
    for (const b of Object.keys(best)) {
      const buf = fs.readFileSync(path.join(dir, best[b].f));
      const hhs = buf.readUInt32LE(0);
      const sizeBytes = buf[8 + 4];
      const offBytes = buf[8 + 5];
      const keyBytes = buf[8 + 6];
      const offBits = buf[8 + 7];
      let p = 8 + hhs;
      p = (p + 15) & ~15;
      const es = buf.readUInt32LE(p); p += 8;
      const rec = keyBytes + offBytes + sizeBytes;
      const end = p + es;
      const mask = Math.pow(2, offBits);
      for (; p + rec <= end; p += rec) {
        const key = buf.toString('hex', p, p + keyBytes);
        if (this.index.has(key)) continue;
        let raw = 0;
        for (let i = 0; i < offBytes; i++) raw = raw * 256 + buf[p + keyBytes + i];
        const archive = Math.floor(raw / mask);
        const offset = raw % mask;
        const size = buf.readUInt32LE(p + keyBytes + offBytes);
        this.index.set(key, [archive, offset, size]);
      }
    }
  }

  readEKey(ekeyHex) {
    const e = this.index.get(ekeyHex.slice(0, 18).toLowerCase());
    if (!e) return null;
    const [archive, offset, size] = e;
    let fd = this.fds.get(archive);
    if (fd === undefined) {
      fd = fs.openSync(path.join(this.dataDir, 'data', 'data.' + String(archive).padStart(3, '0')), 'r');
      this.fds.set(archive, fd);
    }
    const buf = Buffer.alloc(size);
    fs.readSync(fd, buf, 0, size, offset);
    return blte(buf.subarray(30));
  }

  loadEncoding() {
    if (this.encoding) return;
    const b = this.readEKey(this.build.encoding[1]);
    const ckSize = b[3], ekSize = b[4];
    const pageKB = b.readUInt16BE(5);
    const pcnt = b.readUInt32BE(9);
    const espec = b.readUInt32BE(18);
    const tbl = 22 + espec;
    const pages = tbl + pcnt * 32;
    const first = [];
    for (let i = 0; i < pcnt; i++) first.push(b.toString('hex', tbl + i * 32, tbl + i * 32 + ckSize));
    this.encoding = { b, ckSize, ekSize, pageSize: pageKB * 1024, pages, first };
  }

  ckeyToEkey(ckeyHex) {
    this.loadEncoding();
    const E = this.encoding;
    const k = ckeyHex.toLowerCase();
    let lo = 0, hi = E.first.length - 1, pi = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (E.first[mid] <= k) { pi = mid; lo = mid + 1; } else hi = mid - 1;
    }
    if (pi < 0) return null;
    const start = E.pages + pi * E.pageSize, end = start + E.pageSize;
    let q = start;
    while (q + 6 + E.ckSize <= end) {
      const kc = E.b[q];
      if (kc === 0) break;
      const c = E.b.toString('hex', q + 6, q + 6 + E.ckSize);
      if (c === k) return E.b.toString('hex', q + 6 + E.ckSize, q + 6 + E.ckSize + E.ekSize);
      q += 6 + E.ckSize + E.ekSize * kc;
    }
    return null;
  }

  readCKey(ckeyHex) {
    const ek = this.ckeyToEkey(ckeyHex);
    return ek ? this.readEKey(ek) : null;
  }

  loadRoot() {
    if (this.rootMap) return;
    const b = this.readCKey(this.build.root[0]);
    const m = new Map();
    let p = 0, ver = 1, allowNoName = false;
    if (b.readUInt32LE(0) === 0x4d465354) {
      const hsz = b.readUInt32LE(4), v = b.readUInt32LE(8);
      if (hsz < 100) {
        ver = v;
        const tot = b.readUInt32LE(12), named = b.readUInt32LE(16);
        p = hsz; allowNoName = named < tot;
      } else {
        const tot = hsz, named = v;
        p = 12; allowNoName = named < tot; ver = 1;
      }
      while (p < b.length) {
        let n, cf, loc;
        if (ver >= 2) {
          n = b.readUInt32LE(p); loc = b.readUInt32LE(p + 4);
          cf = b.readUInt32LE(p + 8) | b.readUInt32LE(p + 12) | (b[p + 16] << 17);
          p += 17;
        } else {
          n = b.readUInt32LE(p); cf = b.readUInt32LE(p + 4); loc = b.readUInt32LE(p + 8); p += 12;
        }
        const idsAt = p; p += 4 * n;
        const ckAt = p; p += 16 * n;
        if (!(allowNoName && (cf & 0x10000000))) p += 8 * n;
        let f = -1;
        for (let i = 0; i < n; i++) {
          f += b.readInt32LE(idsAt + i * 4) + 1;
          if (!m.has(f) || (loc & 0x2)) m.set(f, b.toString('hex', ckAt + i * 16, ckAt + i * 16 + 16));
        }
      }
    } else {
      while (p < b.length) {
        const n = b.readUInt32LE(p), loc = b.readUInt32LE(p + 8); p += 12;
        const idsAt = p; p += 4 * n;
        let f = -1;
        for (let i = 0; i < n; i++) {
          f += b.readInt32LE(idsAt + i * 4) + 1;
          const ck = b.toString('hex', p + i * 24, p + i * 24 + 16);
          if (!m.has(f) || (loc & 0x2)) m.set(f, ck);
        }
        p += 24 * n;
      }
    }
    this.rootMap = m;
  }

  readFileId(id) {
    this.loadRoot();
    const ck = this.rootMap.get(Number(id));
    return ck ? this.readCKey(ck) : null;
  }

  close() { for (const fd of this.fds.values()) fs.closeSync(fd); this.fds.clear(); }
}

module.exports = { LocalCasc, readBuildInfo, blte, parseConfig };
