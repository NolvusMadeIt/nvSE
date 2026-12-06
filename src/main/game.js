const fs = require('fs');
const path = require('path');
const { LocalCasc, readBuildInfo } = require('./casc');
const { decodeBLP, encodePNG } = require('./blp');
const { buildAtlasTable, readWDC5, readSpellSubtext } = require('./wdc5');

class Game {
  constructor(cacheDir, listfilePath) {
    this.cacheDir = cacheDir;
    this.listfilePath = listfilePath;
    this.casc = null;
    this.byPath = null;
    this.byId = null;
    this.atlas = null; this.npcs = null; this.spells = null;
    this.key = null;
  }

  static flavors(wowRoot) {
    const rows = readBuildInfo(wowRoot);
    const out = [];
    for (const r of rows) {
      let folder = null;
      try {
        for (const d of fs.readdirSync(wowRoot)) {
          const fi = path.join(wowRoot, d, '.flavor.info');
          if (fs.existsSync(fi) && fs.readFileSync(fi, 'utf8').split(/\r?\n/)[1] === r.Product) folder = d;
        }
      } catch (e) { void e; }
      out.push({ product: r.Product, version: r.Version, folder });
    }
    return out;
  }

  loadListfile() {
    if (this.byPath) return;
    this.byPath = new Map(); this.byId = new Map();
    for (const l of fs.readFileSync(this.listfilePath, 'utf8').split('\n')) {
      const i = l.indexOf(';');
      if (i < 0) continue;
      const id = Number(l.slice(0, i)), p = l.slice(i + 1).trim().toLowerCase();
      this.byPath.set(p, id); this.byId.set(id, p);
    }
  }

  open(wowRoot, product) {
    if (this.casc) this.casc.close();
    this.casc = new LocalCasc(wowRoot, product);
    this.texIndex = null;
    this.key = this.casc.product + '-' + (this.casc.build['build-name'] || ['x'])[0];
    this.dir = path.join(this.cacheDir, this.key.replace(/[^\w.-]/g, '_'));
    fs.mkdirSync(path.join(this.dir, 'tex'), { recursive: true });
    this.loadListfile();
    this.atlas = null; this.spells = null;
    return { product: this.casc.product, build: this.key };
  }

  normPath(p) {
    let s = String(p).replace(/\\/g, '/').toLowerCase().trim();
    if (!/\.(blp|tga|ttf|otf|xml|lua|toc)$/.test(s)) s += '.blp';
    return s;
  }

  idFor(p) {
    if (/^\d+$/.test(String(p))) return Number(p);
    this.loadListfile();
    return this.byPath.get(this.normPath(p)) || null;
  }

  readRaw(p) {
    if (!this.casc) return null;
    const id = this.idFor(p);
    if (!id) return null;
    try { return this.casc.readFileId(id); } catch (e) { return null; }
  }

  readText(p) {
    const b = this.readRaw(p);
    return b ? b.toString('utf8') : null;
  }

  texturePNG(p) {
    if (!this.casc) return null;
    const id = this.idFor(p);
    if (!id) return null;
    const cf = path.join(this.dir, 'tex', id + '.png');
    if (fs.existsSync(cf)) return fs.readFileSync(cf);
    const b = this.readRaw(id);
    if (!b) return null;
    let png;
    try { png = encodePNG(decodeBLP(b)); } catch (e) { return null; }
    fs.writeFileSync(cf, png);
    return png;
  }

  font(p) { return this.readRaw(p); }

  atlasTable() {
    if (this.atlas) return this.atlas;
    const cf = path.join(this.dir, 'atlas.json');
    if (fs.existsSync(cf)) { this.atlas = JSON.parse(fs.readFileSync(cf, 'utf8')); return this.atlas; }
    const a = this.readRaw(897470), m = this.readRaw(897532);
    this.atlas = a && m ? buildAtlasTable(a, m) : {};
    fs.writeFileSync(cf, JSON.stringify(this.atlas));
    return this.atlas;
  }

  npcTable() {
    if (this.npcs) return this.npcs;
    const cf = path.join(this.dir, 'npcs.json');
    if (fs.existsSync(cf)) { this.npcs = JSON.parse(fs.readFileSync(cf, 'utf8')); return this.npcs; }
    const buf = this.readRaw(841631);
    const out = [];
    if (buf) {
      for (const r of readWDC5(buf)) {
        const name = r.str(0);
        if (!name) continue;
        const dv = r.v[8];
        const disp = Array.isArray(dv) ? (dv.find(x => x) || 0) : (dv || 0);
        out.push([r.id, name, r.str(2) || '', disp]);
      }
      out.sort((a, b) => a[1].localeCompare(b[1]) || a[0] - b[0]);
    }
    this.npcs = out;
    if (out.length) fs.writeFileSync(cf, JSON.stringify(out));
    return out;
  }

  spellTable() {
    if (this.spells) return this.spells;
    if (!this.casc || !this.dir) return null;
    const cf = path.join(this.dir, 'spells4.json');
    if (fs.existsSync(cf)) { try { this.spells = JSON.parse(fs.readFileSync(cf, 'utf8')); return this.spells; } catch (e) { void e; } }
    const out = { n: {}, l: {}, a: [] };
    const nameBuf = this.readRaw(1990283);
    if (!nameBuf) return out;
    for (const r of readWDC5(nameBuf)) { const nm = r.str(0); if (nm) out.n[r.id] = [nm, '', 0, 0]; }
    const sub = this.readRaw(1140089);
    if (sub) { try { for (const [id, t] of readSpellSubtext(sub)) if (out.n[id] && t) out.n[id][1] = t; } catch (e) { void e; } }
    const misc = this.readRaw(1003144);
    if (misc) for (const r of readWDC5(misc)) { const id = r.rel; const icon = r.v[10]; if (id && out.n[id] && !(r.v[1])) { if (icon && !out.n[id][2]) out.n[id][2] = icon; const at = Array.isArray(r.v[0]) ? r.v[0][0] : r.v[0]; out.n[id][3] = at >>> 0; } }
    const lv = this.readRaw(1140079);
    if (lv) for (const r of readWDC5(lv)) { if (r.rel && !r.v[0]) out.l[r.rel] = r.v[3] || r.v[4] || 0; }
    const sla = this.readRaw(1266278);
    if (sla) {
      const rows = readWDC5(sla, true);
      const ix = rows.idIndex;
      for (const r of rows) {
        const v = r.v;
        const first = v[0], last = v[v.length - 1];
        const rm = Array.isArray(first) && ix > 0 ? first : Array.isArray(last) ? last : [0, 0];
        out.a.push([v[ix + 2], v[ix + 1], v[ix + 4] >>> 0, rm[0] >>> 0, (rm[1] || 0) >>> 0, v[ix + 6], v[ix + 3]]);
      }
    }
    out.s = {};
    const sl = this.readRaw(1240935);
    if (sl) {
      const used = new Set(out.a.map(a => a[1]));
      for (const r of readWDC5(sl)) {
        if (!used.has(r.id)) continue;
        const k = r.v.indexOf(r.id);
        out.s[r.id] = [r.str(0) || '', k >= 0 ? r.v[k + 2] || 0 : 0, k >= 0 ? r.v[k + 1] || 0 : 0, k >= 0 ? r.v[k + 6] >>> 0 : 0];
      }
    }
    this.spells = out;
    try { fs.writeFileSync(cf, JSON.stringify(out)); } catch (e) { void e; }
    return out;
  }

  uiFiles(exts) {
    this.loadListfile();
    if (!this.casc) return [];
    this.casc.loadRoot();
    const out = [];
    for (const [id, p] of this.byId) {
      if (!p.startsWith('interface/')) continue;
      if (!exts.some(e => p.endsWith(e))) continue;
      if (this.casc.rootMap.has(id)) out.push(p);
    }
    return out;
  }

  cacheGet(name) {
    if (!this.dir) return null;
    const f = path.join(this.dir, name);
    return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
  }

  cachePut(name, text) {
    if (!this.dir) return;
    fs.writeFileSync(path.join(this.dir, name), text);
  }

  textureDir(prefix = '') {
    if (!this.texIndex) {
      this.loadListfile();
      const has = this.casc ? (this.casc.loadRoot(), id => this.casc.rootMap.has(id)) : () => true;
      const idx = new Map();
      const node = k => { let n = idx.get(k); if (!n) { n = { dirs: new Map(), files: [] }; idx.set(k, n); } return n; };
      for (const [p, id] of this.byPath) {
        if (!p.endsWith('.blp') || !has(id)) continue;
        const parts = p.slice(0, -4).split('/');
        let cur = '';
        for (let i = 0; i < parts.length - 1; i++) {
          const n = node(cur); n.dirs.set(parts[i], (n.dirs.get(parts[i]) || 0) + 1);
          cur += parts[i] + '/';
        }
        node(cur).files.push(parts[parts.length - 1]);
      }
      this.texIndex = idx;
    }
    const n = this.texIndex.get(String(prefix || '').toLowerCase());
    if (!n) return { dirs: [], files: [] };
    return { dirs: [...n.dirs].sort((a, b) => a[0].localeCompare(b[0])).map(([name, count]) => ({ name, count })), files: n.files.slice().sort() };
  }

  searchTextures(q, limit = 200) {
    this.loadListfile();
    q = String(q || '').toLowerCase();
    const out = [];
    const has = this.casc ? (this.casc.loadRoot(), id => this.casc.rootMap.has(id)) : () => true;
    for (const [p, id] of this.byPath) {
      if (!p.endsWith('.blp') || !p.includes(q)) continue;
      if (!has(id)) continue;
      out.push(p.replace(/\.blp$/, ''));
      if (out.length >= limit) break;
    }
    return out;
  }
}

module.exports = { Game };
