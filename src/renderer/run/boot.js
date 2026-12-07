import * as fengari from 'fengari';
import pako from 'pako';
import { Runtime, T, PRELUDE, BLIZZ_LUA, TYPE_NAMES, animSpec, animGroupSpec } from './runtime.js';
import STANDINS from './standins.lua';
import GLOBALSTRINGS from './globalstrings.lua';
import GAMECONST from './gameconst.lua';
import WIDGETIMPL from './widgetimpl.lua';
import { makeMethods } from './methods.js';
import TYPEMETHODS from './typemethods.json';
import APINS from './apinamespaces.json';
import NSFUNCS from './nsfuncs.json';
import RETURNS from './returns.json';
import WLEVENTS from './events.json';
import ENUMDATA from './enumdata.json';
import { buildRegion, walk } from '../ui/engine.js';

const { lua, lauxlib, to_luastring } = fengari;
const lc = s => String(s || '').toLowerCase();
const OT_PROBE = {};
for (const [k, v] of Object.entries(TYPE_NAMES)) {
  const tex = ['texture', 'fontstring', 'line', 'masktexture', 'font'].includes(k);
  OT_PROBE[v] = tex ? { kind: k } : { kind: 'frame', type: k };
}
const CLASSES = { WARRIOR: [1, 'Warrior'], PALADIN: [2, 'Paladin'], HUNTER: [3, 'Hunter'], ROGUE: [4, 'Rogue'], PRIEST: [5, 'Priest'], DEATHKNIGHT: [6, 'Death Knight'], SHAMAN: [7, 'Shaman'], MAGE: [8, 'Mage'], WARLOCK: [9, 'Warlock'], MONK: [10, 'Monk'], DRUID: [11, 'Druid'], DEMONHUNTER: [12, 'Demon Hunter'], EVOKER: [13, 'Evoker'] };

const P = Runtime.prototype;

P.natives = function () {
  const L = this.L;
  this.M = makeMethods(this);
  const M = this.M;
  const knownCache = new Map();
  lua.lua_newtable(L);
  this.fn('call', (id, k, ...a) => {
    const r = this.regs.get(id);
    if (!r) return;
    if (k === '__script') { if (this.ownReg(r)) this.noteSet(r, String(a[0])); return this.scriptSet(r, a[0], a[1], a[2]); }
    if (SETTER.test(k) && this.ownReg(r)) this.noteSet(r, k, a);
    const list = M[k] || [];
    const e = list.find(x => T[x.tag](r));
    const one = /^(GetScrollChild|GetParent|GetFontObject|GetAtlas|GetTexture|GetTextureFilePath|GetTextureFileID)$/.test(k);
    if (!e) return one ? this.multi(undefined) : undefined;
    const v = e.fn(r, ...a);
    if (v && typeof v === 'object' && v.id != null && !v.src && /^Create/.test(k) && this.ownReg(r)) { const cs = this.callsite(); if (cs) v.src = { file: cs.file, line: cs.line, own: true }; }
    return v === undefined && one ? this.multi(undefined) : v;
  });
  this.fn('print', s => this.log(String(s)));
  this.fn('err', (m, tb) => this.error(m, tb));
  this.fn('ev', (ev, d) => { this.events.set(ev, (this.events.get(ev) || 0) + d); });
  this.fn('warn', s => this.warn(s));
  this.fn('now', () => this.now());
  this.fn('chunkdir', (src) => (this.chunkDir && this.chunkDir.get(String(src))) || null);
  const rawfn = (n, f) => { lua.lua_pushcfunction(L, L2 => { try { const r = f(L2); if (r == null) { lua.lua_pushnil(L2); return 1; } lua.lua_pushlstring(L2, r, r.length); return 1; } catch (e) { lua.lua_pushnil(L2); return 1; } }); lua.lua_setfield(L, -2, to_luastring(n)); };
  const argb = (L2, i) => lua.lua_isstring(L2, i) ? lua.lua_tolstring(L2, i) : new Uint8Array(0);
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  rawfn('b64enc', L2 => { const b = argb(L2, 1); let o = ''; for (let i = 0; i < b.length; i += 3) { const n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0); o += B64[n >> 18 & 63] + B64[n >> 12 & 63] + (i + 1 < b.length ? B64[n >> 6 & 63] : '=') + (i + 2 < b.length ? B64[n & 63] : '='); } return to_luastring(o); });
  rawfn('b64dec', L2 => { const b = argb(L2, 1); const out = []; let acc = 0, bits = 0; for (const c of b) { const v = B64.indexOf(String.fromCharCode(c === 45 ? 43 : c === 95 ? 47 : c)); if (v < 0) continue; acc = (acc << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); } } return Uint8Array.from(out); });
  rawfn('hexenc', L2 => { const b = argb(L2, 1); let o = ''; for (const c of b) o += (c < 16 ? '0' : '') + c.toString(16); return to_luastring(o); });
  rawfn('hexdec', L2 => { const s2 = String.fromCharCode(...argb(L2, 1)); const out = []; for (let i = 0; i + 1 < s2.length; i += 2) out.push(parseInt(s2.substr(i, 2), 16)); return Uint8Array.from(out); });
  rawfn('compress', L2 => { const b = argb(L2, 1); const m = lua.lua_tointeger(L2, 2) || 0; const lv = lua.lua_tointeger(L2, 3) || 0; const o = { level: lv === 1 ? 1 : lv === 2 ? 9 : 6 }; return m === 1 ? pako.deflate(b, o) : m === 2 ? pako.gzip(b, o) : pako.deflateRaw(b, o); });
  rawfn('decompress', L2 => { const b = argb(L2, 1); const m = lua.lua_tointeger(L2, 2) || 0; try { return m === 1 ? pako.inflate(b) : m === 2 ? pako.ungzip(b) : pako.inflateRaw(b); } catch (e) { try { return pako.inflate(b); } catch (e2) { return null; } } });
  lua.lua_pushcfunction(L, L2 => { lua.lua_pushvalue(L2, 1); this.objRef = lauxlib.luaL_ref(L2, lua.LUA_REGISTRYINDEX); return 0; });
  lua.lua_setfield(L, -2, to_luastring('objfn'));
  this.fn('known', (ot, k) => {
    const key = ot + '.' + k;
    if (knownCache.has(key)) return knownCache.get(key);
    const probe = OT_PROBE[ot] || { kind: 'frame', type: 'frame' };
    let v = 0;
    if ((M[k] || []).some(x => T[x.tag](probe))) v = 1;
    else if (this.known.has(k) && (!tmAll.size || tmAll.has(k))) v = 2;
    knownCache.set(key, v);
    return v;
  });
  const tmProd = this.wlProd();
  const TM = TYPEMETHODS[tmProd] || TYPEMETHODS.wow;
  const tmSets = new Map(); const tmAll = new Set();
  for (const t in TM) { tmSets.set(t, new Set(TM[t])); for (const k of TM[t]) tmAll.add(k); }
  this.fn('valid', (ot, k) => { const s = tmSets.get(ot); return !s || !tmAll.has(k) || s.has(k); });
  this.gapNames = new Set(tmAll);
  for (const ns of Object.values(NSFUNCS[tmProd] || {})) for (const f of ns) this.gapNames.add(f);
  this.missingTpl = new Map();
  this.noteMissingTpl = t => {
    lauxlib.luaL_traceback(L, L, null, 1);
    const tb = lua.lua_tojsstring(L, -1); lua.lua_pop(L, 1);
    const f = [...tb.matchAll(/\n\s*(?:\[string "([^"]*)"\]|([^:\n]+\.(?:lua|xml))):\d+:/gi)].map(x => lc(x[1] || x[2])).find(x => !/^(prelude|standins|widgetimpl|=)/.test(x));
    const k = f || '';
    if (!this.missingTpl.has(k)) this.missingTpl.set(k, new Set());
    this.missingTpl.get(k).add(t);
  };
  const RT = RETURNS[tmProd] || RETURNS.wow;
  this.fn('apiret', k => RT.api[k] || null);
  const uiret = (t, k, d = 0) => { if (d > 12 || !t) return null; const v = RT.ui[t + ':' + k]; if (v) return v; for (const q of (RT.uiinh[t] || [])) { const r = uiret(q, k, d + 1); if (r) return r; } return null; };
  this.fn('uiret', (t, k) => uiret(t, k));
  const loret = (t, k, d = 0) => { const o = RT.lo[t]; if (!o || d > 12) return null; if (k in o.m) return o.m[k]; for (const q of o.i) { const r = loret(q, k, d + 1); if (r != null) return r; } return null; };
  this.fn('loret', (t, k) => loret(t, k));
  this.fn('frameType', t => this.frameTypeOk(t));
  this.fn('ownFile', f => !!(this.ownFiles && this.ownFiles.has(String(f))));
  this.fn('create', (ftype, name, pid, template, sf, sl) => {
    const p = pid != null ? this.regs.get(pid) : null;
    if (template) for (const t of String(template).split(',').map(s => s.trim()).filter(Boolean)) if (!this.data.templates.has(lc(t)) && !this.data.templates.has(t)) { this.warn('CreateFrame: template "' + t + '" was not found; it is ignored here.'); this.noteMissingTpl(t); }
    const r = this.createFrame(ftype, name || null, p, template || null);
    if (template) r.tpl = String(template);
    if (sf) r.src = { file: String(sf), line: sl || 0, own: !!(this.ownFiles && this.ownFiles.has(String(sf))) };
    return r.id;
  });
  this.fn('postCreate', () => {});
  this.fn('mouseFocus', () => (this.hover ? this.hover.id : undefined));
  this.fn('cursor', () => { const s = this.uiScale; return this.multi(this.cursorPos[0] * s, (this.screen()[1] - this.cursorPos[1]) * s); });
  this.fn('screen', () => this.multi(...this.screen()));
  this.fn('nextFrame', id => { const ids = [...this.regs.values()].filter(r => r.kind === 'frame').map(r => r.id).sort((a, b) => a - b); const i = ids.findIndex(x => x > (id || 0)); return i < 0 ? undefined : ids[i]; });
  this.fn('mod', m => !!this.mods[m]);
  this.fn('cvar', n => this.cvars[lc(n)]);
  this.fn('setcvar', (n, v) => { this.cvars[lc(n)] = v; });
  this.fn('reload', () => { this.reloadAsked = true; this.o.onReload && setTimeout(() => this.o.onReload(), 0); });
  this.fn('build', () => this.isForever() ? this.multi('1.60.1', '70338', 'Nov 04 2026', 16001, '', '', 16001) : this.multi('12.0.0', '60000', 'Dec 1 2026', this.interface || 120000, '', '', this.interface || 120000));
  this.fn('loggedIn', () => !!this.loaded);
  this.fn('player', f => {
    const p = this.o.player || {};
    const cls = (p.class || 'WARLOCK').toUpperCase();
    const c = CLASSES[cls] || [9, 'Warlock'];
    const d = { name: p.name || 'Tester', realm: p.realm || 'Dalaran', class: cls, classID: c[0], className: c[1], race: p.race || 'Orc', raceFile: p.raceFile || 'Orc', raceID: p.raceID || 2, level: p.level || 1, faction: p.faction || 'Horde' };
    return d[f];
  });
  const spellsOf = () => {
    if (this._sp !== undefined) return this._sp;
    const t = this.o.spells;
    if (!t || !t.n) { this._sp = null; return null; }
    const p = this.o.player || {};
    const cls = (p.class || 'WARLOCK').toUpperCase();
    const classID = (CLASSES[cls] || [9])[0], raceID = p.raceID || 2, level = p.level || 1;
    const cb = (1 << (classID - 1)) >>> 0;
    const known = new Set(), lineOf = new Map();
    for (const [sp, line, cm, rlo, rhi, acq, minRank] of t.a) {
      if (acq !== 1 && acq !== 2) continue;
      if (cm && !(cm & cb)) continue;
      const anyRace = !rlo && !rhi;
      if (!anyRace && !(raceID <= 32 ? (rlo >>> (raceID - 1)) & 1 : (rhi >>> (raceID - 33)) & 1)) continue;
      if (!cm && anyRace) continue;
      if (acq === 1 && minRank > 1) continue;
      const lv = t.l[sp];
      if (lv && lv > level) continue;
      if (!t.n[sp]) continue;
      known.add(sp); if (!lineOf.has(sp)) lineOf.set(sp, line);
    }
    const sl = t.s || {};
    const classLines = new Set();
    for (const a of t.a) if (a[2] & cb && sl[a[1]] && sl[a[1]][2] === 7 && (sl[a[1]][3] & 0x400)) classLines.add(a[1]);
    const vis = id => !((t.n[id][3] || 0) & 0xC0);
    const ord = (a, b) => ((t.l[a] || 0) - (t.l[b] || 0)) || (t.n[a][0] < t.n[b][0] ? -1 : t.n[a][0] > t.n[b][0] ? 1 : a - b);
    const general = [...known].filter(id => vis(id) && !classLines.has(lineOf.get(id))).sort(ord);
    const tabs = [{ name: 'General', icon: 136830, ids: general }];
    for (const ln of [...classLines].sort((a, b) => sl[a][0] < sl[b][0] ? -1 : 1)) tabs.push({ name: sl[ln][0], icon: sl[ln][1] || 136235, line: ln, ids: [...known].filter(id => vis(id) && lineOf.get(id) === ln).sort(ord) });
    const book = []; for (const tb of tabs) { tb.off = book.length; book.push(...tb.ids); }
    let byName = null;
    const nameId = nm => {
      if (!byName) { byName = new Map(); for (const id of known) byName.set(t.n[id][0].toLowerCase(), +id); }
      const k = String(nm).toLowerCase();
      if (byName.has(k)) return byName.get(k);
      for (const id in t.n) if (t.n[id][0].toLowerCase() === k) { byName.set(k, +id); return +id; }
      byName.set(k, 0); return 0;
    };
    this._sp = { t, known, book, tabs, nameId, cls: r => !!(r[2] & cb) && (r[5] === 1 || r[5] === 2 || r[5] === 0) };
    return this._sp;
  };
  this.fn('spell', k => {
    const S = spellsOf(); if (!S || k == null) return undefined;
    let id = typeof k === 'number' ? k : (/^\d+$/.test(String(k)) ? +k : S.nameId(k));
    const r = id && S.t.n[id]; if (!r) return undefined;
    return this.multi(id, r[0], r[1] || "", r[2] || 136243, (r[3] || 0) & 0xFF);
  });
  this.fn('spellKnown', id => { const S = spellsOf(); return !!(S && S.known.has(+id)); });
  this.fn('bookN', () => { const S = spellsOf(); return S ? S.book.length : 0; });
  this.fn('bookAt', i => { const S = spellsOf(); return S ? S.book[i - 1] : undefined; });
  this.fn('hasSpellData', () => !!spellsOf());
  this.fn('tabN', () => { const S = spellsOf(); return S ? S.tabs.length : 0; });
  this.fn('tab', i => { const S = spellsOf(); const tb = S && S.tabs[i - 1]; return tb ? this.multi(tb.name, tb.icon, tb.off, tb.ids.length, tb.line || 0) : undefined; });
  this.fn('lvlSpell', (lv, i) => { const S = spellsOf(); if (!S) return undefined; if (!S.byLv) S.byLv = new Map(); let a = S.byLv.get(lv); if (!a) { a = []; const seen = new Set(); for (const r of S.t.a) { const id = r[0]; if (seen.has(id) || S.t.l[id] !== lv || !S.cls(r)) continue; seen.add(id); a.push(id); } S.byLv.set(lv, a); } return a[i - 1]; });
  this.fn('spellLevel', id => { const S = spellsOf(); return S ? S.t.l[id] || 0 : 0; });
  this.fn('meta', (a, k) => { const t = lc(a) === lc(this.o.name) ? this.toc : (this.depTocs && this.depTocs.get(lc(a))); return t ? t[lc(k)] : undefined; });
  this.fn('lodDep', a => !!(this.lodSet && this.lodSet.has(lc(a))));
  this.fn('lazy', k => this.lazyLoad(k));
  this.fn('isLoaded', a => lc(a) === lc(this.o.name) || !!(this.depTocs && this.depTocs.has(lc(a))) || /^blizzard_/i.test(String(a)));
  this.fn('addonName', () => this.o.name);
  this.fn('projectId', () => this.o.projectId || (this.isForever() ? 18 : 1));
  this.fn('atlas', n => { const a = this.data.atlas[lc(n)]; if (!a) return undefined; const nl = a.l > 1 || a.r > 1 ? a.tw : 1, nt = a.t > 1 || a.b > 1 ? a.th : 1; return { width: a.w, height: a.h, rawSize: { x: a.w, y: a.h }, leftTexCoord: a.l / nl, rightTexCoord: a.r / nl, topTexCoord: a.t / nt, bottomTexCoord: a.b / nt, tilesHorizontally: false, tilesVertically: false, file: a.file, filename: String(a.file) }; });
  const wlEv = new Set(WLEVENTS[this.wlProd()] || WLEVENTS.wow); wlEv.add('FRAMES_LOADED');
  this.fn('isEvent', e => !!(this.o.api.events && this.o.api.events[e]) || wlEv.has(e));
  const nsSet = new Set(APINS[tmProd] || APINS.wow);
  this.fn('isNS', n => !!(this.o.api.namespaces && this.o.api.namespaces[n]) || nsSet.has(n));
  this.fn('font', n => { if (!this.data.fonts.has(n) && !this.data.fonts.has(lc(n)) && !this.fontObjs.has(lc(n))) return undefined; return this.fontObject(n) || undefined; });
  this.fn('newFont', n => (n && this.fontObjs.get(String(n).toLowerCase())) || this.newFont(n || null, null));
  this.fn('animTpl', (n, kind) => {
    if (typeof n !== 'string') return undefined;
    const t = this.data.templates.get(lc(n));
    if (!t || !t.el) return undefined;
    const tag = t.el.tagName;
    if (kind === 'group' ? tag !== 'AnimationGroup' : !/^(Animation|Alpha|Translation|LineTranslation|Rotation|Scale|LineScale|Path|FlipBook|TextureCoordTranslation|VertexColor|Scale)$/.test(tag)) return undefined;
    const file = (t.el.ownerDocument && t.el.ownerDocument._wdFile) || 'xml';
    return 'return ' + (kind === 'group' ? animGroupSpec(t.el, file) : animSpec(t.el, file));
  });
  this.fn('tplInfo', n => {
    if (typeof n !== 'string') return undefined;
    const t = this.data.templates.get(lc(n)) || this.data.templates.get(n);
    if (!t || !t.el) return undefined;
    const el = t.el, sz = [...el.children].find(c => c.tagName === 'Size');
    const ad = sz && ([...sz.children].find(c => c.tagName === 'AbsDimension') || sz);
    const kv = [];
    for (const sec of el.children) if (sec.tagName === 'KeyValues') for (const k of sec.children) if (k.tagName === 'KeyValue') kv.push({ key: k.getAttribute('key') || '', keyType: k.getAttribute('keyType') || 'string', type: k.getAttribute('type') || 'string', value: k.getAttribute('value') || '' });
    return { type: el.tagName, width: Number(ad && ad.getAttribute('x')) || 0, height: Number(ad && ad.getAttribute('y')) || 0, inherits: el.getAttribute('inherits') || undefined, sourceLocation: t.source || '', keyValues: kv };
  });
  return 1;
};

const SETTER = /^(Set|Clear|Enable|Disable|Show$|Hide$|Register|Unregister|Lock|Unlock|Add)/;
// the addon line that made a call: the first Lua caller in the addon's own files
P.callsite = function () {
  const L = this.L, ar = new lua.lua_Debug();
  for (let lvl = 1; lvl < 40; lvl++) {
    if (!lua.lua_getstack(L, lvl, ar)) break;
    lua.lua_getinfo(L, to_luastring('Sl'), ar);
    // a native frame in between means the game (a template, an XML script) made this call, not the addon's line
    if (ar.what && /^[CJ]$/.test(fengari.to_jsstring(ar.what))) return null;
    const src = ar.source ? fengari.to_jsstring(ar.source) : '';
    if (src[0] === '@') return this.ownFiles && this.ownFiles.has(src.slice(1)) ? { file: src.slice(1), line: ar.currentline } : null;
  }
  return null;
};
P.ownReg = function (r) {
  for (let x = r; x; x = x.parent) if (x.src) return !!x.src.own;
  return false;
};
// remember which addon line last set each property, for the Properties panel and jump-to-code
P.noteSet = function (r, k, a) {
  const cs = this.callsite();
  if (!cs) return;
  const args = a ? a.slice(0, 6).map(v => v == null ? 'nil' : typeof v === 'string' ? JSON.stringify(v) : typeof v === 'object' ? (v._fn ? 'function' : v.name || (v.id != null ? '<' + (v.type || 'object') + '>' : 'table')) : String(v)) : null;
  if (!r.setBy) r.setBy = new Map();
  const prev = r.setBy.get(k);
  const e = { file: cs.file, line: cs.line, args };
  if (k === 'SetPoint' && prev) { e.all = (prev.all || [prev]).concat([{ file: cs.file, line: cs.line, args }]); }
  if (k === 'ClearAllPoints') r.setBy.delete('SetPoint');
  r.setBy.delete(k); r.setBy.set(k, e);
};
P.scriptSet = function (r, h, has, mouse) {
  r.scripts = r.scripts || {};
  r.scripts[h] = !!has;
  if (has && mouse === 1 && r.kind === 'frame') r.mouse = true;
  if (has && mouse === 2) r.wheel = true;
  if (h === 'OnUpdate') this.callLua('WD_updater', r.id, !!has);
};

P.click = function (r, button, down) {
  if (r.attrs.enabled === 'false') return;
  if (r.type === 'checkbutton') { if (this.checked.has(r)) this.checked.delete(r); else this.checked.add(r); this.changed(); }
  this.callLua('WD_fire', r.id, 'PreClick', button, down);
  this.callLua('WD_fire', r.id, 'OnClick', button, down);
  this.callLua('WD_fire', r.id, 'PostClick', button, down);
};

P.fire = function (ev, ...args) { return this.callLua('WD_event', ev, ...args)[0] || 0; };

const GAME_TYPES = ['standard', 'forever', 'camelot', 'plunderstorm', 'wowhack', 'mainline', 'classic', 'vanilla', 'tbc', 'wrath', 'cata', 'mists', 'wowlabs'];
P.wlProd = function () { return { camelot: 'wowf', forever: 'wowf', vanilla: 'wow_classic_era', mists: 'wow_classic', cata: 'wow_classic', wrath: 'wow_classic', tbc: 'wow_anniversary' }[String(this.o.game || 'Camelot').toLowerCase()] || 'wow'; };
P.isForever = function () { const g = String(this.o.game || 'Camelot').toLowerCase(); return g === 'camelot' || g === 'forever'; };
P.tocSuffixes = function () {
  const g = String(this.o.game || 'Camelot').toLowerCase();
  const m = { camelot: ['_Camelot', '_Forever', '_Mainline'], forever: ['_Camelot', '_Forever', '_Mainline'], standard: ['_Standard', '_Mainline'], mists: ['_Mists', '_Classic'], vanilla: ['_Vanilla', '_Classic'], tbc: ['_TBC', '_BCC', '_Classic'], wrath: ['_Wrath', '_WOTLKC', '_Classic'], cata: ['_Cata', '_Classic'] };
  return [...(m[g] || []), ''];
};
P.pickToc = async function (readFn, name) {
  for (const suf of this.tocSuffixes()) { let t = null; try { t = await readFn(name + suf + '.toc'); } catch { t = null; } if (t != null) return t; }
  return null;
};
P.tocEnv = function () {
  const game = this.o.game || 'Standard';
  const g = game.toLowerCase();
  const classic = ['vanilla', 'tbc', 'wrath', 'cata', 'mists'].includes(g);
  const types = new Set([g, classic ? 'classic' : 'mainline']);
  if (g === 'camelot') types.add('forever');
  return { game, family: classic ? 'Classic' : 'Mainline', locale: this.o.locale || 'enUS', types };
};
P.tocLine = function (line) {
  const env = this.tocEnv();
  let ok = true;
  const out = line.replace(/\[\s*(\w+)(?:\s+([^\]]*))?\]/g, (all, k, v) => {
    const key = k.toLowerCase();
    const list = (v || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
    if (key === 'family') return env.family;
    if (key === 'game') return env.game;
    if (key === 'textlocale' || key === 'regionaltextlocale') return env.locale;
    if (key === 'allowloadgametype') { const known = list.filter(x => GAME_TYPES.includes(x)); if (known.length && !known.some(x => env.types.has(x))) ok = false; return ''; }
    if (key === 'excludeloadgametype') { if (list.some(x => env.types.has(x))) ok = false; return ''; }
    if (key === 'allowloadtextlocale') { if (list.length && !list.includes(env.locale.toLowerCase())) ok = false; return ''; }
    if (key === 'excludeloadtextlocale') { if (list.includes(env.locale.toLowerCase())) ok = false; return ''; }
    if (key === 'allowload') { if (list.length && !list.some(x => x === 'game' || x === 'both')) ok = false; return ''; }
    return all;
  });
  return ok ? out.trim() : null;
};
P.parseToc = function (text) {
  const toc = {}, files = [];
  for (const raw of String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = /^##\s*([^:]+):\s*(.*)$/.exec(line);
    if (m) { const v = this.tocLine(m[2]); if (v != null) toc[lc(m[1].trim())] = v; continue; }
    if (line.startsWith('#')) continue;
    const f = this.tocLine(line);
    if (f) files.push(f);
  }
  return { toc, files };
};

P.enums = function () {
  const en = this.o.api.enums || {};
  const parts = ['Enum = Enum or {}'];
  for (const [name, list] of Object.entries(en)) {
    if (!/^[A-Za-z_][\w]*$/.test(name) || !Array.isArray(list)) continue;
    const kv = list.filter(x => x && /^[A-Za-z_]\w*$/.test(x.name) && isFinite(+x.value)).map(x => x.name + '=' + (+x.value)).join(',');
    parts.push('Enum.' + name + '={' + kv + '}');
    const vals = list.map(x => +x.value).filter(isFinite);
    if (vals.length) parts.push('Enum.' + name + 'Meta={MinValue=' + Math.min(...vals) + ',MaxValue=' + Math.max(...vals) + ',NumValues=' + vals.length + '}');
  }
  const ED = ENUMDATA[this.wlProd()] || ENUMDATA.wow;
  const okk = k => /^[A-Za-z_]\w*$/.test(k);
  const litv = v => typeof v === 'number' ? String(v) : typeof v === 'boolean' ? String(v) : typeof v === 'string' ? JSON.stringify(v) : null;
  for (const [name, vals] of Object.entries(ED.enums)) { if (!okk(name)) continue; const kv = Object.entries(vals).filter(([k, v]) => okk(k) && litv(v) != null); parts.push('do local t = ' + (ED.globals ? '{}' : 'Enum.' + name + ' or {}') + ' Enum.' + name + ' = t ' + kv.map(([k, v]) => 't.' + k + '=' + litv(v)).join(' ') + ' end'); }
  for (const [k, v] of Object.entries(ED.globals || {})) if (okk(k) && litv(v) != null) parts.push('if rawget(_G, "' + k + '") == nil then ' + k + '=' + litv(v) + ' end');
  if (ED.globals && ENUMDATA[this.wlProd()]) parts.push('do local keep = {' + Object.keys(ED.enums).filter(okk).map(k => k + '=true').join(',') + '} for k in pairs(Enum) do if not keep[k] then Enum[k] = nil end end end');
  parts.push('Constants = Constants or {}');
  for (const [name, vals] of Object.entries(ED.consts)) { if (!okk(name) || !vals || typeof vals !== 'object') continue; const kv = Object.entries(vals).filter(([k, v]) => okk(k) && litv(v) != null); parts.push('do local t = Constants.' + name + ' or {} Constants.' + name + ' = t ' + kv.map(([k, v]) => 't.' + k + '=' + litv(v)).join(' ') + ' end'); }
  this.runChunk(parts.join('\n'), '=Enum', [], true);
  this.runChunk('Constants = Constants or {}', '=Constants', [], true);
  const lit = v => typeof v === 'number' ? String(v) : typeof v === 'string' ? JSON.stringify(v) : typeof v === 'boolean' ? String(v) : v && v.ref && /^[\w.]+$/.test(v.ref) ? v.ref : v && v.expr && /^[\w.\s+\-*\/%^()]+$/.test(v.expr) ? v.expr : 'nil';
  const heads = [];
  let later = [];
  for (const [name, list] of Object.entries(this.o.api.constants || {})) {
    if (!/^[A-Za-z_]\w*$/.test(name) || !Array.isArray(list)) continue;
    heads.push('Constants.' + name + '=Constants.' + name + ' or {}');
    for (const x of list) if (x && /^[A-Za-z_]\w*$/.test(x.name)) later.push('{Constants.' + name + ',' + JSON.stringify(x.name) + ',function() return ' + lit(x.value) + ' end}');
  }
  this.runChunk(heads.join('\n'), '=Constants', [], true);
  this.runChunk('local L={' + later.join(',\n') + '}\nfor pass=1,8 do local left={} for _,e in ipairs(L) do local ok,v=pcall(e[3]) if ok and v~=nil then if rawget(e[1],e[2])==nil then e[1][e[2]]=v end else left[#left+1]=e end end if #left==#L then break end L=left end', '=Constants', [], true);
  if (ED.globals && ENUMDATA[this.wlProd()]) this.runChunk('local keep = ' + JSON.stringify(Object.fromEntries(Object.entries(ED.consts).map(([k, v]) => [k, v && typeof v === 'object' ? Object.keys(v) : []]))).replace(/"([A-Za-z_]\w*)":/g, '$1=').replace(/\[/g, '{').replace(/\]/g, '}') + ' for n, t in pairs(Constants) do local ks = keep[n] if not ks then Constants[n] = nil elseif type(t) == "table" then local s = {} for _, k in ipairs(ks) do s[k] = true end for k in pairs(t) do if not s[k] then t[k] = nil end end end end', '=Constants', [], true);
};

P.apiDefaults = function () {
  const api = this.o.api, structs = api.structs || {};
  const val = (t, depth) => {
    if (t === 'number' || /^(luaIndex|time_t|fileID|WOWGUID|BigInteger|size|uiMapID|UiMapPoint)$/.test(t)) return t === 'WOWGUID' ? "''" : '0';
    if (t === 'bool') return 'false';
    if (t === 'cstring' || t === 'string' || t === 'mouseButton' || t === 'kstringPeer') return "''";
    if (t === 'table') return '{}';
    if (structs[t] && depth < 2) return '{' + structs[t].filter(f => !f.nilable && /^[A-Za-z_]\w*$/.test(f.name)).map(f => f.name + '=' + val(f.type, depth + 1)).filter(x => !/=nil$/.test(x)).join(',') + '}';
    if (api.enums[t]) return '0';
    if (/Object$/.test(t)) return 'WD_stubobj()';
    return 'nil';
  };
  const WLRT = RETURNS[this.wlProd()] || RETURNS.wow;
  const lines = ['local A = {}', 'function WD_stubobj() local n = function() end return setmetatable({}, { __index = function() return n end }) end'];
  for (const [full, f] of Object.entries(api.functions || {})) {
    if (!/^[\w.]+$/.test(full)) continue;
    const rets = f.returns.map(r => (r.nilable ? 'nil' : val(r.type, 0)));
    const wl = WLRT.api[full];
    if (wl && wl[0] === '?') { lines.push('A[' + JSON.stringify(full) + ']=function() end'); continue; }
    if (wl && f.returns.some((r, i) => !r.nilable && rets[i] === 'nil')) { lines.push('A[' + JSON.stringify(full) + ']=function() return WD_retvals(' + JSON.stringify(wl) + ') end'); continue; }
    lines.push('A[' + JSON.stringify(full) + ']=function() return ' + (rets.length ? rets.join(',') : 'nil') + ' end');
  }
  lines.push('for k, v in pairs(WD_LEGACY or {}) do if A[k] == nil then if v == WD_LEGACY_N and WD_apistub then v = WD_apistub(k) or v end A[k] = v end end');
  lines.push('WD_APIDEF = A');
  this.runChunk(lines.join('\n'), '=apidefaults', [], true);
};

P.makeUIParent = function () {
  const doc = document.implementation.createDocument(null, 'Ui');
  const e = doc.createElement('Frame');
  e.setAttribute('name', 'UIParent');
  const r = buildRegion(e, null, this.data, {});
  r.anchors = [{ point: 'TOPLEFT', relTo: 'SCREEN', relativePoint: 'TOPLEFT', x: 0, y: 0 }, { point: 'BOTTOMRIGHT', relTo: 'SCREEN', relativePoint: 'BOTTOMRIGHT', x: 0, y: 0 }];
  r.strata = 'MEDIUM'; r.frameLevel = 0; r.hidden = false;
  this.roots.push(r);
  this.uiParent = r;
  this.register(r);
  this.callLua('WD_setglobal', 'WorldFrame', r);
};

P.loadXml = async function (rel, text, read) {
  text = text.replace(/^\uFEFF/, '');
  for (const m of text.matchAll(/<SimpleHTML\b[^>]*\bfile\s*=\s*"([^"]+)"/gi)) await this.prefetchHtml(m[1], read);
  text = text.replace(/<[A-Za-z][^>]*>/g, tag => tag.replace(/\s([A-Za-z_][\w.-]*):[\w.-]+\s*=\s*("[^"]*"|'[^']*')/g, (m, pre) => (pre === 'xmlns' || new RegExp('xmlns:' + pre + '\\s*=').test(text)) ? m : ''));
  const doc = new DOMParser().parseFromString(text, 'text/xml');
  if (doc.querySelector('parsererror')) { const pe = doc.querySelector('parsererror'); const lm = /line (\d+)/i.exec(pe.textContent); this.error(rel + ':' + (lm ? lm[1] : 1) + ': XML error: ' + pe.textContent.split('\n')[0], ''); return; }
  doc._wdSrc = text; doc._wdFile = rel;
  this.addonDocs.add(doc);
  this.data.addXml(text, rel, 10, doc);
  const dir = rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/') + 1) : '';
  const flat = es => es.flatMap(e => e.tagName === 'ScopedModifier' ? flat(Array.from(e.children)) : [e]);
  for (const el of flat(Array.from(doc.documentElement.children))) {
    const tag = el.tagName;
    if (tag === 'Include' || tag === 'Script') {
      const f = el.getAttribute('file');
      if (f) await this.loadFile(dir + f.replace(/\\/g, '/'), read, dir.startsWith('../') ? dir.split('/').slice(0, 2).join('/') + '/' + f.replace(/\\/g, '/') : f.replace(/\\/g, '/'));
      else if (tag === 'Script' && el.textContent.trim()) {
        const idx = text.indexOf(el.textContent);
        const line = idx >= 0 ? text.slice(0, idx).split('\n').length : 1;
        this.runChunk('\n'.repeat(line - 1) + el.textContent, '@' + rel, [this.curName || this.o.name, this.curNs || this.ns]);
      }
      continue;
    }
    if (tag === 'Font' || tag === 'FontFamily') { const n = el.getAttribute('name'); if (n) this.fontObject(n); continue; }
    if (el.getAttribute('intrinsic') === 'true' || !this.xmlTagOk(tag)) continue;
    if (el.getAttribute('virtual') === 'true' || tag === 'Texture' || tag === 'FontString' || tag === 'Animations' || tag === 'AnimationGroup') continue;
    try { this.buildXmlFrame(el); } catch (e) { console.error(e); this.error(rel + ':1: could not build frame ' + (el.getAttribute('name') || tag) + ': ' + e.message, ''); }
  }
};

P.htmlKey = function (f) { return lc(String(f).replace(/\//g, '\\').replace(/^\\+/, '')); };
P.prefetchHtml = async function (file, read) {
  this.htmlFiles = this.htmlFiles || new Map();
  const key = this.htmlKey(file);
  if (this.htmlFiles.has(key)) return;
  const parts = String(file).replace(/\\/g, '/').split('/').filter(Boolean);
  let text = null;
  if (parts.length > 3 && lc(parts[0]) === 'interface' && lc(parts[1]) === 'addons' && this.readDep) { try { text = await this.readDep(parts[2], parts.slice(3).join('/')); } catch { text = null; } }
  this.htmlFiles.set(key, text);
};
P.htmlBlocks = function (html) {
  const out = [];
  const body = html.replace(/<!--[\s\S]*?-->/g, '');
  for (const m of body.matchAll(/<(p|h1|h2|h3)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)) out.push(m[2].replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim());
  return out;
};
P.fillSimpleHtml = function (r) {
  if (!r || r.type !== 'simplehtml' || !r.attrs || !r.attrs.file || !this.htmlFiles) return;
  const html = this.htmlFiles.get(this.htmlKey(r.attrs.file));
  if (!html) return;
  for (const t of this.htmlBlocks(html)) { const fs = this.textureFor(r, 'ARTWORK', null, 0, 'FontString'); fs.text = t; }
};
P.loadFile = async function (rel, read, alt) {
  if (typeof process !== 'undefined' && process.env && process.env.WD_TRACE) console.error('LOAD', rel);
  rel = rel.replace(/\\/g, '/').replace(/^\.\//, '');
  const segs = [];
  for (const q of rel.split('/')) { if (q === '' || q === '.') continue; if (q === '..') { if (segs.length && segs[segs.length - 1] !== '..') segs.pop(); else segs.push('..'); } else segs.push(q); }
  rel = segs.join('/');
  let text;
  let up = 0; while (segs[up] === '..') up++;
  if (up >= 1 && segs.length > up + 1 && this.readDep) {
    const other = segs[up], rest = segs.slice(up + 1).join('/');
    try { text = await this.readDep(other, rest); } catch { text = null; }
    const shown = '../' + other + '/' + rest;
    if (text == null && alt && alt !== rel) return this.loadFile(alt, read);
    if (text == null) { this.warn(shown + ': file listed but not found, skipped like the game does'); return; }
    if (/\.lua$/i.test(rest)) this.runChunk(text, '@' + other + '/' + rest, [this.curName || this.o.name, this.curNs || this.ns]);
    else if (/\.xml$/i.test(rest)) await this.loadXml(shown, text, read);
    return;
  }
  try { text = await read(rel); } catch { text = null; }
  if (text == null && alt && alt !== rel) return this.loadFile(alt, read);
  if (text == null) { this.warn(rel + ': file listed but not found, skipped like the game does'); return; }
  if (!this.curPrefix) { (this.ownFiles || (this.ownFiles = new Set())).add(rel); (this.ownTexts || (this.ownTexts = new Map())).set(rel, text); }
  if (/\.lua$/i.test(rel)) this.runChunk(text, '@' + (this.curPrefix || '') + rel, [this.curName || this.o.name, this.curNs || this.ns]);
  else if (/\.xml$/i.test(rel)) await this.loadXml(rel, text, read);
};

P.buildLazy = function (files) {
  const idx = new Map(), text = new Map();
  const rank = p => (/\/(classic|vanilla|wrath|cata|mists|tbc|bcc|era)\b|_(classic|vanilla|wrath|cata|mists|tbc|bcc|era)\.lua$/i.test(p) ? 1 : 0);
  const lod = new Set();
  for (const f of files || []) if (f && f.text && /\.toc$/.test(f.path) && (/^##\s*LoadOnDemand\s*:\s*1/mi.test(f.text) || /^##\s*OnlyBetaAndPTR\s*:\s*1/mi.test(f.text))) lod.add(f.path.split('/').slice(0, 3).join('/'));
  const gt = this.isForever() ? 'camelot' : 'mainline';
  const boot = new Map();
  for (const f of files || []) {
    if (!f || !f.text || !/\.toc$/.test(f.path)) continue;
    const ad = f.path.split('/').slice(0, 3).join('/');
    if (!lod.has(ad)) continue;
    for (const ln of f.text.split(/\r?\n/)) {
      if (!/\[Bootstrap\]/i.test(ln)) continue;
      const al = /\[AllowLoadGameType\s+([^\]]+)\]/i.exec(ln), ex = /\[ExcludeLoadGameType\s+([^\]]+)\]/i.exec(ln);
      if (al && !al[1].toLowerCase().split(/[\s,]+/).includes(gt)) continue;
      if (ex && ex[1].toLowerCase().split(/[\s,]+/).includes(gt)) continue;
      const file = ln.replace(/\[[^\]]*\]\s*$/g, '').replace(/\s+\[[^\]]*\]/g, '').trim().replace(/\\/g, '/').toLowerCase();
      if (!file || !/\.lua$/.test(file)) continue;
      if (!boot.has(ad)) boot.set(ad, []);
      boot.get(ad).push(file);
    }
  }
  const isBoot = p => {
    const ad = p.split('/').slice(0, 3).join('/'), list = boot.get(ad);
    if (!list) return false;
    const rel = p.slice(ad.length + 1);
    return list.some(b => { if (!b.includes('[')) return rel === b; const re = new RegExp('^' + b.replace(/[.]/g, '\\.').replace(/\[family\]/g, 'mainline').replace(/\[game\]/g, gt) + '$'); return re.test(rel); });
  };
  // login-screen addons (## AllowLoad: Glue) never load in the game world
  const glue = new Set();
  for (const f of files || []) if (f && f.text && /\.toc$/.test(f.path) && /^##\s*AllowLoad\s*:\s*Glue\s*$/mi.test(f.text)) glue.add(f.path.split('/').slice(0, 3).join('/'));
  for (const f of files || []) {
    if (!f || !f.text || !/\.lua$/.test(f.path)) continue;
    if (glue.has(f.path.split('/').slice(0, 3).join('/'))) continue;
    text.set(f.path, f.text);
    // a load-on-demand addon's files only run when an addon that depends on it loads, never by global name
    if (lod.has(f.path.split('/').slice(0, 3).join('/')) && !isBoot(f.path)) continue;
    for (const m of f.text.matchAll(/^(?:function\s+([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)\s*[:(]|([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)\s*=[^=])/gm)) {
      const k = m[1] || m[2];
      if (k === 'local' || k === 'function') continue;
      const a = idx.get(k);
      if (!a) idx.set(k, [f.path]); else if (!a.includes(f.path)) a.push(f.path);
    }
  }
  for (const a of idx.values()) a.sort((x, y) => rank(x) - rank(y) || x.length - y.length);
  this.lazyIdx = idx; this.lazyText = text; this.lazyDone = new Set();
  this.bootPaths = [...text.keys()].filter(p => isBoot(p) && lod.has(p.split('/').slice(0, 3).join('/')));
  // each game addon's files in its TOC order (through the XML files it lists), so a file pulled in on demand gets the files the game would already have run
  const xml = new Map();
  for (const f of files || []) if (f && f.text && /\.xml$/.test(f.path)) xml.set(f.path, f.text);
  const order = new Map(), deps = new Map(), tocs = new Map();
  for (const f of files || []) if (f && f.text && /\.toc$/.test(f.path)) { const ad = f.path.split('/').slice(0, 3).join('/'); if (!tocs.has(ad)) tocs.set(ad, []); tocs.get(ad).push(f); }
  const norm = r => { const out = []; for (const x of r.split('/')) { if (x === '..') out.pop(); else if (x && x !== '.') out.push(x); } return out.join('/'); };
  for (const [ad, list] of tocs) {
    const name = ad.split('/')[2], fam = this.isForever() ? '' : '_mainline';
    const toc = list.find(f => f.path.toLowerCase() === ad + '/' + name + fam + '.toc') || list.find(f => f.path.toLowerCase() === ad + '/' + name + '.toc') || list[0];
    const seq = [], seen = new Set();
    const add = (full, depth) => {
      if (seen.has(full) || depth > 12) return; seen.add(full);
      if (/\.lua$/.test(full)) { if (text.has(full)) seq.push(full); return; }
      const x = xml.get(full); if (!x) return;
      const dir = full.split('/').slice(0, -1).join('/');
      for (const m of x.matchAll(/file\s*=\s*"([^"]+)"/gi)) add(norm(dir + '/' + m[1].replace(/\\/g, '/').toLowerCase()), depth + 1);
    };
    const dl = [];
    for (const ln of toc.text.split(/\r?\n/)) {
      const t = ln.trim(); if (!t) continue;
      const dm = /^##\s*(?:RequiredDeps|Dependencies|Dep\w*)\s*:\s*(.+)$/i.exec(t);
      if (dm) { for (const d of dm[1].split(/[\s,]+/)) if (d) dl.push('interface/addons/' + d.toLowerCase()); continue; }
      if (t.startsWith('#')) continue;
      const al = /\[AllowLoadGameType\s+([^\]]+)\]/i.exec(t), ex = /\[ExcludeLoadGameType\s+([^\]]+)\]/i.exec(t);
      if (al && !al[1].toLowerCase().split(/[\s,]+/).includes(gt)) continue;
      if (ex && ex[1].toLowerCase().split(/[\s,]+/).includes(gt)) continue;
      const rel = t.replace(/\s+\[(?!family\]|game\])[^\]]*\]/gi, '').trim().replace(/\\/g, '/').toLowerCase().replace(/\[family\]/g, 'mainline').replace(/\[game\]/g, gt);
      if (/\.(lua|xml)$/.test(rel)) add(norm(ad + '/' + rel), 0);
    }
    if (seq.length) order.set(ad, seq);
    if (dl.length) deps.set(ad, dl);
  }
  this.lazyDeps = deps;
  this.lazyOrder = order;
};

// the files an addon's TOC lists before this one, which the game would already have run
P.lazyBefore = function (p) {
  const ad = p.split('/').slice(0, 3).join('/'), out = [], seen = new Set([ad]);
  const dep = a => { for (const d of (this.lazyDeps && this.lazyDeps.get(a)) || []) { if (seen.has(d)) continue; seen.add(d); dep(d); out.push(...((this.lazyOrder && this.lazyOrder.get(d)) || [])); } };
  dep(ad);
  const seq = (this.lazyOrder && this.lazyOrder.get(ad)) || [], i = seq.indexOf(p);
  if (i > 0) out.push(...seq.slice(0, i));
  return out;
};

P.lazyLoad = function (k) {
  const a = this.lazyIdx && this.lazyIdx.get(String(k));
  if (!a) return false;
  for (const p of a) {
    if (this.lazyDone.has(p)) continue;
    this.lazyDone.add(p);
    this.runLazyFile(p);
    if (String(k).includes('.') || this.lazyHas(k)) return true;
  }
  return false;
};

// a game file runs with its own addon's name and private table, the same one every other file of that addon gets
P.runLazyFile = function (p) {
  for (const q of this.lazyBefore(p)) if (!this.lazyDone.has(q)) { this.lazyDone.add(q); this.runLazyFile(q); }
  const e = this.nsFor(p);
  if (this.blizzNames) this.blizzNames.add(p.split('/').pop());
  const run = () => this.runChunk(this.lazyText.get(p), '@' + p.replace(/^interface\/addons\//, ''), [e.name, e.t], true);
  if (!this._early) return run();
  // while the game UI is still being built, a file that fails is tried again once every frame exists
  const own = !this._deferWarn; if (own) this._deferWarn = [];
  const n = this._deferWarn.length, ok = run();
  if (!ok) { this._deferWarn.length = n; (this._lazyRetry || (this._lazyRetry = [])).push(p); }
  if (own) { const w = this._deferWarn; this._deferWarn = null; for (const x of w) this.warn(x); }
  return ok;
};

P.nsFor = function (path) {
  const m = /addons\/([^/]+)\//i.exec(String(path || '')); const raw = m ? m[1] : 'Blizzard'; const key = raw.toLowerCase();
  const bns = this.bns || (this.bns = new Map());
  if (!bns.has(key)) { lua.lua_newtable(this.L); bns.set(key, { name: (this.data && this.data.addonNames && this.data.addonNames[key]) || raw.replace(/^blizzard_/i, 'Blizzard_').replace(/_(\w)/g, (a, c) => '_' + c.toUpperCase()), t: { _ref: lauxlib.luaL_ref(this.L, lua.LUA_REGISTRYINDEX) } }); }
  return bns.get(key);
};

P.lazyHas = function (k) {
  const L = this.L, top = lua.lua_gettop(L);
  lua.lua_pushglobaltable(L);
  lua.lua_pushstring(L, to_luastring(String(k)));
  lua.lua_rawget(L, -2);
  const has = !lua.lua_isnil(L, -1);
  lua.lua_settop(L, top);
  return has;
};

P.start = async function ({ tocText, read, readDep, blizz, blizzLazy, saved }) {
  const L = this.L;
  // the picked files go into the lazy index too, so one that needs a global from a later picked file loads that file first
  const bpath = b => 'interface/addons/' + String(b.path || '').replace(/^interface\/addons\//, '');
  this.buildLazy([...(blizz || []).filter(b => b.text).map(b => ({ path: bpath(b), text: b.text })), ...(blizzLazy || [])]);
  this.readDep = readDep;
  this.natives();
  const st = lauxlib.luaL_loadbuffer(L, to_luastring(PRELUDE), null, to_luastring('=prelude'));
  if (st !== lua.LUA_OK) throw new Error('prelude: ' + lua.lua_tojsstring(L, -1));
  lua.lua_rotate(L, -2, 1);
  if (lua.lua_pcall(L, 1, 0, 0) !== lua.LUA_OK) throw new Error('prelude: ' + lua.lua_tojsstring(L, -1));
  this.enums();
  this.runChunk(WIDGETIMPL, '=widgetimpl', [], false);
  this.runChunk(GLOBALSTRINGS, '=GlobalStrings', [], true);
  this.runChunk(GAMECONST, '=GameConstants', [], true);
  this.apiDefaults();
  this.runChunk(STANDINS.slice(0, STANDINS.indexOf('local function def(')), '=apidefaults', [], true);
  const bnsFor = p => this.nsFor(p);
  this.blizzNames = new Set((blizz || []).map(b => String(b.name || '').toLowerCase()));
  // a game file that fails here usually needs a frame its XML builds later; it runs again once those frames exist
  const retry = [];
  this._early = true;
  this._deferWarn = [];
  for (const b of blizz || []) if (b.text) {
    const bp = bpath(b); if (this.lazyDone.has(bp)) continue; this.lazyDone.add(bp);
    for (const q of this.lazyBefore(bp)) if (!this.lazyDone.has(q)) { this.lazyDone.add(q); this.runLazyFile(q); }
    const e = bnsFor(b.path), n = this._deferWarn.length;
    if (!this.runChunk(b.text, '@' + b.name, [e.name, e.t], true)) { this._deferWarn.length = n; retry.push(b); }
  }
  { const w = this._deferWarn; this._deferWarn = null; for (const x of w) this.warn(x); }
  this.runChunk('if WD_EXPRCONST then WD_EXPRCONST() end', '=GameConstants', [], true);
  this.callLua('WD_after');
  this.runChunk(STANDINS, '=standins', [], true);
  { const nsf = NSFUNCS[this.wlProd()]; if (nsf) { const lst = Object.entries(nsf).filter(([n]) => /^(C_\w+|Kiosk)$/.test(n)); this.runChunk('local NSF = {' + lst.map(([n, fs]) => n + '={' + fs.map(f => JSON.stringify(f)).join(',') + '}').join(',') + '}\nWD_nsFinalize(NSF)', '=namespaces', [], true); } }
  this.makeUIParent();
  for (const p of this.bootPaths || []) {
    if (this.lazyDone.has(p)) continue;
    this.lazyDone.add(p);
    this.runLazyFile(p);
  }
  this._early = false;
  for (const b of retry) { const e = bnsFor(b.path); this.runChunk(b.text, '@' + b.name, [e.name, e.t], true); }
  for (const p of this._lazyRetry || []) this.runLazyFile(p);
  this._lazyRetry = null;
  const { toc, files } = this.parseToc(tocText);
  this.toc = toc;
  this.interface = parseInt((toc.interface || '').split(',')[0], 10) || 0;
  lua.lua_newtable(L);
  this.ns = { _ref: lauxlib.luaL_ref(L, lua.LUA_REGISTRYINDEX) };
  const gt = this.createFrame('GameTooltip', 'GameTooltip', this.uiParent, this.data.templates.has('gametooltiptemplate') || this.data.templates.has('GameTooltipTemplate') ? 'GameTooltipTemplate' : null);
  gt.hidden = true; gt.strata = 'TOOLTIP';
  this.callLua('WD_tooltip', gt);
  this.svNames = [...(toc.savedvariables || '').split(','), ...(toc.savedvariablespercharacter || '').split(',')].map(s => s.trim()).filter(Boolean);
  if (saved) this.runChunk(saved, '=SavedVariables', [], false);
  this.depTocs = new Map();
  const depNames = t => [t.dependencies, t.requireddeps, t.optionaldeps, ...Object.keys(t).filter(k => /^dep/.test(k)).map(k => t[k])].filter(Boolean).join(',').split(',').map(x => x.trim()).filter(Boolean);
  const loadDep = async (dep, chain) => {
    const key = lc(dep);
    if (key === lc(this.o.name) || this.depTocs.has(key) || chain.has(key) || /^blizzard_/.test(key) || !readDep) return;
    let tt = null;
    tt = await this.pickToc(rel => readDep(dep, rel), dep);
    if (tt == null) return;
    const parsed = this.parseToc(tt);
    const next = new Set(chain); next.add(key);
    for (const d of depNames(parsed.toc)) await loadDep(d, next);
    if (this.depTocs.has(key)) return;
    this.depTocs.set(key, parsed.toc);
    lua.lua_newtable(L);
    const ns = { _ref: lauxlib.luaL_ref(L, lua.LUA_REGISTRYINDEX) };
    this.curName = dep; this.curNs = ns; this.curPrefix = dep + '/';
    const rd = rel => readDep(dep, rel);
    const sv = [...(parsed.toc.savedvariables || '').split(','), ...(parsed.toc.savedvariablespercharacter || '').split(',')].map(x => x.trim()).filter(Boolean);
    for (const f of parsed.files) await this.loadFile(f, rd);
    this.curName = null; this.curNs = null; this.curPrefix = null;
    this.depSV = (this.depSV || []).concat(sv);
    this.fire('ADDON_LOADED', dep);
  };
  this.lodSet = new Set([...depNames(toc), ...[toc.dependencies, toc.requireddeps].filter(Boolean).join(',').split(',')].map(x => lc(String(x).trim())).filter(x => /^blizzard_/.test(x)));
  for (const d of depNames(toc)) await loadDep(d, new Set());
  const reqNames = t => [t.dependencies, t.requireddeps, ...Object.keys(t).filter(k => /^dep/.test(k)).map(k => t[k])].filter(Boolean).join(',').split(',').map(x => x.trim()).filter(Boolean);
  const missing = reqNames(toc).filter(d => !/^blizzard_/i.test(d) && !this.depTocs.has(lc(d))).filter((d, i, a) => a.findIndex(x => lc(x) === lc(d)) === i);
  if (missing.length) {
    this.error(this.o.name + ' needs ' + missing.join(', ') + ', which ' + (missing.length > 1 ? 'are' : 'is') + ' not in your AddOns folder. The game will not load this addon without ' + (missing.length > 1 ? 'them' : 'it') + '.', '');
    this.loaded = true; this.changed(); return;
  }
  for (const f of files) await this.loadFile(f, read);
  this.loaded = true;
  this.fire('ADDON_LOADED', this.o.name);
  this.fire('VARIABLES_LOADED');
  this.fire('SPELLS_CHANGED');
  this.fire('PLAYER_LOGIN');
  this.fire('PLAYER_ENTERING_WORLD', true, false);
  this.fire('LOADING_SCREEN_DISABLED');
  this.changed();
};

P.savedText = function () {
  if (!this.svNames || !this.svNames.length) return '';
  return this.callLua('WD_dumpsv', ...this.svNames)[0] || '';
};

P.tick = function (dt) { this.callLua('WD_tick', dt); if (this._sizeQ && this._sizeQ.size) { const q = [...this._sizeQ]; this._sizeQ.clear(); for (const r of q) { const g = this.rect(r); this.callLua('WD_fire', r.id, 'OnSizeChanged', g.r - g.l, g.b - g.t); } } };

export function blizzPicks(paths) {
  const have = new Set(paths);
  return BLIZZ_LUA.map(p => 'interface/addons/' + p).filter(p => have.has(p));
}

export function blizzLazyPaths(paths) {
  const picked = new Set(blizzPicks(paths));
  return (paths || []).filter(p => /^interface\/addons\/(blizzard_[^/]+|middleclass)\/.*\.(lua|toc|xml)$/.test(p) && !/apidocumentation/.test(p) && !picked.has(p));
}

export { Runtime };
