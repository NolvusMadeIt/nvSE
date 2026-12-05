import * as fengari from 'fengari';
import { Runtime, T, PRELUDE, BLIZZ_LUA, TYPE_NAMES } from './runtime.js';
import STANDINS from './standins.lua';
import GLOBALSTRINGS from './globalstrings.lua';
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
  this.fn('meta', (a, k) => { const t = lc(a) === lc(this.o.name) ? this.toc : (this.depTocs && this.depTocs.get(lc(a))); return t ? t[lc(k)] : undefined; });
  this.fn('isLoaded', a => lc(a) === lc(this.o.name) || !!(this.depTocs && this.depTocs.has(lc(a))) || /^blizzard_/i.test(String(a)));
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

const GAME_TYPES = ['standard', 'forever', 'camelot', 'plunderstorm', 'wowhack', 'mainline', 'classic', 'vanilla', 'tbc', 'wrath', 'cata', 'mists', 'wowlabs'];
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
  text = text.replace(/<[A-Za-z][^>]*>/g, tag => tag.replace(/\s([A-Za-z_][\w.-]*):[\w.-]+\s*=\s*("[^"]*"|'[^']*')/g, (m, pre) => (pre === 'xmlns' || new RegExp('xmlns:' + pre + '\\s*=').test(text)) ? m : ''));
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
        this.runChunk('\n'.repeat(line - 1) + el.textContent, '@' + rel, [this.curName || this.o.name, this.curNs || this.ns]);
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
  if (text == null) { this.warn(rel + ': file listed but not found, skipped like the game does'); return; }
  if (/\.lua$/i.test(rel)) this.runChunk(text, '@' + (this.curPrefix || '') + rel, [this.curName || this.o.name, this.curNs || this.ns]);
  else if (/\.xml$/i.test(rel)) await this.loadXml(rel, text, read);
};

P.start = async function ({ tocText, read, readDep, blizz, saved }) {
  const L = this.L;
  this.natives();
  const st = lauxlib.luaL_loadbuffer(L, to_luastring(PRELUDE), null, to_luastring('=prelude'));
  if (st !== lua.LUA_OK) throw new Error('prelude: ' + lua.lua_tojsstring(L, -1));
  lua.lua_rotate(L, -2, 1);
  if (lua.lua_pcall(L, 1, 0, 0) !== lua.LUA_OK) throw new Error('prelude: ' + lua.lua_tojsstring(L, -1));
  this.enums();
  this.runChunk(GLOBALSTRINGS, '=GlobalStrings', [], true);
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
  for (const d of depNames(toc)) await loadDep(d, new Set());
  const reqNames = t => [t.dependencies, t.requireddeps, ...Object.keys(t).filter(k => /^dep/.test(k)).map(k => t[k])].filter(Boolean).join(',').split(',').map(x => x.trim()).filter(Boolean);
  const missing = reqNames(toc).filter(d => !/^blizzard_/i.test(d) && !this.depTocs.has(lc(d)));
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

export { Runtime };
