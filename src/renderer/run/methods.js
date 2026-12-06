import { T, isTex, LuaErr, TYPE_NAMES } from './runtime.js';

const lc = s => String(s || '').toLowerCase();
const POINTS = ['TOPLEFT', 'TOP', 'TOPRIGHT', 'LEFT', 'CENTER', 'RIGHT', 'BOTTOMLEFT', 'BOTTOM', 'BOTTOMRIGHT'];
const num = (v, d = 0) => (typeof v === 'number' && isFinite(v) ? v : (v != null && isFinite(+v) ? +v : d));
const color = (r, g, b, a) => [num(r, 1), num(g, 1), num(b, 1), a == null ? 1 : num(a, 1)];
const colorObj = c => (c && typeof c === 'object' ? [num(c.r, 1), num(c.g, 1), num(c.b, 1), c.a == null ? 1 : num(c.a, 1)] : [1, 1, 1, 1]);

export function makeMethods(rt) {
  const M = {};
  const def = (tag, names, fn) => { for (const n of names.split(' ')) (M[n] = M[n] || []).unshift({ tag, fn }); };
  const via = (name, r, ...a) => { const e = (M[name] || []).find(x => T[x.tag](r)); return e ? e.fn(r, ...a) : undefined; };
  const multi = (...a) => rt.multi(...a);
  const ch = () => rt.changed();
  const rel = (r, v) => {
    if (v == null) return r.parent || 'SCREEN';
    if (typeof v === 'string') { const t = rt.byName(v); if (!t) throw new LuaErr('SetPoint: Couldn\'t find region named \'' + v + '\''); return t === rt.uiParent ? rt.uiParent : t; }
    if (v && v.id) return v;
    throw new LuaErr('SetPoint: invalid relative region');
  };
  const tname = r => TYPE_NAMES[r.type] || TYPE_NAMES[r.kind] || 'Frame';
  const anchorSet = (r, a) => { r.anchors = (r.anchors || []).filter(x => x.point !== a.point); r.anchors.push(a); r.anchors.sort((p, q) => POINTS.indexOf(p.point) - POINTS.indexOf(q.point)); ch(); };
  const anchorCheck = (r, relTo, from) => {
    const head = 'Action[SetPoint] failed because';
    if (relTo === r) throw new LuaErr(head + '[Cannot anchor to itself]: attempted from: ' + tname(r) + ':' + from + '.');
    if (!relTo || relTo === 'SCREEN') return;
    const seen = new Set();
    const target = (x, a) => {
      if (a.relTo) return a.relTo;
      if (a.relativeKey) { let c = x; for (const p of a.relativeKey.split('.').filter(Boolean)) { c = /^\$parent/i.test(p) ? c && c.parent : c && c[p]; if (!c || typeof c !== 'object' || !c.kind) return x.parent; } return c; }
      if (a.relativeTo) { let p = x.parent, pn = ''; while (p) { if (p.name) { pn = p.name; break; } p = p.parent; } return rt.byName(a.relativeTo.replace(/\$parent/gi, pn)) || x.parent; }
      return x.parent;
    };
    const dep = x => {
      if (!x || x === 'SCREEN' || typeof x !== 'object' || seen.has(x)) return false;
      if (x === r) return true;
      seen.add(x);
      for (const a of x.anchors || []) if (dep(target(x, a))) return true;
      return false;
    };
    if (dep(relTo)) throw new LuaErr(head + '[Cannot anchor to a region dependent on it]: attempted from: ' + tname(r) + ':' + from + '.');
  };

  def('R', 'SetPoint', (r, point, a2, a3, a4, a5) => {
    if (point == null) throw new LuaErr(tname(r) + ':SetPoint(): Usage: ("point" [, region or nil] [, "relativePoint"] [, offsetX, offsetY]');
    const rawPoint = String(point);
    point = rawPoint.toUpperCase();
    if (!POINTS.includes(point)) throw new LuaErr(tname(r) + ':SetPoint(): Invalid region point ' + rawPoint);
    let relTo = r.parent || 'SCREEN', relPoint = point, x = 0, y = 0;
    if (typeof a2 === 'number') { x = a2; y = num(a3); }
    else if (typeof a2 === 'string' && POINTS.includes(a2.toUpperCase()) && (a3 == null || typeof a3 === 'number')) { relPoint = a2.toUpperCase(); x = num(a3); y = num(a4); }
    else {
      if (a2 !== undefined) relTo = rel(r, a2);
      if (typeof a3 === 'string') { relPoint = a3.toUpperCase(); if (!POINTS.includes(relPoint)) throw new LuaErr(tname(r) + ':SetPoint(): Unknown region point ' + a3); x = num(a4); y = num(a5); }
      else if (typeof a3 === 'number') { x = a3; y = num(a4); }
    }
    anchorCheck(r, relTo, 'SetPoint');
    anchorSet(r, { point, relTo: relTo === 'SCREEN' ? 'SCREEN' : relTo, relativePoint: relPoint, x, y });
  });
  def('R', 'ClearAllPoints', r => { r.anchors = []; ch(); });
  def('R', 'ClearPoint', (r, p) => { r.anchors = (r.anchors || []).filter(x => x.point !== String(p).toUpperCase()); ch(); });
  def('R', 'SetAllPoints', (r, ...av) => { const t = av[0]; const relTo = av.length >= 1 && t === undefined ? 'SCREEN' : t === undefined || t === true ? (r.parent || 'SCREEN') : rel(r, t); anchorCheck(r, relTo, 'SetAllPoints'); r.anchors = [{ point: 'TOPLEFT', relTo, relativePoint: 'TOPLEFT', x: 0, y: 0 }, { point: 'BOTTOMRIGHT', relTo, relativePoint: 'BOTTOMRIGHT', x: 0, y: 0 }]; ch(); });
  def('R', 'GetNumPoints', r => (r.anchors || []).length);
  def('R', 'GetPoint', (r, i) => {
    const a = (r.anchors || [])[num(i, 1) - 1];
    if (!a) return;
    const t = rt.layout().findRel(r, a);
    return multi(a.point, t === 'SCREEN' ? (a.relativeTo && /^uiparent$/i.test(a.relativeTo) ? rt.uiParent : undefined) : t, a.relativePoint, a.x, a.y);
  });
  def('R', 'GetPointByName', (r, p) => { const i = (r.anchors || []).findIndex(a => a.point === String(p).toUpperCase()); return i < 0 ? undefined : via('GetPoint', r, i + 1); });
  def('R', 'SetSize', (r, w, h) => { r.size = { w: num(w), h: num(h == null ? w : h) }; ch(); sized(r); });
  def('R', 'SetWidth', (r, w) => { r.size = { w: num(w), h: r.size ? r.size.h : null }; ch(); sized(r); });
  def('R', 'SetHeight', (r, h) => { r.size = { w: r.size ? r.size.w : null, h: num(h) }; ch(); sized(r); });
  const sized = r => { if (r.kind === 'frame') { const s = rt._sizeQ || (rt._sizeQ = new Set()); s.add(r); } };
  const geo = r => { if (!(r.anchors && r.anchors.length) && r !== rt.uiParent) return null; const x = rt.rect(r); if (x.bad) return null; return x; };
  const sw = r => { const g = geo(r); if (g) return g.r - g.l; if (r.kind === 'fontstring') return rt.measure(r, 0).w; return r.size && r.size.w != null ? r.size.w : 0; };
  const sh = r => { const g = geo(r); if (g) return g.b - g.t; if (r.kind === 'fontstring') return rt.measure(r, r.size && r.size.w || 0).h; return r.size && r.size.h != null ? r.size.h : 0; };
  def('R', 'GetWidth', r => sw(r));
  def('R', 'GetHeight', r => sh(r));
  def('R', 'GetSize', r => multi(sw(r), sh(r)));
  const H = () => rt.screen()[1];
  def('R', 'GetLeft', r => { const g = geo(r); return g ? g.l : undefined; });
  def('R', 'GetRight', r => { const g = geo(r); return g ? g.r : undefined; });
  def('R', 'GetTop', r => { const g = geo(r); return g ? H() - g.t : undefined; });
  def('R', 'GetBottom', r => { const g = geo(r); return g ? H() - g.b : undefined; });
  def('R', 'GetCenter', r => { const g = geo(r); return g ? multi((g.l + g.r) / 2, H() - (g.t + g.b) / 2) : undefined; });
  def('R', 'GetRect', r => { const g = geo(r); return g ? multi(g.l, H() - g.b, g.r - g.l, g.b - g.t) : undefined; });
  def('R', 'GetScaledRect', r => { const g = geo(r); const s = rt.uiScale; return g ? multi(g.l * s, (H() - g.b) * s, (g.r - g.l) * s, (g.b - g.t) * s) : undefined; });
  def('R', 'IsRectValid', r => !!geo(r));
  def('R', 'IsAnchoringRestricted', () => false);
  def('R', 'Show', r => rt.setShown(r, true));
  def('R', 'Hide', r => rt.setShown(r, false));
  def('R', 'SetShown', (r, on) => rt.setShown(r, !!on));
  def('R', 'IsShown', r => !r.hidden);
  def('R', 'IsVisible', r => rt.visible(r));
  def('R', 'SetAlpha', (r, a) => { r.alpha = Math.max(0, Math.min(1, num(a, 1))); ch(); });
  def('R', 'GetAlpha', r => r.alpha == null ? 1 : r.alpha);
  def('R', 'GetEffectiveAlpha', r => { let a = 1; for (let x = r; x; x = x.parent) a *= (x.alpha == null ? 1 : x.alpha); return a; });
  def('R', 'GetParent', r => r.parent || undefined);
  def('R', 'SetParent', (r, p) => rt.setParent(r, p == null ? null : (typeof p === 'string' ? rt.byName(p) : p)));
  def('R', 'GetName', r => r.name || undefined);
  def('R', 'SetScale', (r, s) => { r.scale = num(s, 1); });
  def('R', 'GetScale', r => r.scale == null ? 1 : r.scale);
  def('R', 'GetEffectiveScale', r => { let s = rt.uiScale; for (let x = r; x; x = x.parent) s *= (x.scale == null ? 1 : x.scale); return s; });
  def('R', 'SetIgnoreParentScale SetIgnoreParentAlpha SetSnapToPixelGrid SetTexelSnappingBias SetCollapsesLayout SetPassThroughButtons SetMouseClickEnabled SetMouseMotionEnabled', (r, v) => { });
  def('R', 'IsMouseOver', (r, t, b, l, rr) => { const g = geo(r); if (!g) return false; const [cx, cy] = rt.cursorPos; const y = H() - cy; return cx >= g.l - num(l) && cx <= g.r + num(rr) && y >= g.t - num(t) && y <= g.b + num(b); });
  def('R', 'IsDragging', r => !!(rt.moving && rt.moving.r === r));
  def('R', 'GetDrawLayer', r => multi(r.layer || 'ARTWORK', r.subLevel || 0));
  def('R', 'SetDrawLayer', (r, l, s) => { r.layer = String(l || 'ARTWORK').toUpperCase(); r.subLevel = num(s); ch(); });
  def('R', 'SetVertexColor', (r, a, b, c, d) => { r.color = color(a, b, c, d); r.vertexColor = r.color; if (r.kind === 'fontstring') r.font = { ...r.font, color: r.color }; ch(); });
  def('R', 'GetVertexColor', r => { const c = r.vertexColor || (r.kind === 'fontstring' ? r.color || (r.font && r.font.color) : !r.colorTex && r.color) || [1, 1, 1, 1]; return multi(c[0], c[1], c[2], c[3] == null ? 1 : c[3]); });

  def('F', 'GetNumChildren', r => r.children.length);
  def('F', 'GetChildren', r => multi(...r.children));
  def('F', 'GetNumRegions', r => r.regions.length);
  def('F', 'GetRegions', r => multi(...r.regions));
  def('F', 'CreateTexture', (r, name, layer, template, sub) => { const t = rt.textureFor(r, layer, template, num(sub)); if (name) { t.name = String(name).replace(/\$parent/gi, r.name || ''); rt.callLua('WD_setglobal', t.name, t); } return t; });
  def('F', 'CreateMaskTexture', (r, name, layer, template, sub) => { const t = rt.textureFor(r, layer, template, num(sub), 'MaskTexture'); t.hidden = true; return t; });
  def('F', 'CreateLine', (r, name, layer, template, sub) => rt.textureFor(r, layer, template, num(sub), 'Line'));
  def('F', 'CreateFontString', (r, name, layer, template) => { const t = rt.textureFor(r, layer || 'ARTWORK', template, 0, 'FontString'); if (!t.text) t.text = ''; if (name) { t.name = String(name).replace(/\$parent/gi, r.name || ''); rt.callLua('WD_setglobal', t.name, t); } return t; });
  def('F', 'SetFrameStrata', (r, s) => { const v = String(s || 'MEDIUM').toUpperCase(); const walkF = x => { x.strata = v; for (const c of x.children) if (!c.strataSet) walkF(c); }; r.strataSet = true; walkF(r); ch(); });
  def('F', 'GetFrameStrata', r => r.strata || 'MEDIUM');
  def('F', 'SetFrameLevel', (r, l) => { const d = num(l) - r.frameLevel; const w = x => { x.frameLevel += d; for (const c of x.children) w(c); }; w(r); ch(); });
  def('F', 'GetFrameLevel', r => r.frameLevel);
  def('F', 'Raise', r => { let mx = 0; for (const x of rt.regs.values()) if (x.kind === 'frame' && x.strata === r.strata && x !== r) mx = Math.max(mx, x.frameLevel); if (r.frameLevel <= mx) via('SetFrameLevel', r, mx + 1); });
  def('F', 'Lower', r => { via('SetFrameLevel', r, Math.max(0, (r.parent ? r.parent.frameLevel + 1 : 0))); });
  def('F', 'SetToplevel', (r, v) => { r.toplevel = !!v; });
  def('F', 'IsToplevel', r => !!r.toplevel);
  def('F', 'SetFixedFrameStrata', (r, v) => { r.fixedStrata = !!v; });
  def('F', 'SetFixedFrameLevel', (r, v) => { r.fixedLevel = !!v; });
  def('F', 'HasFixedFrameLevel', r => !!r.fixedLevel);
  def('F', 'EnableMouse', (r, v) => { r.mouse = v !== false && v != null; });
  def('F', 'IsMouseEnabled', r => !!r.mouse);
  def('F', 'EnableMouseWheel', (r, v) => { r.wheel = v !== false && v != null; });
  def('F', 'IsMouseWheelEnabled', r => !!r.wheel);
  def('F', 'EnableKeyboard', (r, v) => { r.keyboard = v !== false && v != null; });
  def('F', 'IsKeyboardEnabled', r => !!r.keyboard);
  def('F', 'SetPropagateKeyboardInput', (r, v) => { r.propagate = !!v; });
  def('F', 'GetPropagateKeyboardInput', r => !!r.propagate);
  def('F', 'SetMovable', (r, v) => { r.movable = !!v; });
  def('F', 'IsMovable', r => !!r.movable);
  def('F', 'SetResizable', (r, v) => { r.resizable = !!v; });
  def('F', 'IsResizable', r => !!r.resizable);
  def('F', 'SetClampedToScreen', (r, v) => { r.clamped = !!v; });
  def('F', 'IsClampedToScreen', r => !!r.clamped);
  def('F', 'SetHitRectInsets', (r, l, rr, t, b) => { r.hitInsets = [num(l), num(rr), num(t), num(b)]; [r.hitLeft, r.hitRight, r.hitTop, r.hitBottom] = r.hitInsets; });
  def('F', 'GetHitRectInsets', r => multi(...(r.hitInsets || [0, 0, 0, 0])));
  def('F', 'SetResizeBounds SetMinResize SetMaxResize SetDontSavePosition SetFlattensRenderLayers SetHyperlinksEnabled SetUsingParentLevel', () => { });
  def('F', 'SetUserPlaced', (r, v) => { r.userPlaced = !!v; });
  def('F', 'IsUserPlaced', r => !!r.userPlaced);
  def('F', 'RegisterForDrag', (r, ...b) => { r.drag = new Set(b.filter(Boolean).map(x => String(x).replace(/Up$|Down$/, ''))); r.mouse = true; });
  def('F', 'StartMoving', r => {
    if (!r.movable) throw new LuaErr('Frame ' + (r.name || '') + ' is not movable');
    const g = rt.rect(r);
    r.anchors = [{ point: 'TOPLEFT', relTo: 'SCREEN', relativePoint: 'BOTTOMLEFT', x: g.l, y: rt.screen()[1] - g.t }];
    rt.moving = { r, mode: 'move', sx: rt.cursorPos[0], sy: rt.cursorPos[1], ox: g.l, oy: rt.screen()[1] - g.t };
    ch();
  });
  def('F', 'StartSizing', (r, pt) => {
    const g = rt.rect(r);
    r.anchors = [{ point: 'TOPLEFT', relTo: 'SCREEN', relativePoint: 'BOTTOMLEFT', x: g.l, y: rt.screen()[1] - g.t }];
    rt.moving = { r, mode: 'size', sx: rt.cursorPos[0], sy: rt.cursorPos[1], w: g.r - g.l, h: g.b - g.t };
    ch();
  });
  def('F', 'StopMovingOrSizing', r => { if (rt.moving && rt.moving.r === r) { rt.moving = null; r.userPlaced = true; } });
  def('F', 'SetID', (r, id) => { r.fid = num(id); });
  def('F', 'GetID', r => r.fid != null ? r.fid : num(r.attrs.id));
  def('F', 'SetClipsChildren', (r, v) => { r.clip = !!v; ch(); });
  def('F', 'DoesClipChildren', r => !!r.clip);
  def('F', 'SetAttribute', (r, k, v) => { r.attr = r.attr || {}; r.attr[k] = v; rt.callLua('WD_fire', r.id, 'OnAttributeChanged', k, v); });
  def('F', 'GetAttribute', (r, k) => (r.attr || {})[k]);
  def('F', 'GetBoundsRect', r => via('GetRect', r));

  const special = (r, key, layer) => {
    if (r[key]) return r[key];
    const t = rt.textureFor(r, layer, null, 0);
    t.special = key; t.anchors = [{ point: 'TOPLEFT', relTo: r, relativePoint: 'TOPLEFT', x: 0, y: 0 }, { point: 'BOTTOMRIGHT', relTo: r, relativePoint: 'BOTTOMRIGHT', x: 0, y: 0 }];
    r[key] = t;
    return t;
  };
  const setTex = (t, v, a2, a3) => {
    t.atlas = null; t.atlasInfo = null; t.gradient = null; t.tc8 = null;
    if (v == null || v === '') { t.file = null; t.color = (t.colorTex || t.solid) ? null : t.color; t.colorTex = false; t.solid = false; }
    else if (typeof v === 'number') { t.file = String(v); t.fileID = v; t.colorTex = false; t.solid = false; }
    else { t.file = String(v); t.fileID = null; t.colorTex = false; t.solid = false; }
    t.texCoords = null;
    ch();
  };
  const setAtlas = (t, name, useSize) => {
    if (name == null || name === '') { t.atlas = null; t.atlasInfo = null; ch(); return; }
    const a = rt.data.atlas[lc(name)];
    t.file = null; t.atlas = name; t.atlasInfo = a || null; t.texCoords = null; t.tc8 = null; t.colorTex = false; t.solid = false;
    if (a && useSize) t.size = { w: a.w, h: a.h };
    if (a) { t.horizTile = !!a.tilesH; t.vertTile = !!a.tilesV; }
    ch();
    return !!a;
  };
  const texArg = (r, key, layer, v, extra) => {
    if (v && v.id) { if (r[key] && r[key] !== v) r.regions = r.regions.filter(x => x !== r[key]); v.special = key; r[key] = v; if (!v.anchors || !v.anchors.length) v.anchors = [{ point: 'TOPLEFT', relTo: r, relativePoint: 'TOPLEFT', x: 0, y: 0 }, { point: 'BOTTOMRIGHT', relTo: r, relativePoint: 'BOTTOMRIGHT', x: 0, y: 0 }]; if (extra) v.alphaMode = String(extra).toUpperCase(); ch(); return; }
    const t = special(r, key, layer);
    setTex(t, v);
    if (extra) t.alphaMode = String(extra).toUpperCase();
  };
  def('TX', 'SetTexture', (t, v) => { setTex(t, v); return true; });
  def('TX', 'GetTexture GetTextureFilePath GetTextureFileID', t => (t.file && t.fileID != null ? t.fileID : t.file) || t.atlas || undefined);
  def('TX', 'SetAtlas', (t, n, u) => setAtlas(t, n, u));
  def('TX', 'GetAtlas', t => t.atlas || undefined);
  def('TX', 'SetColorTexture', (t, a, b, c, d) => { t.file = null; t.atlas = null; t.atlasInfo = null; t.gradient = null; t.color = color(a, b, c, d); t.colorTex = true; ch(); });
  def('TX', 'SetTexCoord', (t, ...a) => {
    const n = a.map(x => num(x));
    if (a.length >= 8) { t.tc8 = n.slice(0, 8); t.texCoords = null; }
    else if (a.length >= 4) {
      const [l, r_, tp, b] = n;
      if (Math.min(l, r_, tp, b) < 0 || Math.max(l, r_, tp, b) > 1) { t.tc8 = [l, tp, l, b, r_, tp, r_, b]; t.texCoords = null; }
      else { t.texCoords = [l, r_, tp, b]; t.tc8 = null; }
    }
    t._userTc = true; ch();
  });
  def('TX', 'GetTexCoord', t => { if (t.tc8) return multi(...t.tc8); const [l, r_, tp, b] = t.texCoords || [0, 1, 0, 1]; return multi(l, tp, l, b, r_, tp, r_, b); });
  def('TX', 'SetDesaturated', (t, v) => { t.desaturated = !!v; ch(); });
  def('TX', 'SetDesaturation', (t, v) => { t.desaturated = num(v) > 0; ch(); });
  def('TX', 'IsDesaturated', t => !!t.desaturated);
  def('TX', 'SetBlendMode', (t, m) => { t.alphaMode = String(m || 'BLEND').toUpperCase(); ch(); });
  def('TX', 'GetBlendMode', t => t.alphaMode || 'BLEND');
  def('TX', 'SetGradient', (t, o, a, b) => { t.gradient = { orientation: String(o).toUpperCase(), min: colorObj(a), max: colorObj(b) }; if (!t.file && !t.atlas) t.color = null; else t.color = colorObj(a); ch(); });
  def('TX', 'SetHorizTile', (t, v) => { t.horizTile = !!v; ch(); });
  def('TX', 'SetVertTile', (t, v) => { t.vertTile = !!v; ch(); });
  def('TX', 'GetHorizTile', t => !!t.horizTile);
  def('TX', 'GetVertTile', t => !!t.vertTile);
  def('TX', 'SetRotation', (t, v) => { t.rotation = num(v); });
  def('TX', 'GetRotation', t => t.rotation || 0);
  def('TX', 'AddMaskTexture RemoveMaskTexture SetMask SetTextureSliceMargins SetTextureSliceMode ClearTextureSlice SetStartPoint SetEndPoint SetThickness SetNonBlocking SetBlockingLoadsRequested', () => { });

  const setText = (r, v) => { r.text = v == null ? '' : String(v); ch(); };
  const btnText = r => { if (!r.ButtonText) { const t = rt.textureFor(r, 'OVERLAY', r.NormalFont || 'GameFontNormal', 0, 'FontString'); t.special = 'ButtonText'; t.anchors = [{ point: 'CENTER', relTo: r, relativePoint: 'CENTER', x: 0, y: 0 }]; r.ButtonText = t; } return r.ButtonText; };
  def('FS', 'SetText', (r, v) => setText(r, v));
  def('FS', 'GetText', r => r.text == null ? undefined : r.text);
  def('FS', 'SetFormattedText', (r, f, ...a) => setText(r, rt.callLua('WD_fmt', f, ...a)[0]));
  def('FS', 'GetStringWidth GetUnboundedStringWidth', r => rt.measure(r, 0).w);
  def('FS', 'GetStringHeight', r => rt.measure(r, sw(r)).h);
  def('FS', 'GetNumLines', r => { const f = r.font || {}; const h = rt.measure(r, r.wordwrap ? sw(r) : 0).h; return Math.max(1, Math.round((h + 2) / ((f.height || 12) + 2))); });
  def('FS', 'IsTruncated', () => false);
  def('FS', 'SetWordWrap', (r, v) => { r.wordwrap = !!v; ch(); });
  def('FS', 'GetWordWrap', r => !!r.wordwrap);
  def('FS', 'SetNonSpaceWrap SetIndentedWordWrap SetAlphaGradient SetSpacing SetTextScale', () => { });
  def('FS', 'SetMaxLines', (r, n) => { r.maxLines = num(n); ch(); });
  def('FS', 'GetMaxLines', r => r.maxLines || 0);
  def('FS', 'SetTextHeight', (r, h) => { r.font = { ...r.font, height: num(h, 12) }; ch(); });
  def('FS', 'GetLineHeight', r => (r.font && r.font.height) || 12);
  const fontTarget = r => (r.kind === 'frame' ? (r.type === 'editbox' ? r : btnText(r)) : r);
  def('FO', 'SetFont', (r, file, h, flags) => {
    const t = fontTarget(r);
    const fl = String(flags || '').toUpperCase();
    t.font = { ...(t.font || {}), file: String(file || 'Fonts\\FRIZQT__.TTF'), height: num(h, 12), outline: fl.includes('THICK') ? 'THICK' : fl.includes('OUTLINE') ? 'NORMAL' : undefined };
    ch(); return true;
  });
  def('FO', 'GetFont', r => { const f = fontTarget(r).font || {}; return multi(f.file || 'Fonts\\FRIZQT__.TTF', f.height || 12, f.outline === 'THICK' ? 'THICKOUTLINE' : f.outline ? 'OUTLINE' : ''); });
  def('FO', 'SetFontObject', (r, o) => {
    const t = fontTarget(r);
    const f = rt.fontFrom(o);
    if (!f) { if (o == null) return; throw new LuaErr('SetFontObject: unknown font object'); }
    for (let c = f; c; c = c.fontObj) if (c === r) throw new LuaErr((r.name || tname(r)) + ':SetFontObject(): Can\'t create a font object loop');
    t.fontObj = f; t.font = { ...f.font };
    if (f.justifyH && t.kind === 'fontstring' && !t.attrs.justifyH) t.justifyH = String(f.justifyH).toUpperCase();
    ch();
  });
  def('FO', 'GetFontObject', r => fontTarget(r).fontObj || undefined);
  def('FO', 'SetTextColor', (r, a, b, c, d) => { const t = fontTarget(r); t.font = { ...(t.font || {}), color: color(a, b, c, d) }; ch(); });
  def('FO', 'GetTextColor', r => { const c = (fontTarget(r).font || {}).color || [1, 1, 1, 1]; return multi(c[0], c[1], c[2], c[3] == null ? 1 : c[3]); });
  def('FO', 'SetShadowColor', (r, a, b, c, d) => { const t = fontTarget(r); const s = (t.font && t.font.shadow) || { x: 1, y: -1 }; t.font = { ...(t.font || {}), shadow: { ...s, color: color(a, b, c, d) } }; ch(); });
  def('FO', 'SetShadowOffset', (r, x, y) => { const t = fontTarget(r); const s = (t.font && t.font.shadow) || { color: [0, 0, 0, 1] }; t.font = { ...(t.font || {}), shadow: { ...s, x: num(x), y: num(y) } }; if (!num(x) && !num(y)) delete t.font.shadow; ch(); });
  def('FO', 'GetShadowOffset', r => { const s = (fontTarget(r).font || {}).shadow; return s ? multi(s.x, s.y) : multi(0, 0); });
  def('FO', 'GetShadowColor', r => { const s = (fontTarget(r).font || {}).shadow; const c = s ? s.color : [0, 0, 0, 0]; return multi(c[0], c[1], c[2], c[3]); });
  def('JUS', 'SetJustifyH', (r, v) => { const t = r.kind === 'frame' ? r : r; t.justifyH = String(v || 'CENTER').toUpperCase(); ch(); });
  def('JUS', 'SetJustifyV', (r, v) => { r.justifyV = String(v || 'MIDDLE').toUpperCase(); ch(); });
  def('JUS', 'GetJustifyH', r => r.justifyH || 'CENTER');
  def('JUS', 'GetJustifyV', r => r.justifyV || 'MIDDLE');
  def('FO', 'CopyFontObject', (r, o) => { const f = rt.fontFrom(o); if (f) { r.font = { ...f.font }; ch(); } });
  def('FO', 'GetName', r => r.name || undefined);

  def('B', 'SetText', (r, v) => { setText(btnText(r), v); });
  def('B', 'GetText', r => r.ButtonText ? r.ButtonText.text : undefined);
  def('B', 'SetFormattedText', (r, f, ...a) => setText(btnText(r), rt.callLua('WD_fmt', f, ...a)[0]));
  def('B', 'GetFontString', r => r.ButtonText || undefined);
  def('B', 'SetFontString', (r, fs) => { if (fs && fs.id) { fs.special = 'ButtonText'; r.ButtonText = fs; ch(); } });
  def('B', 'GetTextWidth', r => r.ButtonText ? rt.measure(r.ButtonText, 0).w : 0);
  def('B', 'GetTextHeight', r => r.ButtonText ? rt.measure(r.ButtonText, 0).h : 0);
  for (const [k, layer] of [['NormalTexture', 'ARTWORK'], ['PushedTexture', 'ARTWORK'], ['DisabledTexture', 'ARTWORK'], ['HighlightTexture', 'HIGHLIGHT']]) {
    def('B', 'Set' + k, (r, v, blend) => texArg(r, k, layer, v, k === 'HighlightTexture' ? (blend || 'ADD') : null));
    def('B', 'Get' + k, r => r[k] || undefined);
    def('B', 'Set' + k.replace('Texture', 'Atlas'), (r, n) => { const t = special(r, k, layer); setAtlas(t, n); if (k === 'HighlightTexture') t.alphaMode = 'ADD'; });
    def('B', 'Clear' + k, r => { if (r[k]) { r.regions = r.regions.filter(x => x !== r[k]); r[k] = null; ch(); } });
  }
  for (const k of ['CheckedTexture', 'DisabledCheckedTexture']) {
    def('C', 'Set' + k, (r, v) => texArg(r, k, 'ARTWORK', v));
    def('C', 'Get' + k, r => r[k] || undefined);
  }
  for (const k of ['Normal', 'Highlight', 'Disabled']) {
    def('B', 'Set' + k + 'FontObject', (r, o) => { const f = rt.fontFrom(o); if (!f) return; r[k + 'FontObj'] = f; if (k === 'Normal') { const t = btnText(r); t.font = { ...f.font }; t.fontObj = f; } ch(); });
    def('B', 'Get' + k + 'FontObject', r => r[k + 'FontObj'] || undefined);
  }
  const enabled = r => !(r.attrs.enabled === 'false');
  def('B', 'Enable', r => { r.attrs.enabled = 'true'; fontState(r); ch(); });
  def('B', 'Disable', r => { r.attrs.enabled = 'false'; fontState(r); ch(); });
  def('B', 'SetEnabled', (r, v) => { r.attrs.enabled = v ? 'true' : 'false'; fontState(r); ch(); });
  def('B', 'IsEnabled', r => enabled(r));
  const fontState = r => { const t = r.ButtonText; if (!t) return; const f = !enabled(r) ? (r.DisabledFontObj || rt.fontFrom(r.DisabledFont || '')) : (r.NormalFontObj || rt.fontFrom(r.NormalFont || '')); if (f) t.font = { ...f.font }; };
  def('B', 'RegisterForClicks', (r, ...b) => { r.clicks = new Set(b.filter(Boolean).map(String)); });
  def('B', 'Click', (r, b) => { rt.click(r, b || 'LeftButton', false); });
  def('B', 'SetButtonState', (r, s, lock) => { if (String(s).toUpperCase() === 'PUSHED') rt.pressed = r; else if (rt.pressed === r) rt.pressed = null; ch(); });
  def('B', 'GetButtonState', r => rt.pressed === r ? 'PUSHED' : enabled(r) ? 'NORMAL' : 'DISABLED');
  def('B', 'LockHighlight', r => { r.lockHi = true; ch(); });
  def('B', 'UnlockHighlight', r => { r.lockHi = false; ch(); });
  def('B', 'SetPushedTextOffset SetMotionScriptsWhileDisabled SetHighlightLocked', (r, v) => { if (v === true) r.lockHi = true; });
  def('C', 'SetChecked', (r, v) => { if (v) rt.checked.add(r); else rt.checked.delete(r); ch(); });
  def('C', 'GetChecked', r => rt.checked.has(r));

  def('E', 'SetText', (r, v) => { r.attrs.text = v == null ? '' : String(v); if (r.maxLetters) r.attrs.text = r.attrs.text.slice(0, r.maxLetters); ch(); rt.callLua('WD_fire', r.id, 'OnTextChanged', false); });
  def('E', 'GetText', r => r.attrs.text || '');
  def('E', 'Insert', (r, v) => { r.attrs.text = (r.attrs.text || '') + String(v || ''); ch(); rt.callLua('WD_fire', r.id, 'OnTextChanged', false); });
  def('E', 'GetNumber', r => { const n = parseFloat(r.attrs.text); return isNaN(n) ? 0 : n; });
  def('E', 'SetNumber', (r, n) => via('SetText', r, String(num(n))));
  def('E', 'GetNumLetters', r => (r.attrs.text || '').length);
  def('E', 'SetFocus', r => rt.setFocus(r));
  def('E', 'ClearFocus', r => { if (rt.focus === r) rt.clearFocus(); });
  def('E', 'HasFocus', r => rt.focus === r);
  def('E', 'SetAutoFocus', (r, v) => { r.autoFocus = !!v; });
  def('E', 'SetMaxLetters', (r, n) => { r.maxLetters = num(n); });
  def('E', 'GetMaxLetters', r => r.maxLetters || 0);
  def('E', 'SetNumeric', (r, v) => { r.numeric = !!v; });
  def('E', 'IsNumeric', r => !!r.numeric);
  def('E', 'SetMultiLine', (r, v) => { r.multiLine = !!v; });
  def('E', 'IsMultiLine', r => !!r.multiLine);
  def('E', 'SetPassword', (r, v) => { r.password = !!v; });
  def('E', 'SetEnabled', (r, v) => { r.attrs.enabled = v ? 'true' : 'false'; ch(); });
  def('E', 'Enable', r => { r.attrs.enabled = 'true'; ch(); });
  def('E', 'Disable', r => { r.attrs.enabled = 'false'; ch(); });
  def('E', 'IsEnabled', r => enabled(r));
  def('E', 'HighlightText SetCursorPosition SetHistoryLines AddHistoryLine SetCountInvisibleLetters SetBlinkSpeed SetAltArrowKeyMode SetSecureText', () => { });
  def('E', 'SetTextInsets', (r, a, b, c, d) => { r.textInsets = [num(a), num(b), num(c), num(d)]; ch(); });
  def('E', 'GetTextInsets', r => multi(...(r.textInsets || [0, 0, 0, 0])));
  def('E', 'GetCursorPosition', r => (r.attrs.text || '').length);

  def('VAL', 'SetMinMaxValues', (r, a, b) => { r.minmax = [num(a), num(b)]; ch(); rt.callLua('WD_fire', r.id, 'OnMinMaxChanged', num(a), num(b)); rt.setValue(r, r.value || 0, false); });
  def('VAL', 'GetMinMaxValues', r => multi(...(r.minmax || [0, 0])));
  def('VAL', 'SetValue', (r, v) => rt.setValue(r, v, false));
  def('VAL', 'GetValue', r => r.value || 0);
  def('VAL', 'SetOrientation', (r, o) => { r.orientation = String(o || 'HORIZONTAL').toUpperCase(); ch(); });
  def('VAL', 'GetOrientation', r => r.orientation || 'HORIZONTAL');
  def('SL', 'SetValueStep', (r, s) => { r.step = num(s); });
  def('SL', 'GetValueStep', r => r.step || 0);
  def('SL', 'SetObeyStepOnDrag', (r, v) => { r.obeyStep = !!v; });
  def('SL', 'SetStepsPerPage', () => { });
  def('SL', 'SetThumbTexture', (r, v) => texArg(r, 'ThumbTexture', 'OVERLAY', v));
  def('SL', 'GetThumbTexture', r => r.ThumbTexture || undefined);
  def('SL', 'SetEnabled', (r, v) => { r.attrs.enabled = v ? 'true' : 'false'; ch(); });
  def('SL', 'Enable', r => { r.attrs.enabled = 'true'; ch(); });
  def('SL', 'Disable', r => { r.attrs.enabled = 'false'; ch(); });
  def('SL', 'IsEnabled', r => enabled(r));
  def('SB', 'SetStatusBarTexture', (r, v) => {
    if (v && v.id) { r.BarTexture = v; v.special = null; ch(); return; }
    if (!r.BarTexture) { r.BarTexture = rt.textureFor(r, 'ARTWORK', null, 0); }
    if (typeof v === 'string' && rt.data.atlas[lc(v)]) setAtlas(r.BarTexture, v); else setTex(r.BarTexture, v);
    if (r.barColor) r.BarTexture.color = r.barColor;
  });
  def('SB', 'GetStatusBarTexture', r => r.BarTexture || undefined);
  def('SB', 'SetStatusBarColor', (r, a, b, c, d) => { r.barColor = color(a, b, c, d); if (r.BarTexture) r.BarTexture.color = r.barColor; ch(); });
  def('SB', 'GetStatusBarColor', r => { const c = r.barColor || [1, 1, 1, 1]; return multi(...c); });
  def('SB', 'SetReverseFill', (r, v) => { r.reverse = !!v; ch(); });
  def('SB', 'GetReverseFill', r => !!r.reverse);
  def('SB', 'SetRotatesTexture', (r, v) => { r.rotatesTexture = !!v; });
  def('SB', 'SetFillStyle SetStatusBarDesaturated', () => { });
  def('SF', 'SetScrollChild', (r, c) => { if (!c || !c.id || c.kind !== 'frame') throw new LuaErr(tname(r) + ':SetScrollChild(): Usage: ' + tname(r) + ':SetScrollChild(frame)'); c.anchors = [{ point: 'TOPLEFT', relTo: r, relativePoint: 'TOPLEFT', x: 0, y: 0 }]; for (const x of rt.regs.values()) if (x.scrollChildOf === r) x.scrollChildOf = null; rt.setParent(c, r); c.scrollChildOf = r; r.scrollChild = c; c._scKey = null; ch(); });
  def('SF', 'GetScrollChild', r => r.scrollChild || undefined);
  const range = (r, v) => { const c = r.scrollChild; if (!c) return 0; const a = rt.rect(r), b = rt.rect(c); return Math.max(0, v ? (b.b - b.t) - (a.b - a.t) : (b.r - b.l) - (a.r - a.l)); };
  def('SF', 'GetVerticalScrollRange', r => range(r, true));
  def('SF', 'GetHorizontalScrollRange', r => range(r, false));
  def('SF', 'SetVerticalScroll', (r, v) => { r.vscroll = num(v); ch(); rt.callLua('WD_fire', r.id, 'OnVerticalScroll', r.vscroll); });
  def('SF', 'SetHorizontalScroll', (r, v) => { r.hscroll = num(v); ch(); rt.callLua('WD_fire', r.id, 'OnHorizontalScroll', r.hscroll); });
  def('SF', 'GetVerticalScroll', r => r.vscroll || 0);
  def('SF', 'GetHorizontalScroll', r => r.hscroll || 0);
  def('SF', 'UpdateScrollChildRect', () => { });
  def('CD', 'SetCooldown', (r, s, d) => { r.cd = [num(s), num(d)]; });
  def('CD', 'GetCooldownTimes', r => multi(...(r.cd || [0, 0]).map(x => x * 1000)));
  def('CD', 'Clear', r => { r.cd = null; });
  def('CD', 'SetDrawEdge SetDrawSwipe SetDrawBling SetHideCountdownNumbers SetSwipeColor SetReverse SetSwipeTexture SetEdgeTexture', () => { });

  def('SB', 'SetColorFill', (r, a, b, c, d) => via('SetStatusBarColor', r, a, b, c, d));
  def('CD', 'Pause', r => { r.cdPaused = true; });
  def('CD', 'Resume', r => { r.cdPaused = false; });
  def('CD', 'IsPaused', r => !!r.cdPaused);
  def('FS', 'SetTextToFit', (r, v) => setText(r, v));
  def('E', 'SetSecurityDisableSetText', (r, v) => { r.secNoSetText = !!v; });
  def('B', 'RegisterForMouse', (r, ...b) => { r.mouseButtons = new Set(b.filter(Boolean).map(String)); r.mouse = true; });
  def('F', 'SetPropagateMouseMotion', (r, v) => { r.propMotion = !!v; });
  def('F', 'GetPropagateMouseMotion', r => !!r.propMotion);
  def('F', 'SetPropagateMouseClicks', (r, v) => { r.propClicks = !!v; });
  def('F', 'GetPropagateMouseClicks', r => !!r.propClicks);
  def('F', 'EnableMouseMotion', (r, v) => { r.motion = v !== false && v != null; });
  def('F', 'IsMouseMotionEnabled', r => r.motion != null ? !!r.motion : !!r.mouse);
  def('R', 'IsMouseMotionFocus', r => rt.hover === r);
  def('F', 'SetClampRectInsets', (r, l, rr, t, b) => { r.clampInsets = [num(l), num(rr), num(t), num(b)]; });
  def('F', 'GetClampRectInsets', r => multi(...(r.clampInsets || [0, 0, 0, 0])));
  def('MDL', 'SetPortraitZoom', (r, v) => { r.portraitZoom = num(v); });
  def('MDL', 'GetPortraitZoom', r => r.portraitZoom || 0);
  def('MDL', 'SetRotation SetFacing', (r, v) => { r.facing = num(v); });
  def('MDL', 'GetFacing', r => r.facing || 0);
  def('MDL', 'SetPosition', (r, x, y, z) => { r.mpos = [num(x), num(y), num(z)]; });
  def('MDL', 'GetPosition', r => multi(...(r.mpos || [0, 0, 0])));
  def('MDL', 'SetCamDistanceScale', (r, v) => { r.camScale = num(v, 1); });
  def('MDL', 'GetCamDistanceScale', r => r.camScale == null ? 1 : r.camScale);
  def('MDL', 'SetCreature', (r, id) => { r.creature = num(id); r.displayInfo = null; rt.callLua('WD_fire', r.id, 'OnModelLoaded'); });
  def('SH', 'SetSpacing', (r, a, b) => { r.htmlSpacing = num(b != null ? b : a); ch(); });
  def('SH', 'SetTextColor', (r, a, b, c, d) => { r.font = { ...(r.font || {}), color: color(a, b, c, d) }; ch(); });
  def('SH', 'SetJustifyH', (r, v) => { r.justifyH = String(v || 'LEFT').toUpperCase(); ch(); });
  def('SH', 'SetFontObject', (r, o) => { const f = typeof o === 'string' ? rt.byName(o) : o; r.fontObj = f || null; ch(); });
  def('GT', 'AddFontStrings', (r, a, b) => { r.extraLines = r.extraLines || []; r.extraLines.push([a, b]); });

  return M;
}

export const TAGS = T;
