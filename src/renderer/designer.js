import { buildRegion, walk, LAYERS, STRATA } from './ui/engine.js';
import { render, hitTest } from './ui/draw.js';
import { serializeXml } from './xmlfmt.js';

const FRAME_TAGS = ['Frame', 'Button', 'CheckButton', 'EditBox', 'Slider', 'StatusBar', 'ScrollFrame', 'Cooldown', 'GameTooltip', 'MessageFrame', 'ScrollingMessageFrame', 'SimpleHTML', 'ModelScene', 'PlayerModel', 'DropdownButton', 'EventFrame'];
const POINTS = ['TOPLEFT', 'TOP', 'TOPRIGHT', 'LEFT', 'CENTER', 'RIGHT', 'BOTTOMLEFT', 'BOTTOM', 'BOTTOMRIGHT'];
export const SCRIPT_HANDLERS = ['OnLoad', 'OnShow', 'OnHide', 'OnEvent', 'OnUpdate', 'OnClick', 'OnEnter', 'OnLeave', 'OnMouseDown', 'OnMouseUp', 'OnMouseWheel', 'OnDragStart', 'OnDragStop', 'OnSizeChanged', 'OnValueChanged', 'OnTextChanged', 'OnEnterPressed', 'OnEscapePressed', 'OnEditFocusGained', 'OnEditFocusLost', 'OnKeyDown'];
export const RESOLUTIONS = [[1280, 720], [1920, 1080], [2560, 1080], [2560, 1440], [3440, 1440], [3840, 1600], [3840, 2160], [5120, 1440]];

const lc = s => String(s || '').toLowerCase();
const kids = (el, tag) => Array.from(el.children).filter(c => !tag || lc(c.tagName) === lc(tag));
const kid = (el, tag) => kids(el, tag)[0] || null;
const r1 = v => Math.round(v * 10) / 10;
const isFrameEl = (el, data) => { const t = el.tagName; return FRAME_TAGS.includes(t) || (data.templates.get(lc(t)) || {}).intrinsic; };
const isRegionEl = el => ['Texture', 'FontString', 'Line'].includes(el.tagName);

function pt(rect, p) {
  const x = p.includes('LEFT') ? rect.l : p.includes('RIGHT') ? rect.r : (rect.l + rect.r) / 2;
  const y = p.startsWith('TOP') ? rect.t : p.startsWith('BOTTOM') ? rect.b : (rect.t + rect.b) / 2;
  return [x, y];
}

const BACKDROPS = ['7377860', '1035011', '447132', '343001', '131839'];

export class Designer {
  constructor(host, data, cb) {
    this.host = host; this.data = data; this.cb = cb;
    this.res = [1920, 1080]; this.uiScale = 1; this.zoom = 0; this.panX = 0; this.panY = 0; this.interactive = false; this.showHidden = true; this.showTemplates = true;
    this.selected = null; this.hoverEl = null; this.state = { checked: new Set() };
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'design-canvas';
    host.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.doc = null; this.roots = [];
    new ResizeObserver(() => { this.zoom = 0; this.panX = 0; this.panY = 0; this.draw(); if (this.cb.onView) this.cb.onView(); }).observe(host);
    this.bindMouse();
    data.onAsset = () => this.queueDraw();
  }

  setText(text) {
    const doc = new DOMParser().parseFromString(text, 'text/xml');
    if (doc.getElementsByTagName('parsererror').length) { this.error = 'This XML has an error. Fix it in the code view to see the design.'; this.draw(); return false; }
    this.error = null;
    const selPath = this.selected ? this.pathOf(this.selected) : null;
    this.doc = doc;
    this.selected = selPath ? this.byPath(selPath) : null;
    this.rebuild();
    return true;
  }

  pathOf(el) { const p = []; while (el && el.parentElement) { p.unshift(Array.from(el.parentElement.children).indexOf(el)); el = el.parentElement; } return p; }
  byPath(p) { let el = this.doc.documentElement; for (const i of p) { el = el && el.children[i]; } return el || null; }

  rebuild() {
    this.roots = [];
    if (!this.doc) return this.draw();
    const ui = this.doc.documentElement;
    const tops = kids(ui).filter(c => isFrameEl(c, this.data) || isRegionEl(c));
    const hasReal = tops.some(c => c.getAttribute('virtual') !== 'true');
    for (const c of tops) {
      const virt = c.getAttribute('virtual') === 'true';
      if (virt && hasReal && !this.showTemplates) continue;
      if (isRegionEl(c)) continue;
      try {
        const r = buildRegion(c, null, this.data, { owned: true });
        if (virt) r.isTemplatePreview = true;
        if (c.getAttribute('parent') && !/^uiparent$/i.test(c.getAttribute('parent'))) r.foreignParent = c.getAttribute('parent');
        this.roots.push(r);
      } catch (e) { console.error(e); }
    }
    this.instances = new Map();
    for (const r of this.roots) walk(r, x => { if (x.owned && !this.instances.has(x.el)) this.instances.set(x.el, x); });
    if (this.cb.onTree) this.cb.onTree();
    this.draw();
  }

  queueDraw() { if (this._q) return; this._q = requestAnimationFrame(() => { this._q = null; this.draw(); }); }

  geometry() {
    const W = this.host.clientWidth, H = this.host.clientHeight;
    const [sw, sh] = this.res;
    const fit = Math.min((W - 40) / sw, (H - 40) / sh);
    const s = this.zoom ? this.zoom : fit;
    const ppu = (sh / 768) * this.uiScale;
    const px = this.zoom ? this.panX : 0, py = this.zoom ? this.panY : 0;
    const ox = Math.round((W - sw * s) / 2 + px), oy = Math.round((H - sh * s) / 2 + py);
    return { W, H, s, k: ppu * s, ox, oy, sw, sh, uw: sw / ppu, uh: sh / ppu };
  }

  draw() {
    const g = this.geometry();
    const dpr = window.devicePixelRatio || 1;
    const c = this.canvas;
    if (c.width !== g.W * dpr || c.height !== g.H * dpr) { c.width = g.W * dpr; c.height = g.H * dpr; c.style.width = g.W + 'px'; c.style.height = g.H + 'px'; }
    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#252526'; ctx.fillRect(0, 0, g.W, g.H);
    ctx.save();
    ctx.translate(g.ox, g.oy);
    const grd = ctx.createLinearGradient(0, 0, 0, g.sh * g.s);
    grd.addColorStop(0, '#1b2129'); grd.addColorStop(1, '#0d1014');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, g.sw * g.s, g.sh * g.s);
    this.drawBackdrop(ctx, g.sw * g.s, g.sh * g.s);
    ctx.strokeStyle = '#3c3c3c'; ctx.strokeRect(-0.5, -0.5, g.sw * g.s + 1, g.sh * g.s + 1);
    ctx.beginPath(); ctx.rect(0, 0, g.sw * g.s, g.sh * g.s); ctx.clip();
    this.g = g;
    if (this.error) { ctx.restore(); ctx.fillStyle = '#f48771'; ctx.font = '14px Segoe UI'; ctx.fillText(this.error, 20, 30); return; }
    const st = { ...this.state, showHidden: this.showHidden && !this.interactive };
    const res = render(ctx, this.roots, this.data, { k: g.k, w: g.sw * g.s, h: g.sh * g.s, state: st });
    this.layout = res.layout; this.frames = res.frames;
    if (!this.interactive) this.drawOverlay(ctx, g);
    ctx.restore();
    ctx.fillStyle = '#858585'; ctx.font = '11px Segoe UI';
    ctx.fillText(`${g.sw}×${g.sh}  UI scale ${this.uiScale.toFixed(2)}  zoom ${Math.round(g.s * 100)}%`, 8, g.H - 8);
  }

  drawBackdrop(ctx, w, h) {
    const d = this.data, imgs = d && d.images;
    if (!d || !d.image) return;
    for (const id of BACKDROPS) {
      const e = imgs && imgs.get(id);
      if (e && e.failed) continue;
      const img = d.image(id);
      if (!img) return;
      const sc = Math.max(w / 16, h / 9), iw = 16 * sc, ih = 9 * sc;
      ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
      return;
    }
  }

  rectOf(el) { const inst = this.instances && this.instances.get(el); return inst && this.layout ? this.layout.rect(inst) : null; }

  drawOverlay(ctx, g) {
    const k = g.k;
    if (this.hoverEl && this.hoverEl !== this.selected) {
      const r = this.rectOf(this.hoverEl);
      if (r) { ctx.strokeStyle = 'rgba(0,150,255,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(r.l * k + 0.5, r.t * k + 0.5, (r.r - r.l) * k, (r.b - r.t) * k); }
    }
    for (const root of this.roots) if (root.isTemplatePreview) {
      const r = this.layout.rect(root);
      ctx.fillStyle = 'rgba(255,200,0,0.8)'; ctx.font = '11px Segoe UI'; ctx.fillText('template: ' + (root.attrs.name || ''), r.l * k, r.t * k - 4);
    }
    const sel = this.selected && this.rectOf(this.selected);
    if (sel) {
      ctx.setLineDash([4, 3]); ctx.strokeStyle = '#0e9cff'; ctx.lineWidth = 1.5;
      ctx.strokeRect(sel.l * k, sel.t * k, (sel.r - sel.l) * k, (sel.b - sel.t) * k);
      ctx.setLineDash([]);
      for (const h of this.handles(sel, k)) { ctx.fillStyle = '#fff'; ctx.fillRect(h.x - 4, h.y - 4, 8, 8); ctx.strokeStyle = '#0e9cff'; ctx.strokeRect(h.x - 4, h.y - 4, 8, 8); }
      const inst = this.instances.get(this.selected);
      const anchors = inst && inst.anchors;
      if (anchors) for (const a of anchors) {
        const rel = this.layout.rectOf(this.layout.findRel(inst, a));
        const [x, y] = pt(rel, a.relativePoint || a.point);
        ctx.fillStyle = '#ff8c00'; ctx.beginPath(); ctx.arc(x * k, y * k, 4, 0, 7); ctx.fill();
        const [px, py] = pt(sel, a.point);
        ctx.strokeStyle = 'rgba(255,140,0,0.7)'; ctx.beginPath(); ctx.moveTo(x * k, y * k); ctx.lineTo(px * k, py * k); ctx.stroke();
      }
      ctx.fillStyle = '#0e9cff'; ctx.font = '11px Segoe UI';
      ctx.fillText(`${r1(sel.r - sel.l)} × ${r1(sel.b - sel.t)}`, sel.l * k, sel.b * k + 14);
    }
  }

  handles(r, k) {
    const xs = { L: r.l * k, C: (r.l + r.r) / 2 * k, R: r.r * k }, ys = { T: r.t * k, M: (r.t + r.b) / 2 * k, B: r.b * k };
    const out = [];
    for (const [id, x, y] of [['TL', xs.L, ys.T], ['T', xs.C, ys.T], ['TR', xs.R, ys.T], ['L', xs.L, ys.M], ['R', xs.R, ys.M], ['BL', xs.L, ys.B], ['B', xs.C, ys.B], ['BR', xs.R, ys.B]]) out.push({ id, x, y });
    return out;
  }

  toUnits(e) {
    const b = this.canvas.getBoundingClientRect(), g = this.g;
    const px = e.clientX - b.left - g.ox, py = e.clientY - b.top - g.oy;
    return { px, py, x: px / g.k, y: py / g.k };
  }

  pick(x, y) {
    if (!this.frames) return null;
    for (let i = this.frames.length - 1; i >= 0; i--) {
      const f = this.frames[i];
      if (!f.owned) continue;
      if (!f._visible && !this.showHidden) continue;
      const regs = f.regions.filter(r => r.owned && !r.synthetic && r.el.ownerDocument === this.doc).reverse();
      for (const r of regs) { const rr = this.layout.rect(r); if (x >= rr.l && x <= rr.r && y >= rr.t && y <= rr.b && (rr.r - rr.l) * (rr.b - rr.t) < (this.layout.rect(f).r - this.layout.rect(f).l) * (this.layout.rect(f).b - this.layout.rect(f).t)) return r.el; }
      if (f.el.ownerDocument !== this.doc) continue;
      const rr = this.layout.rect(f);
      if (x >= rr.l && x <= rr.r && y >= rr.t && y <= rr.b) return f.el;
    }
    return null;
  }

  bindMouse() {
    const c = this.canvas;
    c.addEventListener('mousemove', e => {
      const u = this.toUnits(e);
      if (this.interactive) {
        const f = hitTest(this.layout, this.frames, u.x, u.y, f2 => ['button', 'checkbutton'].includes(f2.type) || f2.attrs.enableMouse === 'true');
        if (f !== this.state.hover) { this.state.hover = f; this.queueDraw(); }
        return;
      }
      if (this.drag) return this.onDrag(u);
      const sel = this.selected && this.rectOf(this.selected);
      let cursor = 'default';
      if (sel) { const h = this.handles(sel, this.g.k).find(h2 => Math.abs(h2.x - u.px) < 6 && Math.abs(h2.y - u.py) < 6); if (h) cursor = { TL: 'nwse-resize', BR: 'nwse-resize', TR: 'nesw-resize', BL: 'nesw-resize', T: 'ns-resize', B: 'ns-resize', L: 'ew-resize', R: 'ew-resize' }[h.id]; }
      const hov = this.pick(u.x, u.y);
      if (cursor === 'default' && hov) cursor = 'move';
      c.style.cursor = cursor;
      if (hov !== this.hoverEl) { this.hoverEl = hov; this.queueDraw(); }
    });
    c.addEventListener('mouseleave', () => { this.hoverEl = null; this.state.hover = null; this.state.pressed = null; this.queueDraw(); });
    c.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      const u = this.toUnits(e);
      if (this.interactive) { this.state.pressed = this.state.hover; this.queueDraw(); return; }
      const sel = this.selected && this.rectOf(this.selected);
      if (sel) {
        const h = this.handles(sel, this.g.k).find(h2 => Math.abs(h2.x - u.px) < 6 && Math.abs(h2.y - u.py) < 6);
        if (h) { this.drag = { mode: h.id, start: u, rect: { ...sel } }; return; }
      }
      const el = this.pick(u.x, u.y);
      this.select(el);
      if (el) this.drag = { mode: 'move', start: u, rect: { ...this.rectOf(el) } };
    });
    window.addEventListener('mouseup', () => {
      if (this.interactive) {
        const f = this.state.pressed;
        if (f && f === this.state.hover && f.type === 'checkbutton') { if (this.state.checked.has(f.el)) this.state.checked.delete(f.el); else this.state.checked.add(f.el); }
        this.state.pressed = null; this.queueDraw(); return;
      }
      if (this.drag && this.drag.changed) this.commit();
      this.drag = null;
    });
    c.addEventListener('mousedown', e => {
      if (e.button !== 1 || !this.zoom) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY, bx = this.panX, by = this.panY;
      const mv = m => { this.panX = bx + m.clientX - sx; this.panY = by + m.clientY - sy; this.queueDraw(); };
      const up = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
      window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
    });
    c.addEventListener('wheel', e => {
      e.preventDefault();
      const g = this.geometry();
      if (!e.ctrlKey) {
        if (!this.zoom) return;
        if (e.shiftKey) this.panX -= e.deltaY; else { this.panX -= e.deltaX; this.panY -= e.deltaY; }
        this.queueDraw(); return;
      }
      const b = c.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
      const ns = Math.min(4, Math.max(0.1, g.s * (e.deltaY < 0 ? 1.1 : 0.9)));
      const ux = (mx - g.ox) / g.s, uy = (my - g.oy) / g.s;
      this.zoom = ns;
      this.panX = mx - ux * ns - (g.W - g.sw * ns) / 2; this.panY = my - uy * ns - (g.H - g.sh * ns) / 2;
      this.draw(); if (this.cb.onView) this.cb.onView();
    }, { passive: false });
    window.addEventListener('keydown', e => {
      if (!this.selected || this.interactive || !this.host.offsetParent) return;
      if (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if (document.activeElement && document.activeElement.closest('.monaco-editor')) return;
      const d = e.shiftKey ? 10 : 1;
      const mv = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
      if (mv) { e.preventDefault(); const r = this.rectOf(this.selected); if (r) { this.setRect(this.selected, { l: r.l + mv[0], r: r.r + mv[0], t: r.t + mv[1], b: r.b + mv[1] }); this.commit(); } }
      if (e.key === 'Delete') { e.preventDefault(); this.remove(this.selected); }
    });
  }

  onDrag(u) {
    const d = this.drag, dx = u.x - d.start.x, dy = u.y - d.start.y;
    if (!d.changed && Math.abs(dx) + Math.abs(dy) < 0.5) return;
    d.changed = true;
    const r = { ...d.rect };
    if (d.mode === 'move') { r.l += dx; r.r += dx; r.t += dy; r.b += dy; }
    else {
      if (d.mode.includes('L')) r.l = Math.min(r.r - 1, d.rect.l + dx);
      if (d.mode.includes('R')) r.r = Math.max(r.l + 1, d.rect.r + dx);
      if (d.mode.startsWith('T')) r.t = Math.min(r.b - 1, d.rect.t + dy);
      if (d.mode.startsWith('B')) r.b = Math.max(r.t + 1, d.rect.b + dy);
    }
    for (const kk of ['l', 'r', 't', 'b']) r[kk] = Math.round(r[kk]);
    this.setRect(this.selected, r, d.mode === 'move');
    this.rebuild();
  }

  select(el) { this.selected = el; this.draw(); if (this.cb.onSelect) this.cb.onSelect(el); }

  ownAnchors(el) {
    const a = kid(el, 'Anchors');
    return a ? kids(a, 'Anchor') : [];
  }

  setRect(el, r, moveOnly) {
    const inst = this.instances.get(el);
    if (!inst) return;
    if (el.getAttribute('setAllPoints') === 'true') return;
    let anchors = this.ownAnchors(el);
    if (!anchors.length) {
      const instA = inst.anchors && inst.anchors.length ? inst.anchors : [{ point: 'CENTER', relativePoint: 'CENTER' }];
      const A = this.ensure(el, 'Anchors');
      for (const a of instA) {
        const n = this.doc.createElement('Anchor');
        n.setAttribute('point', a.point);
        if (a.relativeKey) n.setAttribute('relativeKey', a.relativeKey);
        if (a.relativeTo) n.setAttribute('relativeTo', a.relativeTo);
        if (a.relativePoint && a.relativePoint !== a.point) n.setAttribute('relativePoint', a.relativePoint);
        A.appendChild(n);
      }
      anchors = this.ownAnchors(el);
    }
    for (const a of anchors) {
      const point = (a.getAttribute('point') || 'TOPLEFT').toUpperCase();
      const relPoint = (a.getAttribute('relativePoint') || point).toUpperCase();
      const relTarget = this.layout.findRel(inst, { relativeTo: a.getAttribute('relativeTo'), relativeKey: a.getAttribute('relativeKey') });
      const rel = this.layout.rectOf(relTarget);
      const [rx, ry] = pt(rel, relPoint), [px, py] = pt(r, point);
      this.setOffset(a, r1(px - rx), r1(-(py - ry)));
    }
    const pts = anchors.map(a => (a.getAttribute('point') || 'TOPLEFT').toUpperCase());
    const hSpan = pts.some(p => p.includes('LEFT')) && pts.some(p => p.includes('RIGHT'));
    const vSpan = pts.some(p => p.startsWith('TOP')) && pts.some(p => p.startsWith('BOTTOM'));
    if (!moveOnly && (!hSpan || !vSpan)) {
      const w = r1(r.r - r.l), h = r1(r.b - r.t);
      const S = this.ensure(el, 'Size');
      const abs = kid(S, 'AbsDimension') || S;
      if (!hSpan) abs.setAttribute('x', w);
      if (!vSpan) abs.setAttribute('y', h);
    }
  }

  setOffset(a, x, y) {
    const off = kid(a, 'Offset');
    if (off) { const abs = kid(off, 'AbsDimension') || off; abs.setAttribute('x', x); abs.setAttribute('y', y); return; }
    if (x) a.setAttribute('x', x); else a.removeAttribute('x');
    if (y) a.setAttribute('y', y); else a.removeAttribute('y');
  }

  ensure(el, tag) {
    let c = kid(el, tag);
    if (c) return c;
    c = this.doc.createElement(tag);
    const order = ['Size', 'Anchors', 'TexCoords', 'Color', 'KeyValues', 'Layers', 'Frames', 'Scripts'];
    const idx = order.indexOf(tag);
    const after = Array.from(el.children).find(x => { const j = order.indexOf(x.tagName); return j < 0 ? idx <= 1 : j > idx; });
    if (after) el.insertBefore(c, after); else el.appendChild(c);
    return c;
  }

  commit() {
    const text = serializeXml(this.doc);
    this.rebuild();
    if (this.cb.onChange) this.cb.onChange(text);
    if (this.cb.onSelect) this.cb.onSelect(this.selected, true);
  }

  frameElFor(el) {
    while (el && !isFrameEl(el, this.data) && el.tagName !== 'Ui') el = el.parentElement;
    return el;
  }

  uniqueName(base) {
    const used = new Set(Array.from(this.doc.getElementsByTagName('*')).map(e => e.getAttribute('name') || e.getAttribute('parentKey')).filter(Boolean));
    let i = 1; while (used.has(base + i)) i++;
    return base + i;
  }

  add(spec) {
    if (!this.doc) return;
    const ui = this.doc.documentElement;
    let parent = this.selected ? this.frameElFor(this.selected) : null;
    if (parent && parent.getAttribute('virtual') === 'true' && parent.parentElement === ui && !this.selected) parent = null;
    const el = this.doc.createElement(spec.tag);
    if (spec.inherits) el.setAttribute('inherits', spec.inherits);
    for (const [k2, v] of Object.entries(spec.attrs || {})) el.setAttribute(k2, v);
    const isRegion = isRegionEl(el);
    const base = (spec.label || spec.tag).replace(/[^\w]/g, '');
    if (!parent || parent === ui) {
      if (isRegion) { this.cb.toast && this.cb.toast('Select a frame first: textures and text live inside a frame.'); return; }
      el.setAttribute('name', this.uniqueName((this.cb.addonName ? this.cb.addonName() : 'MyAddon') + base));
      el.setAttribute('parent', 'UIParent');
      ui.appendChild(el);
    } else {
      el.setAttribute('parentKey', this.uniqueName(base));
      if (isRegion) {
        const layers = this.ensure(parent, 'Layers');
        const level = spec.layer || 'ARTWORK';
        let L = kids(layers, 'Layer').find(x => (x.getAttribute('level') || 'ARTWORK').toUpperCase() === level);
        if (!L) { L = this.doc.createElement('Layer'); L.setAttribute('level', level); layers.appendChild(L); }
        L.appendChild(el);
      } else this.ensure(parent, 'Frames').appendChild(el);
    }
    if (spec.fill) el.setAttribute('setAllPoints', 'true');
    if (spec.size && !spec.fill && !(spec.noAnchor && el.getAttribute('setAllPoints') === 'true')) { const s = this.doc.createElement('Size'); s.setAttribute('x', spec.size[0]); s.setAttribute('y', spec.size[1]); el.appendChild(s); }
    if (!spec.fill && !spec.noAnchor) {
      const A = this.doc.createElement('Anchors');
      for (const an of (parent && parent !== ui && spec.anchors) || [{ point: 'CENTER' }]) {
        const a = this.doc.createElement('Anchor'); a.setAttribute('point', an.point);
        if (an.relativePoint) a.setAttribute('relativePoint', an.relativePoint);
        if (an.x) a.setAttribute('x', an.x); if (an.y) a.setAttribute('y', an.y);
        A.appendChild(a);
      }
      el.appendChild(A);
    }
    if (spec.color) { const c = this.doc.createElement('Color'); ['r', 'g', 'b', 'a'].forEach((n, i) => c.setAttribute(n, spec.color[i])); el.appendChild(c); }
    if (spec.inner) {
      const frag = new DOMParser().parseFromString('<x>' + spec.inner + '</x>', 'text/xml').documentElement;
      for (const c of Array.from(frag.children)) el.appendChild(this.doc.importNode(c, true));
    }
    this.selected = el;
    this.commit();
  }

  remove(el) {
    if (!el || el === this.doc.documentElement) return;
    const p = el.parentElement;
    p.removeChild(el);
    let q = p;
    while (q && q !== this.doc.documentElement && ['Layer', 'Layers', 'Frames', 'Anchors', 'Scripts'].includes(q.tagName) && !q.children.length) { const up = q.parentElement; up.removeChild(q); q = up; }
    this.selected = null;
    this.commit();
  }

  duplicate(el) {
    if (!el || el === this.doc.documentElement) return;
    const c = el.cloneNode(true);
    if (c.getAttribute('name')) c.setAttribute('name', this.uniqueName(c.getAttribute('name').replace(/\d+$/, '')));
    if (c.getAttribute('parentKey')) c.setAttribute('parentKey', this.uniqueName(c.getAttribute('parentKey').replace(/\d+$/, '')));
    el.parentElement.insertBefore(c, el.nextSibling);
    const a = kid(kid(c, 'Anchors') || c, 'Anchor');
    if (a) { const x = parseFloat(a.getAttribute('x') || 0) + 10, y = parseFloat(a.getAttribute('y') || 0) - 10; this.setOffset(a, x, y); }
    this.selected = c; this.commit();
  }

  moveToLayer(el, level) {
    const frame = this.frameElFor(el.parentElement);
    const layers = this.ensure(frame, 'Layers');
    let L = kids(layers, 'Layer').find(x => (x.getAttribute('level') || 'ARTWORK').toUpperCase() === level);
    if (!L) { L = this.doc.createElement('Layer'); L.setAttribute('level', level); layers.appendChild(L); }
    const old = el.parentElement;
    L.appendChild(el);
    if (!old.children.length) old.parentElement.removeChild(old);
    this.commit();
  }

  tree() {
    if (!this.doc) return [];
    const out = [];
    const visit = (el, depth) => {
      const t = el.tagName;
      if (isFrameEl(el, this.data) || isRegionEl(el) || ['NormalTexture', 'PushedTexture', 'HighlightTexture', 'DisabledTexture', 'CheckedTexture', 'ButtonText'].includes(t)) {
        out.push({ el, depth, label: el.getAttribute('name') || el.getAttribute('parentKey') || '', type: t, inherits: el.getAttribute('inherits') || '', virtual: el.getAttribute('virtual') === 'true', hidden: el.getAttribute('hidden') === 'true' });
        depth++;
      }
      for (const c of Array.from(el.children)) if (!['Scripts', 'Anchors', 'Size', 'KeyValues', 'Animations'].includes(c.tagName)) visit(c, depth);
    };
    for (const c of Array.from(this.doc.documentElement.children)) visit(c, 0);
    return out;
  }
}

export { POINTS, STRATA, LAYERS, FRAME_TAGS, kid, kids };

export function specElement(doc, spec) {
  const el = doc.createElement(spec.tag);
  if (spec.inherits) el.setAttribute('inherits', spec.inherits);
  for (const [k2, v] of Object.entries(spec.attrs || {})) el.setAttribute(k2, v);
  if (spec.size) { const s = doc.createElement('Size'); s.setAttribute('x', spec.size[0]); s.setAttribute('y', spec.size[1]); el.appendChild(s); }
  if (spec.color) { const c = doc.createElement('Color'); ['r', 'g', 'b', 'a'].forEach((n, i) => c.setAttribute(n, spec.color[i])); el.appendChild(c); }
  if (spec.inner) {
    const frag = new DOMParser().parseFromString('<x>' + spec.inner + '</x>', 'text/xml').documentElement;
    for (const c of Array.from(frag.children)) el.appendChild(doc.importNode(c, true));
  }
  return el;
}

export function renderThumb(canvas, spec, data, cw, ch) {
  const doc = new DOMParser().parseFromString('<Ui/>', 'text/xml');
  const ui = doc.documentElement;
  let root = specElement(doc, spec);
  for (const [k2, v] of Object.entries(spec.thumbAttrs || {})) { if (v == null) root.removeAttribute(k2); else root.setAttribute(k2, v); }
  if (isRegionEl(root)) {
    let w = 150, hh = 30;
    const at = root.getAttribute('atlas') && data.atlas[lc(root.getAttribute('atlas'))];
    if (spec.size) { w = spec.size[0]; hh = spec.size[1]; } else if (at) { w = at.w; hh = at.h; }
    const sz = kid(root, 'Size'); if (sz) root.removeChild(sz);
    root.removeAttribute('useAtlasSize');
    const f = doc.createElement('Frame');
    const s = doc.createElement('Size'); s.setAttribute('x', w); s.setAttribute('y', hh); f.appendChild(s);
    const L = doc.createElement('Layers'), l = doc.createElement('Layer'); l.setAttribute('level', spec.layer || 'ARTWORK');
    root.setAttribute('setAllPoints', 'true');
    l.appendChild(root); L.appendChild(l); f.appendChild(L); root = f;
  }
  root.setAttribute('name', 'VSThumb');
  const A = doc.createElement('Anchors'), a = doc.createElement('Anchor'); a.setAttribute('point', 'CENTER'); A.appendChild(a); root.appendChild(A);
  ui.appendChild(root);
  let r;
  try { r = buildRegion(root, null, data, { owned: true }); } catch (e) { return false; }
  const SW = 1200, SH = 900;
  const scratch = document.createElement('canvas'); scratch.width = scratch.height = 1;
  const pass = render(scratch.getContext('2d'), [r], data, { k: 1, w: SW, h: SH, state: { checked: new Set() } });
  const rect = pass.layout.rect(r);
  const rw = Math.max(1, rect.r - rect.l), rh = Math.max(1, rect.b - rect.t);
  const dpr = window.devicePixelRatio || 1;
  canvas.width = cw * dpr; canvas.height = ch * dpr; canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  const k = Math.min((cw - 8) / rw, (ch - 8) / rh, 2);
  ctx.save();
  ctx.translate(cw / 2 - ((rect.l + rect.r) / 2) * k, ch / 2 - ((rect.t + rect.b) / 2) * k);
  render(ctx, [r], data, { k, w: SW * k, h: SH * k, state: { checked: new Set() } });
  ctx.restore();
  return true;
}
