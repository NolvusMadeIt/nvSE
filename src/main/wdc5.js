function readWDC5(b, withIdx) {
  if (b.toString('latin1', 0, 4) !== 'WDC5') throw new Error('Not WDC5');
  let o = 136;
  const h = [];
  for (let i = 0; i < 9; i++) h.push(b.readUInt32LE(o + i * 4));
  const [rc, fc, rs, , , , , , loc] = h; void rc; void loc;
  const flags = b.readUInt16LE(o + 36), idx = b.readUInt16LE(o + 38); void flags;
  const rest = [];
  for (let i = 0; i < 7; i++) rest.push(b.readUInt32LE(o + 40 + i * 4));
  const [, , , fsis, cds, pds, sc] = rest;
  o += 68;
  const secs = [];
  for (let i = 0; i < sc; i++) {
    secs.push({ off: b.readUInt32LE(o + 8), nrec: b.readUInt32LE(o + 12), strsz: b.readUInt32LE(o + 16), ore: b.readUInt32LE(o + 20), idls: b.readUInt32LE(o + 24), rels: b.readUInt32LE(o + 28), omc: b.readUInt32LE(o + 32), ctc: b.readUInt32LE(o + 36) });
    o += 40;
  }
  o += 4 * fc;
  const fsi = [];
  for (let i = 0; i < fsis / 24; i++) {
    const q = o + i * 24;
    fsi.push({ ob: b.readUInt16LE(q), sb: b.readUInt16LE(q + 2), ads: b.readUInt32LE(q + 4), cmp: b.readUInt32LE(q + 8), v1: b.readUInt32LE(q + 12), v2: b.readUInt32LE(q + 16), v3: b.readUInt32LE(q + 20) });
  }
  o += fsis;
  const pal = b.subarray(o, o + pds); o += pds;
  const com = b.subarray(o, o + cds); o += cds;
  let p = 0, c = 0;
  for (const f of fsi) {
    if (f.cmp === 3 || f.cmp === 4) { f.pal = pal.subarray(p, p + f.ads); p += f.ads; }
    if (f.cmp === 2) {
      f.com = new Map();
      for (let k = 0; k < f.ads / 8; k++) f.com.set(com.readUInt32LE(c + k * 8), com.readUInt32LE(c + k * 8 + 4));
      c += f.ads;
    }
  }
  const tot = secs.reduce((a, s) => a + s.nrec, 0) * rs;
  const allStr = Buffer.concat(secs.map(s => b.subarray(s.off + s.nrec * rs, s.off + s.nrec * rs + s.strsz)));
  const out = [];
  let recbase = 0;
  const bitsOf = (rb, ob, sb) => {
    let v = 0n;
    const start = ob >> 3, end = Math.min(rb.length, (ob + sb + 7) >> 3);
    for (let i = end - 1; i >= start; i--) v = (v << 8n) | BigInt(rb[i]);
    return Number((v >> BigInt(ob - start * 8)) & ((1n << BigInt(sb)) - 1n));
  };
  for (const s of secs) {
    const recdat = b.subarray(s.off, s.off + s.nrec * rs);
    let q = s.off + s.nrec * rs + s.strsz;
    const ids = [];
    for (let k = 0; k < s.idls / 4; k++) ids.push(b.readUInt32LE(q + k * 4));
    q += s.idls;
    const copies = [];
    for (let k = 0; k < s.ctc; k++) copies.push([b.readUInt32LE(q + k * 8), b.readUInt32LE(q + k * 8 + 4)]);
    q += s.ctc * 8 + s.omc * 6;
    const rel = new Map();
    if (s.rels) {
      const n = b.readUInt32LE(q); q += 12;
      for (let k = 0; k < n; k++) rel.set(b.readUInt32LE(q + k * 8 + 4), b.readUInt32LE(q + k * 8));
      q += 8 * n;
    }
    const sec = [];
    for (let r = 0; r < s.nrec; r++) {
      const rb = recdat.subarray(r * rs, (r + 1) * rs);
      const vals = fsi.map(f => {
        if (f.cmp === 0) {
          const n = f.sb >> 3, st = f.ob >> 3;
          if (n > 4) { const a = []; for (let k = 0; k < n / 4; k++) a.push(rb.readUInt32LE(st + 4 * k)); return a; }
          let v = 0; for (let k = n - 1; k >= 0; k--) v = v * 256 + rb[st + k]; return v;
        }
        if (f.cmp === 1 || f.cmp === 5) {
          let v = bitsOf(rb, f.ob, f.sb);
          if (f.cmp === 5 && f.sb < 32 && (v >> (f.sb - 1)) & 1) v -= Math.pow(2, f.sb);
          return v;
        }
        if (f.cmp === 2) return null;
        if (f.cmp === 3) return f.pal.readUInt32LE(bitsOf(rb, f.ob, f.sb) * 4);
        if (f.cmp === 4) { const i = bitsOf(rb, f.ob, f.sb), a = []; for (let k = 0; k < f.v3; k++) a.push(f.pal.readUInt32LE((i * f.v3 + k) * 4)); return a; }
        return null;
      });
      const id = ids.length ? ids[r] : vals[idx];
      fsi.forEach((f, fi) => { if (f.cmp === 2) vals[fi] = f.com.has(id) ? f.com.get(id) : f.v1; });
      const base = recbase + r * rs;
      const str = fi => {
        const pos = base + (fsi[fi].ob >> 3) + vals[fi] - tot;
        if (pos < 0 || pos >= allStr.length) return '';
        const e = allStr.indexOf(0, pos);
        return allStr.toString('utf8', pos, e < 0 ? allStr.length : e);
      };
      sec.push({ id, v: vals, rel: rel.get(r), str });
    }
    out.push(...sec);
    const byId = new Map(sec.map(x => [x.id, x]));
    for (const [nid, src] of copies) { const x = byId.get(src); if (x) out.push({ ...x, id: nid }); }
    recbase += s.nrec * rs;
  }
  if (withIdx) out.idIndex = idx;
  return out;
}

function readSpellSubtext(b) {
  const o = 136;
  const flags = b.readUInt16LE(o + 36);
  const sc = b.readUInt32LE(o + 64);
  const res = new Map();
  if (!(flags & 1)) { for (const r of readWDC5(b)) res.set(r.id, r.str(0)); return res; }
  let q0 = o + 68;
  for (let i = 0; i < sc; i++) {
    const h = q0 + i * 40;
    const nrec = b.readUInt32LE(h + 12), ore = b.readUInt32LE(h + 20), idls = b.readUInt32LE(h + 24), rels = b.readUInt32LE(h + 28), omc = b.readUInt32LE(h + 32), ctc = b.readUInt32LE(h + 36);
    void nrec;
    if (!omc) continue;
    let q = ore;
    const ids = []; for (let k = 0; k < idls / 4; k++) ids.push(b.readUInt32LE(q + k * 4)); q += idls;
    const copies = []; for (let k = 0; k < ctc; k++) copies.push([b.readUInt32LE(q + k * 8), b.readUInt32LE(q + k * 8 + 4)]); q += ctc * 8;
    const om = []; for (let k = 0; k < omc; k++) om.push([b.readUInt32LE(q + k * 6), b.readUInt16LE(q + k * 6 + 4)]); q += omc * 6;
    if (rels) { const n = b.readUInt32LE(q); q += 12 + 8 * n; }
    const oid = []; for (let k = 0; k < omc; k++) oid.push(b.readUInt32LE(q + k * 4));
    const idl = ids.length ? ids : oid;
    om.forEach(([ofs, sz], k) => { if (!sz) return; const e = b.indexOf(0, ofs); res.set(idl[k], b.toString('utf8', ofs, e < 0 || e > ofs + sz ? ofs + sz : e)); });
    for (const [nid, src] of copies) if (res.has(src)) res.set(nid, res.get(src));
  }
  return res;
}

function buildAtlasTable(atlasBuf, memberBuf) {
  const atlases = new Map();
  for (const r of readWDC5(atlasBuf)) atlases.set(r.id, { file: r.v[1], w: r.v[3], h: r.v[4] });
  const table = {};
  for (const r of readWDC5(memberBuf)) {
    const a = atlases.get(r.v[2]);
    if (!a) continue;
    const name = r.str(0);
    if (!name) continue;
    table[name.toLowerCase()] = { name, file: a.file, tw: a.w, th: a.h, w: r.v[3], h: r.v[4], l: r.v[5], r: r.v[6], t: r.v[7], b: r.v[8] };
  }
  return table;
}

module.exports = { readWDC5, buildAtlasTable, readSpellSubtext };
