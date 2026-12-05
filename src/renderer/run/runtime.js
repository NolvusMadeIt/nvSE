import * as fengari from 'fengari';
import { buildRegion, Layout, walk, FRAME_TYPES } from '../ui/engine.js';
import { makeMeasure } from '../ui/draw.js';
import PRELUDE from './prelude.lua';

const { lua, lauxlib, lualib, to_luastring, to_jsstring } = fengari;
const lc = s => String(s || '').toLowerCase();
const TYPE_NAMES = { frame: 'Frame', button: 'Button', checkbutton: 'CheckButton', editbox: 'EditBox', slider: 'Slider', statusbar: 'StatusBar', scrollframe: 'ScrollFrame', cooldown: 'Cooldown', gametooltip: 'GameTooltip', model: 'Model', playermodel: 'PlayerModel', dressupmodel: 'DressUpModel', modelscene: 'ModelScene', messageframe: 'MessageFrame', scrollingmessageframe: 'ScrollingMessageFrame', simplehtml: 'SimpleHTML', colorselect: 'ColorSelect', minimap: 'Minimap', auracontainer: 'AuraContainer', texture: 'Texture', fontstring: 'FontString', line: 'Line', masktexture: 'MaskTexture', font: 'Font' };
const BLIZZ_LUA = ["blizzard_sharedxmlbase/compat.lua", "blizzard_sharedxmlbase/errorutil.lua", "blizzard_sharedxmlbase/mixin.lua", "blizzard_sharedxmlbase/tableutil.lua", "blizzard_sharedxmlbase/enumutil.lua", "blizzard_sharedxmlbase/localeutil.lua", "blizzard_sharedxmlbase/functionutil.lua", "blizzard_sharedxmlbase/objectupdater.lua", "blizzard_sharedxmlbase/mathutil.lua", "blizzard_sharedxmlbase/exportutil.lua", "blizzard_sharedxmlbase/rectangle.lua", "blizzard_sharedxmlbase/textureutil.lua", "blizzard_sharedxmlbase/addonutil.lua", "blizzard_sharedxmlbase/flags.lua", "blizzard_sharedxmlbase/event.lua", "blizzard_sharedxmlbase/callbackregistry.lua", "blizzard_sharedxmlbase/callbackregistrant.lua", "blizzard_sharedxmlbase/globalcallbackregistry.lua", "blizzard_sharedxmlbase/cvarutil.lua", "blizzard_sharedxmlbase/templateinfocache.lua", "blizzard_sharedxmlbase/frameutil.lua", "blizzard_sharedxmlbase/framefactory.lua", "blizzard_sharedxmlbase/securetypes.lua", "blizzard_sharedxmlbase/proxyutil.lua", "blizzard_sharedxmlbase/pools.lua", "blizzard_sharedxmlbase/buttonstatebehavior.lua", "blizzard_sharedxmlbase/environmentutil.lua", "blizzard_sharedxmlbase/color.lua", "blizzard_sharedxmlbase/colorswatch.lua", "blizzard_sharedxmlbase/framewatcher.lua", "blizzard_sharedxmlbase/taggableobject.lua", "blizzard_sharedxmlbase/timedcallback.lua", "blizzard_sharedxmlbase/regionlayoutmanager.lua", "blizzard_sharedxmlbase/modelsceneutil.lua", "blizzard_sharedxmlbase/anchorutil.lua", "blizzard_sharedxmlbase/curveconstants.lua", "blizzard_sharedxmlbase/timerutil.lua", "blizzard_sharedxml/shared/localizationmachinery.lua", "blizzard_sharedxml/sharedconstants.lua", "blizzard_sharedxml/colorutil.lua", "blizzard_sharedxml/addonutil.lua", "blizzard_sharedxml/classcolors.lua", "blizzard_sharedxml/sharedcolorconstants.lua", "blizzard_sharedxml/linkutil.lua", "blizzard_sharedxml/interfaceutil.lua", "blizzard_sharedxml/unitutil.lua", "blizzard_sharedxml/accountutil.lua", "blizzard_sharedxml/gamerulesutil.lua", "blizzard_sharedxml/mainline/gamerulesutil.lua", "blizzard_sharedxml/formattingutil.lua", "blizzard_sharedxml/tabgroup.lua", "blizzard_sharedxml/smoothstatusbar.lua", "blizzard_sharedxml/predictedsetting.lua", "blizzard_sharedxml/secureutil.lua", "blizzard_sharedxml/timeutil.lua", "blizzard_sharedxml/benchmarkutil.lua", "blizzard_sharedxml/mainline/nineslicelayouts.lua", "blizzard_sharedxml/nineslice.lua", "blizzard_sharedxml/easingutil.lua", "blizzard_sharedxml/bindingutil.lua", "blizzard_sharedxml/inpututil.lua", "blizzard_sharedxml/eventutil.lua", "blizzard_sharedxml/regionutil.lua", "blizzard_sharedxml/sortutil.lua", "blizzard_sharedxml/gridlayoututil.lua", "blizzard_sharedxml/scriptanimationutil.lua", "blizzard_sharedxml/stringutil.lua", "blizzard_sharedxml/typeutil.lua", "blizzard_sharedxml/circularbuffer.lua", "blizzard_sharedxml/fontableframemixin.lua", "blizzard_sharedxml/spline.lua", "blizzard_sharedxml/layoutframe.lua", "blizzard_sharedxml/managedlayoutframe.lua", "blizzard_sharedxml/spacetofitlayoutframe.lua", "blizzard_sharedxml/scaletofitframe.lua", "blizzard_sharedxml/bulletpoint.lua", "blizzard_sharedxml/keycommand.lua", "blizzard_sharedxml/pixelutilsecure.lua", "blizzard_sharedxml/pixelutil.lua", "blizzard_sharedxml/tablebuilder.lua", "blizzard_sharedxml/shared/vaserrorlookup.lua", "blizzard_sharedxml/selectablebutton.lua", "blizzard_sharedxml/buttongroup.lua", "blizzard_sharedxml/shared/button/uibuttontemplate.lua", "blizzard_sharedxml/shared/button/threeslicebuttontemplate.lua", "blizzard_sharedxml/shared/button/iconbuttontemplate.lua", "blizzard_sharedxml/shared/frame/eventframe.lua", "blizzard_sharedxml/shared/frame/eventbutton.lua", "blizzard_sharedxml/shared/frame/eventscrollframe.lua", "blizzard_sharedxml/shared/frame/eventeditbox.lua", "blizzard_sharedxml/shared/frametemplate/ringedframetemplate.lua", "blizzard_sharedxml/scriptedanimations/scriptedanimationeffects.lua", "blizzard_sharedxml/scriptedanimations/scriptanimatedmodelsceneactor.lua", "blizzard_sharedxml/scriptedanimations/scriptanimatedeffectcontroller.lua", "blizzard_sharedxml/scriptedanimations/scriptanimatedmodelscene.lua", "blizzard_sharedxml/dataprovider.lua", "blizzard_sharedxml/indexrangedataprovider.lua", "blizzard_sharedxml/treelistdataprovider.lua", "blizzard_sharedxml/interpolator.lua", "blizzard_sharedxml/sequencer.lua", "blizzard_sharedxml/shared/slider/minimalslider.lua", "blizzard_sharedxml/shared/scroll/scrollutil.lua", "blizzard_sharedxml/shared/scroll/scrollcontroller.lua", "blizzard_sharedxml/shared/scroll/scrollboxpadding.lua", "blizzard_sharedxml/shared/scroll/scrollboxviewutil.lua", "blizzard_sharedxml/shared/scroll/scrollboxstride.lua", "blizzard_sharedxml/shared/scroll/scrollboxview.lua", "blizzard_sharedxml/shared/scroll/scrollboxlistview.lua", "blizzard_sharedxml/shared/scroll/scrollboxlinearview.lua", "blizzard_sharedxml/shared/scroll/scrollboxbiaxalview.lua", "blizzard_sharedxml/shared/scroll/scrollboxtreeview.lua", "blizzard_sharedxml/shared/scroll/scrollboxsequenceview.lua", "blizzard_sharedxml/shared/scroll/scrollboxgridview.lua", "blizzard_sharedxml/shared/scroll/scrollbox.lua", "blizzard_sharedxml/shared/scroll/scrollbar.lua", "blizzard_sharedxml/shared/scroll/scrolltemplates.lua", "blizzard_sharedxml/shared/scroll/trimscrollbar.lua", "blizzard_sharedxml/mainline/scroll/oribosscrollbar.lua", "blizzard_sharedxml/shared/scroll/minimalscrollbar.lua", "blizzard_sharedxml/shared/buttontray/buttontrayutil.lua", "blizzard_sharedxml/shared/buttontray/buttontray.lua", "blizzard_sharedxml/dump.lua", "blizzard_sharedxml/mixinutil.lua", "blizzard_sharedxml/debugbarmanager.lua", "blizzard_sharedxml/scrollabletabscontainer.lua", "blizzard_sharedxml/shared/tabsystem/tabsystemtemplates.lua", "blizzard_sharedxml/shared/tabsystem/tabsystemowner.lua", "blizzard_sharedxml/shared/selector/blizzard_selectorui.lua", "blizzard_sharedxml/shared/selector/blizzard_gridselectorui.lua", "blizzard_sharedxml/shared/selector/blizzard_scrollboxselector.lua", "blizzard_sharedxml/helptip.lua", "blizzard_sharedxml/scrollingmessageframe.lua", "blizzard_sharedxml/dropdowntogglebutton.lua", "blizzard_sharedxml/animationtemplates.lua", "blizzard_sharedxml/modelscenetemplates.lua", "blizzard_sharedxml/modelscenecontrolframe.lua", "blizzard_sharedxml/shared/modelscenecameras/cameraregistry.lua", "blizzard_sharedxml/shared/modelscenecameras/camerabasemixin.lua", "blizzard_sharedxml/shared/modelscenecameras/orbitcameramixin.lua", "blizzard_sharedxml/modelscenemixin.lua", "blizzard_sharedxml/modelsceneactormixin.lua", "blizzard_sharedxml/sharedtooltiptemplates.lua", "blizzard_sharedxml/loopingsoundeffect.lua", "blizzard_sharedxml/mainline/soundkitconstants.lua", "blizzard_sharedxml/propertybindingmixin.lua", "blizzard_sharedxml/propertybutton.lua", "blizzard_sharedxml/propertyfontstring.lua", "blizzard_sharedxml/propertyslider.lua", "blizzard_sharedxml/pingabletype.lua", "blizzard_sharedxml/blizzard_radialwheel.lua", "blizzard_sharedxml/shared/loadsystem/loadsystemtemplates.lua", "blizzard_sharedxml/mainline/scrolldefine.lua", "blizzard_sharedxml/securescrolltemplates.lua", "blizzard_sharedxml/secureuipaneltemplates.lua", "blizzard_sharedxml/spinner.lua", "blizzard_sharedxml/mainline/shareduipaneltemplates.lua", "blizzard_sharedxml/portraitframe.lua", "blizzard_sharedxml/mainline/sharedcollectionutil.lua", "blizzard_sharedxml/mainline/sharedcollectiontemplates.lua", "blizzard_sharedxml/custombindingbuttonmixin.lua", "blizzard_sharedxml/shared/tabs/minimaltab.lua", "blizzard_sharedxml/shared/button/uipanelbuttontemplates.lua", "blizzard_sharedxml/shared/dialog/dialogtemplates.lua", "blizzard_sharedxml/dialogutil.lua", "blizzard_sharedxml/shared/inputbox/inputboxtemplates.lua", "blizzard_sharedxml/sharedbasiccontrols.lua", "blizzard_sharedxml/mainline/uidropdownmenu.lua", "blizzard_sharedxml/mainline/uidropdownmenutemplates.lua", "blizzard_sharedxml/shared/frame/mainmenuframetemplates.lua", "blizzard_sharedxml/mainline/sound.lua", "blizzard_sharedxml/mainline/modelframes.lua", "blizzard_sharedxml/mainline/modelframemixin.lua", "blizzard_sharedxml/mainline/modelcontrolbuttonmixin.lua", "blizzard_sharedxml/modelpreviewframe.lua", "blizzard_sharedxml/charactermodelframemixin.lua", "blizzard_sharedxml/toolwindowownermixin.lua", "blizzard_sharedxml/alertframeintrinsic.lua", "blizzard_sharedxml/mainline/majorfactionrenownsharedtemplates.lua", "blizzard_sharedxml/hybridscrollframe.lua", "blizzard_sharedxml/shared/localization.lua", "blizzard_sharedxml/listtemplates.lua", "blizzard_sharedxml/moneyformatter.lua", "blizzard_sharedxml/marchingants.lua", "blizzard_sharedxml/backdrop.lua", "blizzard_sharedxmlgame/shared/localization.lua", "blizzard_sharedxmlgame/mainline/localization.lua", "blizzard_sharedxmlgame/tooltip/tooltiputil.lua", "blizzard_sharedxmlgame/tooltip/tooltipdatahandler.lua", "blizzard_sharedxmlgame/tooltip/tooltipdatarules.lua", "blizzard_sharedxmlgame/tooltip/tooltipcomparisonmanager.lua", "blizzard_sharedxmlgame/staticmodelinfo.lua", "blizzard_sharedxmlgame/dressupmodelframemixin.lua", "blizzard_sharedxmlgame/mainline/lootspecialization.lua", "blizzard_sharedxmlgame/compactunitframesconstants.lua", "blizzard_poibutton/poibuttonhighlightmanager.lua", "blizzard_poibutton/poibuttonutil.lua", "blizzard_poibutton/poibutton.lua", "blizzard_poibutton/poibuttonowner.lua", "blizzard_gametooltip/mainline/gametooltip.lua"];
const HANDLER_ARGS = { OnEvent: 'self, event, ...', OnClick: 'self, button, down', OnUpdate: 'self, elapsed', OnEnter: 'self, motion', OnLeave: 'self, motion', OnMouseDown: 'self, button', OnMouseUp: 'self, button, upInside', OnMouseWheel: 'self, delta', OnKeyDown: 'self, key', OnKeyUp: 'self, key', OnChar: 'self, text', OnValueChanged: 'self, value, userInput', OnTextChanged: 'self, userInput', OnDragStart: 'self, button', OnDragStop: 'self', OnSizeChanged: 'self, width, height', OnVerticalScroll: 'self, offset', OnHorizontalScroll: 'self, offset', OnScrollRangeChanged: 'self, xrange, yrange', OnAttributeChanged: 'self, name, value', OnTooltipSetItem: 'self', OnHyperlinkClick: 'self, link, text, button', OnHyperlinkEnter: 'self, link, text', OnHyperlinkLeave: 'self', OnMinMaxChanged: 'self, min, max', OnEditFocusGained: 'self', OnEditFocusLost: 'self', OnEnterPressed: 'self', OnEscapePressed: 'self', OnTabPressed: 'self', OnSpacePressed: 'self', OnCursorChanged: 'self, x, y, w, h' };

const FRAMEISH = t => !['texture', 'fontstring', 'line', 'masktexture', 'font'].includes(t);
const isTex = r => r.kind === 'texture' || r.kind === 'line' || r.kind === 'masktexture';
const T = {
  R: r => r.kind !== 'font', F: r => r.kind === 'frame', TX: isTex, FS: r => r.kind === 'fontstring', FO: r => r.kind === 'font' || r.kind === 'fontstring' || r.type === 'editbox',
  B: r => r.kind === 'frame' && (r.type === 'button' || r.type === 'checkbutton'), C: r => r.type === 'checkbutton', E: r => r.type === 'editbox',
  SL: r => r.type === 'slider', SB: r => r.type === 'statusbar', SF: r => r.type === 'scrollframe', VAL: r => r.type === 'slider' || r.type === 'statusbar', CD: r => r.type === 'cooldown',
  TXT: r => r.kind === 'fontstring' || r.type === 'button' || r.type === 'checkbutton' || r.type === 'editbox', JUS: r => r.kind === 'fontstring' || r.type === 'editbox' || r.kind === 'font'
};

class LuaErr extends Error {}

function lua51(code) {
  let out = '', i = 0, last = '';
  const n = code.length;
  while (i < n) {
    const c = code[i];
    if (c === '-' && code[i + 1] === '-') {
      const m = /^--\[(=*)\[/.exec(code.slice(i, i + 64));
      if (m) { const end = code.indexOf(']' + m[1] + ']', i + m[0].length); const j = end < 0 ? n : end + m[1].length + 2; out += code.slice(i, j); i = j; continue; }
      const e = code.indexOf('\n', i); const j = e < 0 ? n : e; out += code.slice(i, j); i = j; continue;
    }
    if (c === '[') {
      const m = /^\[(=*)\[/.exec(code.slice(i, i + 64));
      if (m) { const end = code.indexOf(']' + m[1] + ']', i + m[0].length); const j = end < 0 ? n : end + m[1].length + 2; out += code.slice(i, j); i = j; continue; }
    }
    if (c === '"' || c === "'") {
      out += c; i++;
      while (i < n && code[i] !== c && code[i] !== '\n') {
        if (code[i] === '\\') {
          const d = code[i + 1];
          if (d !== undefined && /[abfnrtv\\"'\n\r0-9]/.test(d)) { out += '\\' + d; i += 2; }
          else if (d !== undefined) { out += d; i += 2; }
          else { out += '\\'; i++; }
        } else { out += code[i]; i++; }
      }
      if (i < n) { out += code[i]; i++; }
      last = '"';
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const w = /^[A-Za-z_][A-Za-z0-9_]*/.exec(code.slice(i, i + 256))[0];
      i += w.length;
      if (w === 'goto') {
        let k = i; while (k < n && /\s/.test(code[k])) k++;
        const nx = code[k] || '', nx2 = code[k + 1] || '';
        if (last === '.') { out = out.replace(/\.\s*$/, ''); out += '["goto"]'; }
        else if (last === ':') out += w;
        else if (/[A-Za-z_]/.test(nx)) out += w;
        else if (nx === '=' && nx2 !== '=') out += /[{,;]/.test(last) ? '["goto"]' : '_G["goto"]';
        else out += 'goto_';
      } else out += w;
      last = 'w';
      continue;
    }
    if (!/\s/.test(c)) last = c;
    out += c; i++;
  }
  return out;
}

export class Runtime {
  constructor(opts) {
    this.o = opts;
    const base = opts.data;
    const d = Object.create(base);
    d.templates = new Map(base.templates); d.fonts = new Map(base.fonts);
    d.localDir = opts.dir; d.addonName = opts.name;
    d.onAsset = null;
    this.data = d;
    this.regs = new Map(); this.roots = []; this.ver = 0; this.lay = null; this.layVer = -1;
    this.addonDocs = new Set(); this.events = new Map(); this.problems = []; this.fontObjs = new Map();
    this.focus = null; this.hover = null; this.pressed = null; this.moving = null; this.checked = new Set();
    this.t0 = performance.now(); this.loaded = false; this.mods = {}; this.cvars = {}; this.cursorPos = [0, 0];
    const mc = document.createElement('canvas').getContext('2d');
    this.measure = makeMeasure(mc, d);
    this.known = new Set();
    for (const list of Object.values(opts.api.widgets || {})) for (const f of list) this.known.add(f.name);
    this.L = lauxlib.luaL_newstate();
    lualib.luaL_openlibs(this.L);
  }

  get uiScale() { return this.o.uiScale ? this.o.uiScale() : 1; }

  push(v) {
    const L = this.L;
    if (v === undefined || v === null) lua.lua_pushnil(L);
    else if (typeof v === 'boolean') lua.lua_pushboolean(L, v);
    else if (typeof v === 'number') { if (Number.isInteger(v) && Math.abs(v) < 2 ** 52) lua.lua_pushinteger(L, v); else lua.lua_pushnumber(L, v); }
    else if (typeof v === 'string') lua.lua_pushstring(L, to_luastring(v));
    else if (v && v._ref != null) lua.lua_rawgeti(L, lua.LUA_REGISTRYINDEX, v._ref);
    else if (Array.isArray(v)) { lua.lua_createtable(L, v.length, 0); v.forEach((x, i) => { this.push(x); lua.lua_rawseti(L, -2, i + 1); }); }
    else if (typeof v === 'object') { lua.lua_newtable(L); for (const [k, x] of Object.entries(v)) { this.push(x); lua.lua_setfield(L, -2, to_luastring(k)); } }
    else lua.lua_pushnil(L);
  }

  get(i, depth = 0) {
    const L = this.L;
    switch (lua.lua_type(L, i)) {
      case lua.LUA_TNIL: case lua.LUA_TNONE: return undefined;
      case lua.LUA_TBOOLEAN: return lua.lua_toboolean(L, i);
      case lua.LUA_TNUMBER: return lua.lua_tonumber(L, i);
      case lua.LUA_TSTRING: return lua.lua_tojsstring(L, i);
      case lua.LUA_TTABLE: {
        const ai = lua.lua_absindex(L, i);
        lua.lua_rawgeti(L, ai, 0);
        if (lua.lua_type(L, -1) === lua.LUA_TNUMBER) { const id = lua.lua_tointeger(L, -1); lua.lua_pop(L, 1); return this.regs.get(id) || null; }
        lua.lua_pop(L, 1);
        if (depth > 3) return {};
        const out = {};
        lua.lua_pushnil(L);
        while (lua.lua_next(L, ai) !== 0) {
          const kt = lua.lua_type(L, -2);
          if (kt === lua.LUA_TSTRING || kt === lua.LUA_TNUMBER) {
            const k = kt === lua.LUA_TSTRING ? lua.lua_tojsstring(L, -2) : lua.lua_tonumber(L, -2);
            out[k] = this.get(-1, depth + 1);
          }
          lua.lua_pop(L, 1);
        }
        return out;
      }
      case lua.LUA_TFUNCTION: return { _fn: true };
      default: return undefined;
    }
  }

  fn(name, f) {
    const L = this.L;
    lua.lua_pushcfunction(L, L2 => {
      const n = lua.lua_gettop(L2);
      const args = [];
      for (let i = 1; i <= n; i++) args.push(this.get(i));
      let res;
      try { res = f(...args); }
      catch (e) {
        if (e instanceof LuaErr) { lauxlib.luaL_where(L2, 1); lua.lua_pushstring(L2, to_luastring(e.message)); lua.lua_concat(L2, 2); return lua.lua_error(L2); }
        console.error(e);
        lua.lua_pushstring(L2, to_luastring('Run mode internal error in ' + name + ': ' + (e && e.message)));
        return lua.lua_error(L2);
      }
      if (res === undefined) return 0;
      if (Array.isArray(res) && res._multi) { if (!lua.lua_checkstack(L2, res.length + 20) || (this.L !== L2 && !lua.lua_checkstack(this.L, res.length + 20))) { lua.lua_pushstring(L2, to_luastring('too many results (' + res.length + ') in ' + name)); return lua.lua_error(L2); } for (const x of res) this.push(x); return res.length; }
      this.push(res);
      return 1;
    });
    lua.lua_setfield(L, -2, to_luastring(name));
  }

  callLua(name, ...args) {
    const L = this.L;
    const top = lua.lua_gettop(L);
    lua.lua_getglobal(L, to_luastring(name));
    for (const a of args) this.push(a);
    const st = lua.lua_pcall(L, args.length, lua.LUA_MULTRET, 0);
    const n = lua.lua_gettop(L) - top;
    const out = [];
    if (st !== lua.LUA_OK) { this.error(lua.lua_tojsstring(L, -1), ''); lua.lua_settop(L, top); return out; }
    for (let i = 1; i <= n; i++) out.push(this.get(top + i));
    lua.lua_settop(L, top);
    return out;
  }

  runChunk(code, chunk, args = [], quiet = false) {
    const L = this.L;
    const top = lua.lua_gettop(L);
    code = String(code).replace(/^\uFEFF/, '');
    let st = lauxlib.luaL_loadbuffer(L, to_luastring(code), null, to_luastring(chunk));
    if (st !== lua.LUA_OK && /invalid escape sequence|'goto'/.test(lua.lua_tojsstring(L, -1))) { lua.lua_settop(L, top); st = lauxlib.luaL_loadbuffer(L, to_luastring(lua51(code)), null, to_luastring(chunk)); }
    if (st !== lua.LUA_OK) { const m = lua.lua_tojsstring(L, -1); lua.lua_settop(L, top); if (!quiet) this.error(m, ''); return false; }
    lua.lua_getglobal(L, to_luastring('WD_safe'));
    lua.lua_insert(L, -2);
    for (const a of args) this.push(a);
    const q = this._quiet; if (quiet) this._quiet = true;
    lua.lua_pcall(L, args.length + 1, 1, 0);
    this._quiet = q;
    const ok = lua.lua_toboolean(L, -1);
    lua.lua_settop(L, top);
    return ok;
  }

  multi(...a) { a._multi = true; return a; }
  now() { return (performance.now() - this.t0) / 1000 + 1000; }
  log(s) { this.o.onPrint && this.o.onPrint(s); }
  warn(s) { this.o.onWarn && this.o.onWarn(s); }

  error(msg, tb) {
    msg = String(msg);
    if (this._quiet) { this.warn && this.warn('Blizzard code: ' + msg); return; }
    let file = null, line = 0;
    const m = /^(?:\[string "([^"]*)"\]|([^:\n]+\.(?:lua|xml|toc))):(\d+):/i.exec(msg);
    if (m) { file = m[2] || m[1]; line = +m[3]; }
    if (!file && tb) { const t = /\n\s*([^:\n]+\.(?:lua|xml)):(\d+):/i.exec(tb); if (t) { file = t[1]; line = +t[2]; } }
    const p = { file, line, msg, tb: tb || '' };
    this.problems.push(p);
    this.o.onError && this.o.onError(p);
  }

  changed() { this.ver++; }

  layout() {
    if (this.lay && this.layVer === this.ver) return this.lay;
    const s = this.screen();
    this.prepare();
    this.lay = new Layout(this.roots, { w: s[0], h: s[1] }, this.data, this.measure);
    this.layVer = this.ver;
    this.prepareAfter(this.lay);
    return this.lay;
  }
  screen() { return this.o.screen ? this.o.screen() : [1365.33, 768]; }

  prepare() {}
  prepareAfter(lay) {
    let again = false;
    for (const r of this.regs.values()) {
      if (r.type === 'statusbar' && r.BarTexture) {
        const w = lay.rect(r), [mn, mx] = r.minmax || [0, 1];
        const frac = mx > mn ? Math.max(0, Math.min(1, ((r.value || 0) - mn) / (mx - mn))) : 0;
        const vert = r.orientation === 'VERTICAL', rev = !!r.reverse;
        const bw = (w.r - w.l), bh = (w.b - w.t);
        const bt = r.BarTexture;
        const pt = vert ? (rev ? 'TOPLEFT' : 'BOTTOMLEFT') : (rev ? 'TOPRIGHT' : 'TOPLEFT');
        const nsz = vert ? { w: bw, h: Math.max(0.0001, bh * frac) } : { w: Math.max(0.0001, bw * frac), h: bh };
        const na = [{ point: pt, relTo: r, relativePoint: pt, x: 0, y: 0 }];
        const tc = vert ? [0, 1, rev ? 0 : 1 - frac, rev ? frac : 1] : [rev ? 1 - frac : 0, rev ? 1 : frac, 0, 1];
        if (JSON.stringify([nsz, tc, pt]) !== bt._barKey) { bt._barKey = JSON.stringify([nsz, tc, pt]); bt.size = nsz; bt.anchors = na; bt.texCoords = r.rotatesTexture ? bt.texCoords : (bt._userTc ? bt.texCoords : tc); bt.hidden = frac <= 0; again = true; }
      }
      if (r.type === 'slider' && r.ThumbTexture) {
        const w = lay.rect(r), [mn, mx] = r.minmax || [0, 0];
        const frac = mx > mn ? Math.max(0, Math.min(1, ((r.value || 0) - mn) / (mx - mn))) : 0;
        const th = r.ThumbTexture, tr = lay.rect(th);
        const vert = r.orientation === 'VERTICAL';
        const span = vert ? (w.b - w.t) - (tr.b - tr.t) : (w.r - w.l) - (tr.r - tr.l);
        const a = vert ? { point: 'TOP', relTo: r, relativePoint: 'TOP', x: 0, y: -frac * Math.max(0, span) } : { point: 'LEFT', relTo: r, relativePoint: 'LEFT', x: frac * Math.max(0, span), y: 0 };
        const key = JSON.stringify([a.point, a.x, a.y]);
        if (key !== th._thumbKey) { th._thumbKey = key; th.anchors = [a]; again = true; }
      }
      if (r.scrollChildOf) {
        const sf = r.scrollChildOf;
        const a = { point: 'TOPLEFT', relTo: sf, relativePoint: 'TOPLEFT', x: -(sf.hscroll || 0), y: sf.vscroll || 0 };
        const key = a.x + ',' + a.y;
        if (key !== r._scKey) { r._scKey = key; r.anchors = [a]; again = true; }
      }
    }
    if (again) { this.lay = new Layout(this.roots, this.lay.screen, this.data, this.measure); }
  }

  rect(r) { const lay = this.layout(); return lay.rect(r); }
  anchored(r) { if (!r.anchors || !r.anchors.length) return !r.parent && r !== this.uiParent ? false : r === this.uiParent; return true; }

  visible(r) { for (let x = r; x; x = x.parent) if (x.hidden) return false; return true; }

  register(r, parent) {
    walk(r, x => {
      if (this.regs.has(x.id)) return;
      this.regs.set(x.id, x);
      if (x.kind === 'frame' && (x.type === 'button' || x.type === 'checkbutton')) { x.clicks = x.clicks || new Set(['LeftButtonUp']); x.mouse = true; }
      if (x.kind === 'frame' && (x.type === 'editbox' || x.type === 'slider')) x.mouse = true;
      if (x.attrs && x.attrs.enableMouse === 'true') x.mouse = true;
      if (x.type === 'scrollframe') x.clip = true;
      if (x.attrs && x.attrs.movable === 'true') x.movable = true;
      if (x.attrs && x.attrs.enableKeyboard === 'true') x.keyboard = true;
      if (x.type === 'editbox') { x.attrs.text = x.attrs.text || ''; if (x.attrs.autoFocus !== 'false' && this.loaded === false) x.autoFocus = x.attrs.autoFocus !== 'false'; }
      if (x.type === 'statusbar' || x.type === 'slider') { x.minmax = [+(x.attrs.minValue || 0), +(x.attrs.maxValue || 0)]; x.value = +(x.attrs.defaultValue || 0); x.orientation = (x.attrs.orientation || 'HORIZONTAL').toUpperCase(); x.step = +(x.attrs.valueStep || 0); }
      if (x.type === 'statusbar' && !x.BarTexture) {
        const bt = x.regions.find(q => q.special === 'BarTexture');
        if (bt) x.BarTexture = bt;
      }
      const ot = TYPE_NAMES[x.kind === 'frame' ? x.type : x.kind] || 'Frame';
      const pid = x.parent ? x.parent.id : null;
      this.callLua('WD_reg', x.id, ot, x.name || null, pid, x.parentKey || null);
      this.mkref(x);
    });
    this.changed();
  }

  mkref(x) {
    const L = this.L;
    lua.lua_getglobal(L, to_luastring('WD_objget'));
    lua.lua_pushinteger(L, x.id);
    lua.lua_call(L, 1, 1);
    x._ref = lauxlib.luaL_ref(L, lua.LUA_REGISTRYINDEX);
  }

  applyXml(r) {
    const order = [];
    walk(r, x => { if (x.kind === 'frame' || isTex(x) || x.kind === 'fontstring') order.push(x); });
    for (const x of order) {
      const mixins = [];
      for (const s of x.srcs || []) {
        for (const a of ['mixin', 'secureMixin']) { const v = s.getAttribute(a); if (v) mixins.push(...v.split(',').map(q => q.trim()).filter(Boolean)); }
      }
      if (mixins.length) this.callLua('WD_mixin', x.id, mixins.join(','));
      for (const s of x.srcs || []) {
        const kv = Array.from(s.children).find(c => c.tagName === 'KeyValues');
        if (kv) for (const k of Array.from(kv.children)) if (k.tagName === 'KeyValue') this.callLua('WD_kv', x.id, k.getAttribute('key'), k.getAttribute('value'), lc(k.getAttribute('type') || 'string'));
      }
    }
    for (const x of order) {
      if (x.kind !== 'frame') continue;
      for (const s of x.srcs || []) {
        const sc = Array.from(s.children).find(c => c.tagName === 'Scripts');
        if (!sc) continue;
        const own = this.addonDocs.has(s.ownerDocument);
        for (const h of Array.from(sc.children)) {
          const name = h.tagName, mode = lc(h.getAttribute('inherit') || '');
          const fname = h.getAttribute('function'), meth = h.getAttribute('method');
          const body = h.textContent;
          if (fname) this.callLua('WD_xmlscript', x.id, name, 'func', fname, mode, own ? '' : 'quiet');
          else if (meth) this.callLua('WD_xmlscript', x.id, name, 'method', meth, mode, own ? '' : 'quiet');
          else if (own && body && body.trim()) {
            const doc = s.ownerDocument, src = doc._wdSrc || '', file = doc._wdFile || 'xml';
            let line = 1;
            const idx = src.indexOf(body);
            if (idx >= 0) line = src.slice(0, idx).split('\n').length;
            const code = '\n'.repeat(Math.max(0, line - 1)) + 'return function(' + (HANDLER_ARGS[name] || 'self, ...') + ') ' + body + '\nend';
            this.callLua('WD_xmlscript', x.id, name, 'src', code, mode, '@' + file);
          }
        }
      }
    }
    const post = [];
    const visit = x => { for (const c of x.children || []) visit(c); post.push(x); };
    visit(r);
    for (const x of post) if (x.kind === 'frame') this.callLua('WD_fire', x.id, 'OnLoad');
  }

  textureFor(owner, layer, template, sub, tag = 'Texture') {
    const doc = document.implementation.createDocument(null, 'Ui');
    const e = doc.createElement(tag);
    if (template) e.setAttribute('inherits', template);
    const reg = buildRegion(e, owner, this.data, {});
    reg.layer = (layer || 'ARTWORK').toUpperCase(); reg.subLevel = sub || 0;
    if (!reg.anchors || (reg.anchors && !reg.anchors.length)) reg.anchors = null;
    owner.regions.push(reg);
    this.register(reg);
    return reg;
  }

  createFrame(ftype, name, parent, template) {
    const doc = document.implementation.createDocument(null, 'Ui');
    const t = lc(ftype);
    const tagMap = { frame: 'Frame', button: 'Button', checkbutton: 'CheckButton', editbox: 'EditBox', slider: 'Slider', statusbar: 'StatusBar', scrollframe: 'ScrollFrame', cooldown: 'Cooldown', gametooltip: 'GameTooltip', messageframe: 'MessageFrame', scrollingmessageframe: 'ScrollingMessageFrame', model: 'Model', playermodel: 'PlayerModel', dressupmodel: 'DressUpModel', modelscene: 'ModelScene', colorselect: 'ColorSelect', simplehtml: 'SimpleHTML' };
    const e = doc.createElement(tagMap[t] || 'Frame');
    if (name) e.setAttribute('name', name);
    if (template) e.setAttribute('inherits', template);
    const p = parent || null;
    const r = buildRegion(e, p, this.data, {});
    if (p) p.children.push(r); else this.roots.push(r);
    if (r.hidden === undefined) r.hidden = false;
    this.register(r);
    this.applyXml(r);
    return r;
  }

  frameTypeOk(t) { t = lc(t); return FRAME_TYPES.has(t) || t === 'frame'; }

  buildXmlFrame(el) {
    const parentName = el.getAttribute('parent');
    let parent = this.uiParent;
    if (parentName) { const p = this.byName(parentName); if (p) parent = p; }
    const r = buildRegion(el, parent, this.data, { owned: true });
    parent.children.push(r);
    this.register(r);
    this.applyXml(r);
    return r;
  }

  byName(n) {
    if (/^uiparent$/i.test(n)) return this.uiParent;
    const v = this.callLua('WD_global', n)[0];
    return v && v.id ? v : null;
  }

  setParent(r, p) {
    const old = r.parent;
    if (old === p) return;
    if (r.kind === 'frame') {
      if (old) old.children = old.children.filter(x => x !== r); else this.roots = this.roots.filter(x => x !== r);
      if (p) p.children.push(r); else this.roots.push(r);
      if (p && !r.fixedLevel) { const d = (p.frameLevel + 1) - r.frameLevel; walk(r, x => { if (x.kind === 'frame') x.frameLevel += d; }); }
      if (p && !r.fixedStrata && !r.attrs.frameStrata && !r.strataSet) walk(r, x => { if (x.kind === 'frame' && !x.strataSet) x.strata = p.strata; });
    } else {
      if (old) old.regions = old.regions.filter(x => x !== r);
      if (p) p.regions.push(r);
    }
    r.parent = p;
    this.changed();
  }

  setShown(r, on) {
    on = !!on;
    if (r.hidden === !on) return;
    const before = this.visible(r);
    r.hidden = !on;
    this.changed();
    const after = this.visible(r);
    if (before !== after && r.kind === 'frame') this.fireVis(r, after ? 'OnShow' : 'OnHide');
  }
  fireVis(r, h) {
    const list = [];
    const visit = x => { if (x !== r && x.hidden) return; list.push(x); for (const c of x.children) visit(c); };
    visit(r);
    if (h === 'OnHide') { for (const x of list) { if (this.focus === x) this.clearFocus(); if (this.moving && this.moving.r === x) this.moving = null; } }
    for (const x of list) this.callLua('WD_fire', x.id, h);
  }

  clearFocus() { const f = this.focus; if (!f) return; this.focus = null; this.callLua('WD_fire', f.id, 'OnEditFocusLost'); }
  setFocus(r) { if (this.focus === r) return; if (this.focus) this.clearFocus(); this.focus = r; this.callLua('WD_fire', r.id, 'OnEditFocusGained'); }

  setValue(r, v, user) {
    const [mn, mx] = r.minmax || [0, 0];
    v = Math.max(mn, Math.min(mx, +v || 0));
    if (r.type === 'slider' && user && r.step > 0 && r.obeyStep !== false) v = mn + Math.round((v - mn) / r.step) * r.step;
    if (r.value === v) return;
    r.value = v; this.changed();
    this.callLua('WD_fire', r.id, 'OnValueChanged', v, !!user);
  }

  fontFrom(obj) {
    if (!obj) return null;
    if (typeof obj === 'string') {
      const fo = this.fontObjs.get(lc(obj));
      if (fo) return fo;
      const fi = this.data.fontInfo(obj);
      if (!fi) return null;
      return { kind: 'font', name: obj, font: { ...fi }, justifyH: fi.justifyH, justifyV: fi.justifyV };
    }
    if (obj.kind === 'font' || obj.kind === 'fontstring') return obj;
    return null;
  }

  fontObject(name) {
    const k = lc(name);
    if (this.fontObjs.has(k)) return this.fontObjs.get(k);
    const fi = this.data.fontInfo(name);
    if (!fi) return null;
    return this.newFont(name, { ...fi });
  }
  newFont(name, font) {
    const doc = document.implementation.createDocument(null, 'Ui');
    const r = { id: 0, kind: 'font', name, font: font || { file: 'Fonts\\FRIZQT__.TTF', height: 12, color: [1, 1, 1, 1] }, attrs: {}, regions: [], children: [], el: doc.createElement('Font') };
    r.id = 1e7 + this.fontObjs.size + 1;
    if (name) this.fontObjs.set(lc(name), r);
    this.regs.set(r.id, r);
    this.callLua('WD_reg', r.id, 'Font', null, null, null);
    this.mkref(r);
    return r;
  }
}

export { LuaErr, T, PRELUDE, BLIZZ_LUA, TYPE_NAMES, FRAMEISH, isTex };
