import * as fengari from 'fengari';
import { Runtime, T, PRELUDE, BLIZZ_LUA, TYPE_NAMES } from './runtime.js';
import STANDINS from './standins.lua';
import { makeMethods } from './methods.js';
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
    if (k === '__script') return this.scriptSet(r, a[0], a[1], a[2]);
    const list = M[k] || [];
    const e = list.find(x => T[x.tag](r));
    if (!e) return;
    return e.fn(r, ...a);
  });
  this.fn('print', s => this.log(String(s)));
  this.fn('err', (m, tb) => this.error(m, tb));
  this.fn('ev', (ev, d) => { this.events.set(ev, (this.events.get(ev) || 0) + d); });
  this.fn('warn', s => this.warn(s));
  this.fn('now', () => this.now());
  lua.lua_pushcfunction(L, L2 => { lua.lua_pushvalue(L2, 1); this.objRef = lauxlib.luaL_ref(L2, lua.LUA_REGISTRYINDEX); return 0; });
  lua.lua_setfield(L, -2, to_luastring('objfn'));
  this.fn('known', (ot, k) => {
    const key = ot + '.' + k;
    if (knownCache.has(key)) return knownCache.get(key);
    const probe = OT_PROBE[ot] || { kind: 'frame', type: 'frame' };
    let v = 0;
    if ((M[k] || []).some(x => T[x.tag](probe))) v = 1;
    else if (this.known.has(k)) v = 2;
    knownCache.set(key, v);
    return v;
  });
  this.fn('frameType', t => this.frameTypeOk(t));
  this.fn('create', (ftype, name, pid, template) => {
    const p = pid != null ? this.regs.get(pid) : null;
    if (template) for (const t of String(template).split(',').map(s => s.trim()).filter(Boolean)) if (!this.data.templates.has(lc(t)) && !this.data.templates.has(t)) this.warn('CreateFrame: template "' + t + '" was not found; it is ignored here.');
    const r = this.createFrame(ftype, name || null, p, template || null);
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
  this.fn('build', () => this.multi('12.0.0', '60000', 'Dec 1 2026', this.interface || 120000, '', '', this.interface || 120000));
  this.fn('loggedIn', () => !!this.loaded);
  this.fn('player', f => {
    const p = this.o.player || {};
    const cls = (p.class || 'WARLOCK').toUpperCase();
    const c = CLASSES[cls] || [9, 'Warlock'];
    const d = { name: p.name || 'Tester', realm: p.realm || 'Dalaran', class: cls, classID: c[0], className: c[1], race: p.race || 'Orc', raceFile: p.raceFile || 'Orc', raceID: p.raceID || 2, level: p.level || 80, faction: p.faction || 'Horde' };
    return d[f];
  });
  this.fn('meta', (a, k) => (lc(a) === lc(this.o.name) ? this.toc[lc(k)] : undefined));
  this.fn('isLoaded', a => lc(a) === lc(this.o.name) || /^blizzard_/i.test(String(a)));
  this.fn('addonName', () => this.o.name);
  this.fn('projectId', () => this.o.projectId || 1);
  this.fn('atlas', n => { const a = this.data.atlas[lc(n)]; if (!a) return undefined; const nl = a.l > 1 || a.r > 1 ? a.tw : 1, nt = a.t > 1 || a.b > 1 ? a.th : 1; return { width: a.w, height: a.h, rawSize: { x: a.w, y: a.h }, leftTexCoord: a.l / nl, rightTexCoord: a.r / nl, topTexCoord: a.t / nt, bottomTexCoord: a.b / nt, tilesHorizontally: false, tilesVertically: false, file: a.file, filename: String(a.file) }; });
  this.fn('isEvent', e => !!(this.o.api.events && this.o.api.events[e]));
  this.fn('isNS', n => !!(this.o.api.namespaces && this.o.api.namespaces[n]));
  this.fn('font', n => { if (!this.data.fonts.has(n) && !this.data.fonts.has(lc(n)) && !this.fontObjs.has(lc(n))) return undefined; return this.fontObject(n) || undefined; });
  this.fn('newFont', n => this.newFont(n || null, null));
  return 1;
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

P.parseToc = function (text) {
  const toc = {}, files = [];
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = /^##\s*([^:]+):\s*(.*)$/.exec(line);
    if (m) { toc[lc(m[1].trim())] = m[2].trim(); continue; }
    if (line.startsWith('#')) continue;
    files.push(line.replace(/\[[^\]]*\]/g, '').trim());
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
  this.runChunk(parts.join('\n'), '=Enum', [], true);
  this.runChunk('Constants = Constants or {}', '=Constants', [], true);
  const lit = v => typeof v === 'number' ? String(v) : typeof v === 'string' ? JSON.stringify(v) : typeof v === 'boolean' ? String(v) : v && v.ref && /^[\w.]+$/.test(v.ref) ? v.ref : 'nil';
  let later = [];
  for (const [name, list] of Object.entries(this.o.api.constants || {})) {
    if (!/^[A-Za-z_]\w*$/.test(name) || !Array.isArray(list)) continue;
    const kv = list.filter(x => x && /^[A-Za-z_]\w*$/.test(x.name)).map(x => x.name + '=' + lit(x.value)).join(',');
    later.push('Constants.' + name + '={' + kv + '}');
  }
  for (let pass = 0; pass < 3 && later.length; pass++) later = later.filter(c => !this.runChunk(c, '=Constants', [], true));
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
    return 'nil';
  };
  const lines = ['local A = {}'];
  for (const [full, f] of Object.entries(api.functions || {})) {
    if (!/^[\w.]+$/.test(full)) continue;
    const rets = f.returns.map(r => (r.nilable ? 'nil' : val(r.type, 0)));
    lines.push('A[' + JSON.stringify(full) + ']=function() return ' + (rets.length ? rets.join(',') : 'nil') + ' end');
  }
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
  const doc = new DOMParser().parseFromString(text, 'text/xml');
  if (doc.querySelector('parsererror')) { const pe = doc.querySelector('parsererror'); const lm = /line (\d+)/i.exec(pe.textContent); this.error(rel + ':' + (lm ? lm[1] : 1) + ': XML error: ' + pe.textContent.split('\n')[0], ''); return; }
  doc._wdSrc = text; doc._wdFile = rel;
  this.addonDocs.add(doc);
  this.data.addXml(text, rel, 10, doc);
  const dir = rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/') + 1) : '';
  for (const el of Array.from(doc.documentElement.children)) {
    const tag = el.tagName;
    if (tag === 'Include' || tag === 'Script') {
      const f = el.getAttribute('file');
      if (f) await this.loadFile(dir + f.replace(/\\/g, '/'), read);
      else if (tag === 'Script' && el.textContent.trim()) {
        const idx = text.indexOf(el.textContent);
        const line = idx >= 0 ? text.slice(0, idx).split('\n').length : 1;
        this.runChunk('\n'.repeat(line - 1) + el.textContent, '@' + rel, [this.o.name, this.ns]);
      }
      continue;
    }
    if (tag === 'Font' || tag === 'FontFamily') { const n = el.getAttribute('name'); if (n) this.fontObject(n); continue; }
    if (el.getAttribute('virtual') === 'true' || tag === 'Texture' || tag === 'FontString' || tag === 'Animations' || tag === 'AnimationGroup') continue;
    try { this.buildXmlFrame(el); } catch (e) { console.error(e); this.error(rel + ':1: could not build frame ' + (el.getAttribute('name') || tag) + ': ' + e.message, ''); }
  }
};

P.loadFile = async function (rel, read) {
  rel = rel.replace(/\\/g, '/').replace(/^\.\//, '');
  let text;
  try { text = await read(rel); } catch { text = null; }
  if (text == null) { this.error(rel + ':0: file listed but not found', ''); return; }
  if (/\.lua$/i.test(rel)) this.runChunk(text, '@' + rel, [this.o.name, this.ns]);
  else if (/\.xml$/i.test(rel)) await this.loadXml(rel, text, read);
};

P.start = async function ({ tocText, read, blizz, saved }) {
  const L = this.L;
  this.natives();
  const st = lauxlib.luaL_loadbuffer(L, to_luastring(PRELUDE), null, to_luastring('=prelude'));
  if (st !== lua.LUA_OK) throw new Error('prelude: ' + lua.lua_tojsstring(L, -1));
  lua.lua_rotate(L, -2, 1);
  if (lua.lua_pcall(L, 1, 0, 0) !== lua.LUA_OK) throw new Error('prelude: ' + lua.lua_tojsstring(L, -1));
  this.enums();
  for (const b of blizz || []) if (b.text) this.runChunk(b.text, '@' + b.name, [], true);
  this.callLua('WD_after');
  this.apiDefaults();
  this.runChunk(STANDINS, '=standins', [], true);
  this.makeUIParent();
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
  const out = [];
  for (const base of BLIZZ_LUA) {
    const c = paths.filter(p => new RegExp('/blizzard_sharedxml(base)?/((mainline|shared)/)?' + base.replace('.', '\\.') + '$').test(p));
    const rank = p => (p.includes('blizzard_sharedxmlbase/') ? 0 : 3) + (p.includes('/shared/') ? 1 : p.includes('/mainline/') ? 2 : 0);
    const seen = new Set();
    c.sort((a, b) => rank(a) - rank(b));
    for (const p of c) { const k = p; if (seen.has(k)) continue; seen.add(k); out.push(p); }
  }
  return out;
}

export { Runtime };
