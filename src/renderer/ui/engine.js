const REC_FIELDS = new Set(['id', 'el', 'srcs', 'parent', 'children', 'regions', 'kind', 'owned', 'order', 'attrs', 'size', 'anchors', 'name', 'parentKey', 'hidden', 'type', 'layer', 'subLevel', 'text', 'keyValues', 'scripts', 'value', 'minmax', 'attr', '_ref']);
export const STRATA = ['WORLD', 'BACKGROUND', 'LOW', 'MEDIUM', 'HIGH', 'DIALOG', 'FULLSCREEN', 'FULLSCREEN_DIALOG', 'TOOLTIP'];
export const LAYERS = ['BACKGROUND', 'BORDER', 'ARTWORK', 'OVERLAY', 'HIGHLIGHT'];
export const FRAME_TYPES = new Set(['frame', 'button', 'checkbutton', 'editbox', 'slider', 'statusbar', 'scrollframe', 'cooldown', 'modelscene', 'playermodel', 'model', 'dressupmodel', 'messageframe', 'scrollingmessageframe', 'simplehtml', 'gametooltip', 'colorselect', 'eventframe', 'eventbutton', 'dropdownbutton', 'itembutton', 'unitbutton', 'minimap', 'movieframe', 'browser', 'checkout', 'offscreenframe', 'containedalertframe', 'tabardmodel', 'cinematicmodel', 'archaeologydigsitepanel', 'questpoiframe', 'scenariopoiframe', 'unitpositionframe', 'blob', 'fogofwarframe', 'maskframe', 'modelffx', 'auracontainer']);
const BUTTON_TEX = ['NormalTexture', 'PushedTexture', 'DisabledTexture', 'HighlightTexture', 'CheckedTexture', 'DisabledCheckedTexture', 'ThumbTexture', 'BarTexture'];

const lc = s => String(s || '').toLowerCase();
const num = (v, d = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
const bool = v => v === 'true' || v === true;
const kids = (el, tag) => el ? Array.from(el.children).filter(c => !tag || lc(c.tagName) === lc(tag)) : [];
const kid = (el, tag) => kids(el, tag)[0] || null;

export class GameData {
  constructor() {
    this.templates = new Map();
    this.fonts = new Map();
    this.atlas = {};
    this.nineSlice = {};
    this.images = new Map();
    this.fontFaces = new Map();
    this.onAsset = null;
    this.texUrl = p => 'wowtex://tex/' + encodeURIComponent(p);
    this.fontUrl = p => 'wowtex://font/' + encodeURIComponent(p);
    this.localDir = null;
  }

  addXml(text, source, priority = 0, given = null) {
    let doc = given;
    if (!doc) try { doc = new DOMParser().parseFromString(text.replace(/^\uFEFF/, ''), 'text/xml'); } catch (e) { return 0; }
    if (doc.getElementsByTagName('parsererror').length) return 0;
    let n = 0;
    const visit = el => {
      for (const c of Array.from(el.children)) {
        const t = lc(c.tagName);
        const name = c.getAttribute('name');
        if (t === 'font' || t === 'fontfamily') {
          if (name) { const cur = this.fonts.get(lc(name)); if (!cur || cur.priority <= priority) this.fonts.set(lc(name), { el: c, priority, source }); n++; }
          continue;
        }
        if (t === 'include' || t === 'script') continue;
        if (t === 'scopedmodifier') { visit(c); continue; }
        if (name && (c.getAttribute('virtual') === 'true' || c.getAttribute('intrinsic') === 'true')) {
          const cur = this.templates.get(lc(name));
          if (!cur || cur.priority <= priority) this.templates.set(lc(name), { el: c, priority, source, intrinsic: c.getAttribute('intrinsic') === 'true' });
          n++;
        }
      }
    };
    visit(doc.documentElement);
    return n;
  }

  template(name) { const t = this.templates.get(lc(String(name || '').trim())); return t ? t.el : null; }

  fontInfo(name, seen = new Set()) {
    const key = lc(name);
    if (!key || seen.has(key)) return null;
    seen.add(key);
    const f = this.fonts.get(key);
    if (!f) return null;
    let el = f.el;
    if (lc(el.tagName) === 'fontfamily') {
      const m = kids(el, 'Member').find(x => lc(x.getAttribute('alphabet')) === 'roman') || kid(el, 'Member');
      el = m ? kid(m, 'Font') : null;
      if (!el) return null;
    }
    return this.fontFromEl(el, seen);
  }

  fontFromEl(el, seen = new Set()) {
    const base = el.getAttribute('inherits') ? (this.fontInfo(el.getAttribute('inherits'), seen) || {}) : {};
    const o = { ...base };
    if (el.getAttribute('font')) o.file = el.getAttribute('font');
    if (el.getAttribute('height')) o.height = num(el.getAttribute('height'));
    if (el.getAttribute('outline')) o.outline = el.getAttribute('outline');
    if (el.getAttribute('justifyH')) o.justifyH = el.getAttribute('justifyH');
    if (el.getAttribute('justifyV')) o.justifyV = el.getAttribute('justifyV');
    if (el.getAttribute('monochrome')) o.monochrome = bool(el.getAttribute('monochrome'));
    const fh = kid(el, 'FontHeight');
    if (fh) { const a = kid(fh, 'AbsValue'); o.height = num(fh.getAttribute('val') || (a && a.getAttribute('val')), o.height); }
    const col = kid(el, 'Color');
    if (col) o.color = readColor(col);
    const sh = kid(el, 'Shadow');
    if (sh) {
      const off = readXY(kid(sh, 'Offset'));
      const sc = kid(sh, 'Color');
      o.shadow = { x: off ? off.x : 1, y: off ? off.y : -1, color: sc ? readColor(sc) : [0, 0, 0, 1] };
    }
    return o;
  }

  image(path) {
    if (!path) return null;
    const key = String(path);
    let e = this.images.get(key);
    if (e) return e.ready ? e.img : null;
    const img = new Image();
    e = { img, ready: false, failed: false };
    this.images.set(key, e);
    img.onload = () => { e.ready = true; if (this.onAsset) this.onAsset(); };
    img.onerror = () => { e.failed = true; if (this.onAsset) this.onAsset(); };
    img.src = /^local:/.test(key) ? 'wowtex://local/' + encodeURIComponent(key.slice(6)) : this.texUrl(key);
    return null;
  }

  fontFamily(file) {
    if (!file) return null;
    const key = lc(file).replace(/\\/g, '/');
    let e = this.fontFaces.get(key);
    if (e) return e.ready ? e.family : null;
    const family = 'wowfont_' + key.replace(/[^a-z0-9]/g, '_');
    e = { family, ready: false };
    this.fontFaces.set(key, e);
    const url = /^local:/.test(file) ? 'wowtex://local/' + encodeURIComponent(file.slice(6)) : this.fontUrl(key);
    const ff = new FontFace(family, 'url("' + url + '")');
    ff.load().then(f => { document.fonts.add(f); e.ready = true; if (this.onAsset) this.onAsset(); }).catch(() => { e.failed = true; });
    return null;
  }
}

export function readColor(el) {
  if (!el) return null;
  return [num(el.getAttribute('r'), 1), num(el.getAttribute('g'), 1), num(el.getAttribute('b'), 1), num(el.getAttribute('a'), 1)];
}

function readXY(el) {
  if (!el) return null;
  const abs = kid(el, 'AbsDimension');
  const src = abs || el;
  if (!src.hasAttribute('x') && !src.hasAttribute('y')) return null;
  return { x: num(src.getAttribute('x')), y: num(src.getAttribute('y')), hasX: src.hasAttribute('x'), hasY: src.hasAttribute('y') };
}

function readSize(el) {
  const s = kid(el, 'Size');
  if (!s) return null;
  const v = readXY(s);
  if (!v) return null;
  return { w: v.hasX ? v.x : null, h: v.hasY ? v.y : null };
}

function readAnchors(el) {
  const a = kid(el, 'Anchors');
  if (!a) return null;
  return kids(a, 'Anchor').map(x => {
    const off = readXY(kid(x, 'Offset'));
    return {
      point: (x.getAttribute('point') || 'TOPLEFT').toUpperCase(),
      relativeTo: x.getAttribute('relativeTo'),
      relativeKey: x.getAttribute('relativeKey'),
      relativePoint: (x.getAttribute('relativePoint') || x.getAttribute('point') || 'TOPLEFT').toUpperCase(),
      x: x.hasAttribute('x') ? num(x.getAttribute('x')) : (off ? off.x : 0),
      y: x.hasAttribute('y') ? num(x.getAttribute('y')) : (off ? off.y : 0),
      el: x
    };
  });
}

function chain(el, data, seen = new Set()) {
  const out = [];
  const inh = el.getAttribute('inherits');
  if (inh) {
    for (const n of inh.split(',').map(s => s.trim()).filter(Boolean)) {
      if (seen.has(lc(n))) continue;
      const t = data.template(n);
      if (t) { seen.add(lc(n)); out.push(...chain(t, data, seen)); seen.delete(lc(n)); }
    }
  }
  const tag = el.tagName;
  if (!FRAME_TYPES.has(lc(tag)) || lc(tag) === 'dropdownbutton' || lc(tag) === 'eventframe' || lc(tag) === 'itembutton') {
    const it = data.templates.get(lc(tag));
    if (it && it.intrinsic && it.el !== el && !seen.has(lc(tag))) { seen.add(lc(tag)); out.unshift(...chain(it.el, data, seen)); }
  }
  out.push(el);
  return out;
}

function baseType(srcs, data) {
  for (let i = srcs.length - 1; i >= 0; i--) {
    const t = lc(srcs[i].tagName);
    if (['dropdownbutton', 'eventbutton', 'itembutton', 'unitbutton'].includes(t)) return 'button';
    if (t === 'eventframe' || t === 'containedalertframe') return 'frame';
    if (FRAME_TYPES.has(t)) return t;
  }
  const t = lc(srcs[srcs.length - 1].tagName);
  const it = data.templates.get(t);
  if (it) return lc(it.el.tagName);
  return 'frame';
}

let uid = 0;

export function buildRegion(el, parent, data, opts = {}) {
  const srcs = chain(el, data);
  const rawTag = lc(el.tagName);
  const tag = BUTTON_TEX.some(b => lc(b) === rawTag) ? 'texture' : rawTag === 'buttontext' ? 'fontstring' : rawTag;
  const isFrame = !['texture', 'fontstring', 'masktexture', 'line'].includes(tag) && !(data.template(el.getAttribute('inherits') || '') && ['texture', 'fontstring'].includes(lc((data.template((el.getAttribute('inherits') || '').split(',')[0]) || {}).tagName)) && !FRAME_TYPES.has(tag));
  const r = { id: ++uid, el, srcs, parent, children: [], regions: [], kind: isFrame ? 'frame' : tag, owned: !!opts.owned, order: uid };
  r.attrs = {};
  for (const s of srcs) for (const a of Array.from(s.attributes)) {
    if (a.name === 'virtual' || a.name === 'intrinsic') continue;
    if (a.name === 'name' && s !== el) continue;
    r.attrs[a.name] = a.value;
  }
  if (isFrame) r.type = baseType(srcs, data);
  r.size = null; r.anchors = null;
  for (const s of srcs) {
    const sz = readSize(s);
    if (sz) r.size = { w: sz.w != null ? sz.w : (r.size ? r.size.w : null), h: sz.h != null ? sz.h : (r.size ? r.size.h : null) };
    const an = readAnchors(s);
    if (an) r.anchors = an;
  }
  if (srcs.some(x => x !== el && x.getAttribute('name') === 'UIPanelCloseButtonDefaultAnchors') && !readAnchors(el)) { r.size = { w: 24, h: 24 }; r.anchors = [{ point: 'TOPRIGHT', relativePoint: 'TOPRIGHT', x: 1, y: 0 }]; }
  if (bool(r.attrs.setAllPoints) && !r.anchors) r.anchors = [{ point: 'TOPLEFT', relativePoint: 'TOPLEFT', x: 0, y: 0 }, { point: 'BOTTOMRIGHT', relativePoint: 'BOTTOMRIGHT', x: 0, y: 0 }];
  r.name = r.attrs.name ? r.attrs.name.replace(/^\$parent/i, parentName(parent) || 'Top') : null;
  r.parentKey = r.attrs.parentKey || null;
  r.hidden = bool(r.attrs.hidden);
  r.alpha = r.attrs.alpha != null ? num(r.attrs.alpha, 1) : 1;
  r.keyValues = {};
  for (const s of srcs) {
    const kv = kid(s, 'KeyValues');
    if (kv) for (const k of kids(kv, 'KeyValue')) r.keyValues[k.getAttribute('key')] = k.getAttribute('value');
  }
  if (parent && r.parentKey && !REC_FIELDS.has(r.parentKey) && (!(r.parentKey in parent) || parent[r.parentKey] == null || (typeof parent[r.parentKey] === 'object' && parent[r.parentKey].kind))) parent[r.parentKey] = r;
  if (!isFrame) { readVisual(r, srcs, data); return r; }

  r.frameLevel = r.attrs.frameLevel != null ? num(r.attrs.frameLevel) : (parent ? parent.frameLevel + 1 : 0);
  r.strata = (r.attrs.frameStrata || (parent ? parent.strata : 'MEDIUM')).toUpperCase();
  r.clip = bool(r.attrs.clipChildren) || r.type === 'scrollframe';
  r.text = r.attrs.text || null;
  for (const s of srcs) {
    const hr = kids(s, 'HitRectInsets').pop();
    if (!hr) continue;
    const ins = kids(hr).pop();
    const g = k => (hr.hasAttribute(k) ? num(hr.getAttribute(k)) : ins && ins.hasAttribute(k) ? num(ins.getAttribute(k)) : 0);
    r.hitInsets = [g('left'), g('right'), g('top'), g('bottom')];
    [r.hitLeft, r.hitRight, r.hitTop, r.hitBottom] = r.hitInsets;
  }

  for (const s of srcs) {
    const owned = opts.owned && s === el;
    const layers = kid(s, 'Layers');
    if (layers) for (const L of kids(layers, 'Layer')) {
      const level = (L.getAttribute('level') || 'ARTWORK').toUpperCase();
      const sub = num(L.getAttribute('textureSubLevel'), 0);
      for (const c of Array.from(L.children)) {
        const t = lc(c.tagName);
        if (t !== 'texture' && t !== 'fontstring' && t !== 'line') continue;
        const reg = buildRegion(c, r, data, { owned });
        reg.layer = level; reg.subLevel = reg.attrs.textureSubLevel != null ? num(reg.attrs.textureSubLevel) : sub;
        if (!reg.anchors && reg.kind === 'texture') reg.anchors = [{ point: 'TOPLEFT', relativePoint: 'TOPLEFT', x: 0, y: 0 }, { point: 'BOTTOMRIGHT', relativePoint: 'BOTTOMRIGHT', x: 0, y: 0 }];
        else if (!reg.anchors && reg.kind === 'fontstring') { const j = reg.justifyH || 'CENTER'; reg.anchors = [{ point: j, relativePoint: j, x: 0, y: 0 }]; }
        r.regions.push(reg);
      }
    }
    for (const bt of BUTTON_TEX) {
      const c = kid(s, bt);
      if (!c) continue;
      r.regions = r.regions.filter(x => x.special !== bt);
      const reg = buildRegion(c, r, data, { owned });
      reg.special = bt;
      reg.layer = bt === 'HighlightTexture' ? 'HIGHLIGHT' : bt === 'ThumbTexture' ? 'OVERLAY' : 'ARTWORK';
      reg.subLevel = 0;
      if (!reg.anchors) reg.anchors = bt === 'ThumbTexture' ? [{ point: 'CENTER', relativePoint: 'CENTER', x: 0, y: 0 }] : [{ point: 'TOPLEFT', relativePoint: 'TOPLEFT', x: 0, y: 0 }, { point: 'BOTTOMRIGHT', relativePoint: 'BOTTOMRIGHT', x: 0, y: 0 }];
      r.regions.push(reg);
      r[bt] = reg;
    }
    const btxt = kid(s, 'ButtonText');
    if (btxt) {
      r.regions = r.regions.filter(x => x.special !== 'ButtonText');
      const reg = buildRegion(btxt, r, data, { owned });
      reg.special = 'ButtonText'; reg.layer = 'OVERLAY'; reg.subLevel = 0;
      if (!reg.anchors) reg.anchors = [{ point: 'CENTER', relativePoint: 'CENTER', x: 0, y: 0 }];
      r.regions.push(reg); r.ButtonText = reg;
    }
    for (const fk of ['NormalFont', 'HighlightFont', 'DisabledFont']) {
      const f = kid(s, fk);
      if (f) r[fk] = f.getAttribute('style') || f.getAttribute('inherits');
    }
    const bc = kid(s, 'BarColor');
    if (bc) r.barColor = readColor(bc);
    const frames = kid(s, 'Frames');
    if (frames) for (const c of Array.from(frames.children)) r.children.push(buildRegion(c, r, data, { owned }));
    const sc = kid(s, 'ScrollChild');
    if (sc) for (const c of Array.from(sc.children)) { const ch = buildRegion(c, r, data, { owned }); ch.scrollChild = true; r.children.push(ch); }
    const fs = kid(s, 'FontString');
    if (fs && (r.type === 'editbox' || r.type === 'messageframe')) r.editFont = fs;
  }
  if (r.type === 'editbox') r.editFontObj = r.attrs.font || (r.editFont && r.editFont.getAttribute('inherits')) || 'ChatFontNormal';
  if (r.text && (r.type === 'button' || r.type === 'checkbutton')) {
    if (!r.ButtonText) {
      const doc = el.ownerDocument;
      const fe = doc.createElement('FontString');
      fe.setAttribute('inherits', r.NormalFont || 'GameFontNormal');
      const reg = buildRegion(fe, r, data, {});
      reg.special = 'ButtonText'; reg.layer = 'OVERLAY'; reg.subLevel = 0; reg.synthetic = true;
      reg.anchors = r.type === 'checkbutton' ? [{ point: 'LEFT', relativePoint: 'RIGHT', x: 0, y: 1 }] : [{ point: 'CENTER', relativePoint: 'CENTER', x: 0, y: 0 }];
      r.regions.push(reg); r.ButtonText = reg;
    }
    r.ButtonText.text = r.text;
    if (r.NormalFont && !r.ButtonText.attrs.inherits) r.ButtonText.font = data.fontInfo(r.NormalFont) || r.ButtonText.font;
  }
  if (r.keyValues.layoutType && data.nineSlice[r.keyValues.layoutType] && !(r.children || []).some(c => c.parentKey === 'NineSlice')) applyNineSlice(r, data.nineSlice[r.keyValues.layoutType], data);
  else if (r.parentKey === 'NineSlice' && r.parent && r.parent.keyValues.layoutType && data.nineSlice[r.parent.keyValues.layoutType]) applyNineSlice(r, data.nineSlice[r.parent.keyValues.layoutType], data);
  return r;
}

function parentName(p) {
  while (p) { if (p.name) return p.name; p = p.parent; }
  return '';
}

function readVisual(r, srcs, data) {
  r.file = null; r.atlas = null; r.color = null; r.texCoords = null; r.font = null;
  for (const s of srcs) {
    if (s.getAttribute('file')) { r.file = s.getAttribute('file'); r.atlas = null; }
    if (s.getAttribute('atlas')) { r.atlas = s.getAttribute('atlas'); r.file = null; }
    const c = kid(s, 'Color');
    if (c) r.color = readColor(c);
    const tc = kids(s, 'TexCoords').pop();
    if (tc) {
      const rect = kid(tc, 'Rect');
      if (rect) r.texCoords = [num(rect.getAttribute('ULx')), num(rect.getAttribute('LRx'), 1), num(rect.getAttribute('ULy')), num(rect.getAttribute('LRy'), 1)];
      else r.texCoords = [num(tc.getAttribute('left')), num(tc.getAttribute('right'), 1), num(tc.getAttribute('top')), num(tc.getAttribute('bottom'), 1)];
    }
    const g = kid(s, 'Gradient');
    if (g) r.gradient = { orientation: (g.getAttribute('orientation') || 'HORIZONTAL').toUpperCase(), min: readColor(kid(g, 'MinColor')), max: readColor(kid(g, 'MaxColor')) };
  }
  r.solid = !!(r.color && !r.file && !r.atlas);
  r.horizTile = bool(r.attrs.horizTile); r.vertTile = bool(r.attrs.vertTile);
  r.alphaMode = (r.attrs.alphaMode || 'BLEND').toUpperCase();
  r.desaturated = bool(r.attrs.desaturated);
  if (r.atlas) {
    const a = data.atlas[lc(r.atlas)];
    r.atlasInfo = a || null;
    if (a && bool(r.attrs.useAtlasSize) && !r.size) r.size = { w: a.w, h: a.h };
    if (a && bool(r.attrs.useAtlasSize) && r.size) r.size = { w: r.size.w != null ? r.size.w : a.w, h: r.size.h != null ? r.size.h : a.h };
  }
  if (r.kind === 'fontstring') {
    let f = r.attrs.inherits ? data.fontInfo(r.attrs.inherits.split(',')[0]) : null;
    if (!f && r.attrs.font) f = data.fontInfo(r.attrs.font);
    f = f ? { ...f } : { file: 'Fonts\\FRIZQT__.TTF', height: 12, color: [1, 0.82, 0, 1] };
    for (const s of srcs) {
      if (lc(s.tagName) !== 'fontstring' && lc(s.tagName) !== 'buttontext') continue;
      if (s.getAttribute('font') && /\.(ttf|otf)$/i.test(s.getAttribute('font'))) f.file = s.getAttribute('font');
      const fh = kid(s, 'FontHeight');
      if (fh) f.height = num(fh.getAttribute('val'), f.height);
      if (s.getAttribute('outline')) f.outline = s.getAttribute('outline');
      const sh = kid(s, 'Shadow');
      if (sh) { const off = readXY(kid(sh, 'Offset')); f.shadow = { x: off ? off.x : 1, y: off ? off.y : -1, color: readColor(kid(sh, 'Color')) || [0, 0, 0, 1] }; }
    }
    if (r.color) f.color = r.color;
    r.font = f;
    r.text = r.attrs.text != null ? r.attrs.text : null;
    r.justifyH = (r.attrs.justifyH || f.justifyH || 'CENTER').toUpperCase();
    r.justifyV = (r.attrs.justifyV || f.justifyV || 'MIDDLE').toUpperCase();
    r.wordwrap = r.attrs.wordwrap !== 'false';
    r.maxLines = num(r.attrs.maxLines, 0);
  }
}

function applyNineSlice(frame, layout, data) {
  const doc = frame.el.ownerDocument;
  const setup = [
    ['TopLeftCorner', 'TOPLEFT', null, false, false],
    ['TopRightCorner', 'TOPRIGHT', null, true, false],
    ['BottomLeftCorner', 'BOTTOMLEFT', null, false, true],
    ['BottomRightCorner', 'BOTTOMRIGHT', null, true, true],
    ['TopEdge', 'TOPLEFT', 'TOPRIGHT', false, false, ['TopLeftCorner', 'TopRightCorner'], 'h'],
    ['BottomEdge', 'BOTTOMLEFT', 'BOTTOMRIGHT', false, true, ['BottomLeftCorner', 'BottomRightCorner'], 'h'],
    ['LeftEdge', 'TOPLEFT', 'BOTTOMLEFT', false, false, ['TopLeftCorner', 'BottomLeftCorner'], 'v'],
    ['RightEdge', 'TOPRIGHT', 'BOTTOMRIGHT', true, false, ['TopRightCorner', 'BottomRightCorner'], 'v'],
    ['Center']
  ];
  const pieces = {};
  for (const [name, point, relPoint, mh, mv, rel, tile] of setup) {
    const pl = layout[name];
    if (!pl) continue;
    const e = doc.createElement('Texture');
    const reg = buildRegion(e, frame, data, {});
    reg.synthetic = true;
    reg.parentKey = name;
    reg.layer = (pl.layer || frame.keyValues.layoutTextureLayer || 'BORDER').toUpperCase();
    reg.subLevel = pl.subLevel || 0;
    reg.atlas = pl.atlas;
    const a = data.atlas[lc(pl.atlas)];
    reg.atlasInfo = a || null;
    const mirror = pl.mirrorLayout != null ? pl.mirrorLayout : layout.mirrorLayout;
    let l = 0, rr = 1, t = 0, b = 1;
    if (mirror) { if (mv) { t = 1; b = 0; } if (mh) { l = 1; rr = 0; } }
    reg.texCoords = [l, rr, t, b];
    reg.horizTile = tile === 'h' || (pl.atlas || '').startsWith('_');
    reg.vertTile = tile === 'v' || (pl.atlas || '').startsWith('!');
    if (name.endsWith('Corner')) {
      reg.size = a ? { w: a.w, h: a.h } : { w: 0, h: 0 };
      reg.anchors = [{ point: pl.point || point, relTo: frame, relativePoint: pl.relativePoint || point, x: pl.x || 0, y: pl.y || 0 }];
    } else if (name === 'Center') {
      reg.size = null;
      if (layout.threeSliceVertical) reg.anchors = [{ point: 'TOPLEFT', relTo: pieces.TopEdge, relativePoint: 'BOTTOMLEFT', x: pl.x || 0, y: pl.y || 0 }, { point: 'BOTTOMRIGHT', relTo: pieces.BottomEdge, relativePoint: 'TOPRIGHT', x: pl.x1 || 0, y: pl.y1 || 0 }];
      else if (layout.threeSliceHorizontal) reg.anchors = [{ point: 'TOPLEFT', relTo: pieces.LeftEdge, relativePoint: 'TOPRIGHT', x: pl.x || 0, y: pl.y || 0 }, { point: 'BOTTOMRIGHT', relTo: pieces.RightEdge, relativePoint: 'BOTTOMLEFT', x: pl.x1 || 0, y: pl.y1 || 0 }];
      else reg.anchors = [{ point: 'TOPLEFT', relTo: pieces.TopLeftCorner, relativePoint: 'BOTTOMRIGHT', x: pl.x || 0, y: pl.y || 0 }, { point: 'BOTTOMRIGHT', relTo: pieces.BottomRightCorner, relativePoint: 'TOPLEFT', x: pl.x1 || 0, y: pl.y1 || 0 }];
      reg.horizTile = !!(a && (pl.atlas || '').startsWith('_')); reg.vertTile = !!(a && (pl.atlas || '').startsWith('!'));
    } else {
      reg.size = a ? (tile === 'h' ? { w: null, h: a.h } : { w: a.w, h: null }) : null;
      if (layout.threeSliceVertical || layout.threeSliceHorizontal) reg.anchors = [{ point, relTo: frame, relativePoint: point, x: pl.x || 0, y: pl.y || 0 }, { point: relPoint, relTo: frame, relativePoint: relPoint, x: pl.x1 || 0, y: pl.y1 || 0 }];
      else reg.anchors = [{ point, relTo: pieces[rel[0]] || frame, relativePoint: relPoint, x: pl.x || 0, y: pl.y || 0 }, { point: relPoint, relTo: pieces[rel[1]] || frame, relativePoint: point, x: pl.x1 || 0, y: pl.y1 || 0 }];
    }
    pieces[name] = reg;
    frame.regions.push(reg);
  }
}

export function walk(r, fn, depth = 0) {
  fn(r, depth);
  for (const x of r.regions || []) fn(x, depth + 1);
  for (const c of r.children || []) walk(c, fn, depth + 1);
}

function pt(rect, p) {
  const x = p.includes('LEFT') ? rect.l : p.includes('RIGHT') ? rect.r : (rect.l + rect.r) / 2;
  const y = p.startsWith('TOP') ? rect.t : p.startsWith('BOTTOM') ? rect.b : (rect.t + rect.b) / 2;
  return [x, y];
}

export class Layout {
  constructor(roots, screen, data, measure) {
    this.roots = roots; this.screen = screen; this.data = data; this.measure = measure;
    this.rects = new Map(); this.busy = new Set(); this.byName = new Map();
    for (const r of roots) walk(r, x => { if (x.name) this.byName.set(lc(x.name), x); });
  }

  findRel(r, a) {
    if (a.relTo) return a.relTo;
    if (a.relativeKey) {
      let cur = r;
      for (const part of a.relativeKey.split('.').filter(Boolean)) {
        if (/^\$parent/i.test(part)) cur = cur.parent;
        else { const v = cur[part]; cur = v && typeof v === 'object' && v.kind ? v : null; }
        if (!cur || cur === r) return r.parent || 'SCREEN';
      }
      return cur || r.parent || 'SCREEN';
    }
    if (a.relativeTo) {
      const n = a.relativeTo.replace(/\$parent/gi, parentName(r.parent));
      if (/^uiparent$/i.test(n)) return 'SCREEN';
      const t = this.byName.get(lc(n));
      if (t) return t;
      if (a.relativeTo.startsWith('$parent')) {
        let cur = r.parent; const rest = a.relativeTo.slice(7);
        if (!rest) return cur;
        return cur;
      }
      return r.parent || 'SCREEN';
    }
    return r.parent || 'SCREEN';
  }

  rectOf(target) {
    if (!target || target === 'SCREEN') return { l: 0, t: 0, r: this.screen.w, b: this.screen.h };
    return this.rect(target);
  }

  rect(r) {
    if (this.rects.has(r)) return this.rects.get(r);
    if (this.busy.has(r)) return { l: 0, t: 0, r: 0, b: 0, bad: true };
    this.busy.add(r);
    let w = r.size && r.size.w != null ? r.size.w : null;
    let h = r.size && r.size.h != null ? r.size.h : null;
    if (r.kind === 'fontstring' && (w == null || w === 0 || h == null || h === 0) && this.measure) {
      const m = this.measure(r, w || 0);
      if (w == null || w === 0) w = m.w;
      if (h == null || h === 0) h = m.h;
    }
    let anchors = r.anchors;
    if (!anchors || !anchors.length) {
      if (!r.parent) anchors = [{ point: 'CENTER', relativePoint: 'CENTER', x: 0, y: 0 }];
      else anchors = r.kind === 'frame' ? [] : [];
    }
    let L = null, R = null, CX = null, T = null, B = null, CY = null;
    for (const a of anchors) {
      const rel = this.rectOf(this.findRel(r, a));
      const [x, y] = pt(rel, a.relativePoint);
      const ax = x + a.x, ay = y - a.y;
      const p = a.point;
      if (p.includes('LEFT')) L = ax; else if (p.includes('RIGHT')) R = ax; else CX = ax;
      if (p.startsWith('TOP')) T = ay; else if (p.startsWith('BOTTOM')) B = ay; else CY = ay;
    }
    const ww = w || 0, hh = h || 0;
    let l, rr, t, b;
    if (L != null && R != null) { l = L; rr = R; }
    else if (L != null && CX != null) { l = L; rr = 2 * CX - L; }
    else if (R != null && CX != null) { rr = R; l = 2 * CX - R; }
    else if (L != null) { l = L; rr = L + ww; }
    else if (R != null) { rr = R; l = R - ww; }
    else if (CX != null) { l = CX - ww / 2; rr = CX + ww / 2; }
    else { l = 0; rr = ww; }
    if (T != null && B != null) { t = T; b = B; }
    else if (T != null && CY != null) { t = T; b = 2 * CY - T; }
    else if (B != null && CY != null) { b = B; t = 2 * CY - B; }
    else if (T != null) { t = T; b = T + hh; }
    else if (B != null) { b = B; t = B - hh; }
    else if (CY != null) { t = CY - hh / 2; b = CY + hh / 2; }
    else { t = 0; b = hh; }
    const out = { l, t, r: rr, b, unanchored: !anchors.length };
    this.busy.delete(r);
    this.rects.set(r, out);
    return out;
  }
}

export function flatten(roots) {
  const frames = [];
  let order = 0;
  const visit = (f, parentAlpha, parentVisible, clip) => {
    const visible = parentVisible && !f.hidden;
    const alpha = parentAlpha * f.alpha;
    f._order = order++;
    f._alpha = alpha; f._visible = visible; f._clip = clip;
    frames.push(f);
    const nextClip = f.clip ? f : clip;
    for (const c of f.children) visit(c, alpha, visible, nextClip);
  };
  for (const r of roots) visit(r, 1, true, null);
  frames.sort((a, b) => (STRATA.indexOf(a.strata) - STRATA.indexOf(b.strata)) || (a.frameLevel - b.frameLevel) || (a._order - b._order));
  return frames;
}

export function sortedRegions(f) {
  return f.regions.slice().sort((a, b) => (LAYERS.indexOf(a.layer) - LAYERS.indexOf(b.layer)) || (a.subLevel - b.subLevel) || (a.order - b.order));
}
