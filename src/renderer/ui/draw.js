import { flatten, sortedRegions, Layout } from './engine.js';

const lc = s => String(s || '').toLowerCase();
const tintCache = new Map();

function normPath(p) { return String(p).replace(/\//g, '\\'); }

function sourceFor(reg, data) {
  if (reg.atlas) {
    const a = reg.atlasInfo || data.atlas[lc(reg.atlas)];
    if (!a) return null;
    const img = data.image(String(a.file));
    if (!img) return { pending: true };
    const kx = img.width / (a.tw || img.width), ky = img.height / (a.th || img.height);
    return { img, x: a.l * kx, y: a.t * ky, w: (a.r - a.l) * kx, h: (a.b - a.t) * ky, nw: a.w, nh: a.h };
  }
  if (reg.file) {
    const f = String(reg.file);
    if (/^\d+$/.test(f)) { const img = data.image(f); return img ? { img, x: 0, y: 0, w: img.width, h: img.height, nw: img.width, nh: img.height } : { pending: true }; }
    let key = normPath(f);
    const m = /^interface\\addons\\([^\\]+)\\(.*)$/i.exec(key);
    if (m && data.localDir && data.addonName && m[1].toLowerCase() === data.addonName.toLowerCase()) key = 'local:' + data.localDir + '\\' + m[2];
    const img = data.image(key);
    return img ? { img, x: 0, y: 0, w: img.width, h: img.height, nw: img.width, nh: img.height } : { pending: true };
  }
  return null;
}

const imgIds = new WeakMap(); let imgSeq = 0;
function tinted(src, color, desat) {
  const c = color || [1, 1, 1, 1];
  const needTint = c[0] !== 1 || c[1] !== 1 || c[2] !== 1 || desat;
  let iid = imgIds.get(src.img); if (!iid) { iid = ++imgSeq; imgIds.set(src.img, iid); }
  const key = iid + '|' + src.x + ',' + src.y + ',' + src.w + ',' + src.h + '|' + c.slice(0, 3).join(',') + '|' + (desat ? 1 : 0);
  let cv = tintCache.get(key);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(src.w)); cv.height = Math.max(1, Math.round(src.h));
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = !(Math.abs(cv.width - src.w) < 0.01 && Math.abs(cv.height - src.h) < 0.01);
    if (desat) g.filter = 'grayscale(1)';
    g.drawImage(src.img, src.x, src.y, src.w, src.h, 0, 0, cv.width, cv.height);
    g.filter = 'none';
    if (needTint) {
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = `rgb(${c[0] * 255},${c[1] * 255},${c[2] * 255})`;
    g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'destination-in';
    if (desat) g.filter = 'grayscale(1)';
    g.drawImage(src.img, src.x, src.y, src.w, src.h, 0, 0, cv.width, cv.height);
    }
    if (tintCache.size > 2000) tintCache.clear();
    tintCache.set(key, cv);
  }
  return { canvas: cv, x: 0, y: 0, w: cv.width, h: cv.height };
}

function drawTexture(ctx, reg, rect, data, k, alpha) {
  const dw = rect.r - rect.l, dh = rect.b - rect.t;
  if (dw <= 0 || dh <= 0) return;
  const src = sourceFor(reg, data);
  ctx.save();
  ctx.globalAlpha = alpha * (reg.color ? reg.color[3] : 1);
  ctx.globalCompositeOperation = reg.alphaMode === 'ADD' ? 'lighter' : reg.alphaMode === 'MOD' ? 'multiply' : 'source-over';
  const m = ctx.getTransform(), sx = Math.abs(m.a) || 1, sy = Math.abs(m.d) || 1;
  const snapX = v => (Math.round(m.e + v * sx) - m.e) / sx, snapY = v => (Math.round(m.f + v * sy) - m.f) / sy;
  const x0 = snapX(rect.l * k), y0 = snapY(rect.t * k), x1 = snapX(rect.r * k), y1 = snapY(rect.b * k);
  const W = x1 - x0, H = y1 - y0;
  if (W <= 0 || H <= 0) { ctx.restore(); return; }
  if (!src) {
    if (reg.color && (reg.colorTex || reg.solid || reg._bar)) {
      const c = reg.color;
      ctx.fillStyle = `rgb(${c[0] * 255},${c[1] * 255},${c[2] * 255})`;
      ctx.fillRect(x0, y0, W, H);
    } else if (reg.gradient && reg.gradient.min && reg.gradient.max) {
      const g = reg.gradient;
      const gr = g.orientation === 'VERTICAL' ? ctx.createLinearGradient(0, y1, 0, y0) : ctx.createLinearGradient(x0, 0, x1, 0);
      const s = c => `rgba(${c[0] * 255},${c[1] * 255},${c[2] * 255},${c[3]})`;
      gr.addColorStop(0, s(g.min)); gr.addColorStop(1, s(g.max));
      ctx.fillStyle = gr; ctx.fillRect(x0, y0, W, H);
    }
    ctx.restore();
    return;
  }
  if (src.pending) { ctx.restore(); return; }
  if (reg.tc8) {
    const q = reg.tc8;
    const t8 = tinted({ img: src.img, x: src.x, y: src.y, w: src.w, h: src.h }, reg.color, reg.desaturated);
    const pat = ctx.createPattern(t8.canvas, 'repeat');
    const u = v => v * t8.w, v_ = v => v * t8.h;
    const ax = u(q[0]), ay = v_(q[1]), bx = u(q[4]), by = v_(q[5]), cx = u(q[2]), cy = v_(q[3]);
    const m1 = new DOMMatrix([bx - ax, by - ay, cx - ax, cy - ay, ax, ay]);
    const inv = m1.inverse();
    const m2 = new DOMMatrix([W, 0, 0, H, x0, y0]).multiply(inv);
    pat.setTransform(m2);
    ctx.fillStyle = pat; ctx.fillRect(x0, y0, W, H);
    ctx.restore();
    return;
  }
  let [cl, cr, ct, cb] = reg.texCoords || [0, 1, 0, 1];
  const flipX = cl > cr, flipY = ct > cb;
  if (flipX) [cl, cr] = [cr, cl];
  if (flipY) [ct, cb] = [cb, ct];
  const piece = { img: src.img, x: src.x + src.w * cl, y: src.y + src.h * ct, w: src.w * (cr - cl), h: src.h * (cb - ct) };
  if (piece.w <= 0 || piece.h <= 0) { ctx.restore(); return; }
  const t = tinted(piece, reg.color, reg.desaturated);
  const unitW = (src.nw || src.w) * (cr - cl), unitH = (src.nh || src.h) * (cb - ct);
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(x0 + (flipX ? W : 0), y0 + (flipY ? H : 0));
  ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  const tw = reg.horizTile ? unitW * k : W, th = reg.vertTile ? unitH * k : H;
  if (tw > 0 && th > 0) for (let y = 0; y < H - 0.01; y += th) for (let x = 0; x < W - 0.01; x += tw) {
    const dx = snapX(x) , dy = snapY(y), ex = snapX(x + tw), ey = snapY(y + th);
    ctx.drawImage(t.canvas, t.x, t.y, t.w, t.h, dx, dy, Math.max(1 / sx, ex - dx), Math.max(1 / sy, ey - dy));
  }
  ctx.restore();
}

export function fontCss(f, data, k) {
  const fam = data.fontFamily(f.file || 'Fonts\\FRIZQT__.TTF');
  return `${Math.max(1, (f.height || 12) * k)}px ${fam ? '"' + fam + '"' : 'serif'}`;
}

export function wrapLines(ctx, text, maxW) {
  const out = [];
  for (const para of String(text).split(/\n|\|n/)) {
    if (!maxW) { out.push(para); continue; }
    let line = '';
    for (const word of para.split(/(\s+)/)) {
      const test = line + word;
      if (line && ctx.measureText(test).width > maxW) { out.push(line.trimEnd()); line = word.trimStart(); }
      else line = test;
    }
    out.push(line);
  }
  return out;
}

export function parseColored(s) {
  const parts = [];
  let color = null, i = 0, buf = '';
  const str = String(s);
  while (i < str.length) {
    if (str[i] === '|' && /c[0-9a-fA-F]{8}/.test(str.substr(i + 1, 9))) { if (buf) parts.push({ t: buf, color }); buf = ''; color = str.substr(i + 4, 6); i += 10; continue; }
    if (str[i] === '|' && str[i + 1] === 'r') { if (buf) parts.push({ t: buf, color }); buf = ''; color = null; i += 2; continue; }
    buf += str[i]; i++;
  }
  if (buf) parts.push({ t: buf, color });
  return parts;
}

export function makeMeasure(ctx, data) {
  return (reg, w) => {
    const f = reg.font || {};
    ctx.save();
    ctx.font = fontCss(f, data, 1);
    const text = (reg.text || '').replace(/\|c[0-9a-fA-F]{8}|\|r/g, '');
    const lines = wrapLines(ctx, text, w && reg.wordwrap ? w : 0);
    const mw = Math.max(0, ...lines.map(l => ctx.measureText(l).width));
    ctx.restore();
    const lh = (f.height || 12);
    const n = reg.maxLines ? Math.min(reg.maxLines, lines.length) : lines.length;
    return { w: Math.ceil(mw) + 1, h: text ? Math.ceil(lh * n + (n - 1) * 2) : 0 };
  };
}

function drawText(ctx, reg, rect, data, k, alpha) {
  const text = reg.text;
  if (!text) return;
  const f = reg.font || {};
  const w = rect.r - rect.l, h = rect.b - rect.t;
  ctx.save();
  ctx.font = fontCss(f, data, k);
  ctx.textBaseline = 'alphabetic';
  const plain = text.replace(/\|c[0-9a-fA-F]{8}|\|r/g, '');
  let lines = wrapLines(ctx, plain, reg.wordwrap ? w * k + 1 : 0);
  if (reg.maxLines && lines.length > reg.maxLines) lines = lines.slice(0, reg.maxLines);
  const lh = (f.height || 12) * k, gap = 2 * k;
  const total = lines.length * lh + (lines.length - 1) * gap;
  let y = rect.t * k;
  if (reg.justifyV === 'MIDDLE') y += (h * k - total) / 2; else if (reg.justifyV === 'BOTTOM') y += h * k - total;
  const base = f.color || [1, 0.82, 0, 1];
  const colored = /\|c/.test(text) && lines.length === 1 ? parseColored(text) : null;
  ctx.beginPath(); ctx.rect(rect.l * k - 2, rect.t * k - 2, w * k + 4, h * k + 4);
  ctx.globalAlpha = alpha * (base[3] != null ? base[3] : 1);
  for (const line of lines) {
    const lw = ctx.measureText(line).width;
    let x = rect.l * k;
    if (reg.justifyH === 'CENTER') x += (w * k - lw) / 2; else if (reg.justifyH === 'RIGHT') x += w * k - lw;
    const by = y + lh * 0.82;
    const segs = colored || [{ t: line, color: null }];
    const paint = (dx, dy, fill, stroke) => {
      let cx = x;
      for (const s of segs) {
        if (stroke) { ctx.strokeText(s.t, cx + dx, by + dy); }
        else { ctx.fillStyle = fill || (s.color ? '#' + s.color : `rgb(${base[0] * 255},${base[1] * 255},${base[2] * 255})`); ctx.fillText(s.t, cx + dx, by + dy); }
        cx += ctx.measureText(s.t).width;
      }
    };
    if (f.shadow) { const c = f.shadow.color || [0, 0, 0, 1]; paint(f.shadow.x * k, -f.shadow.y * k, `rgba(${c[0] * 255},${c[1] * 255},${c[2] * 255},${c[3]})`); }
    if (f.outline && f.outline !== 'NONE') { ctx.strokeStyle = 'black'; ctx.lineWidth = (f.outline === 'THICK' ? 3 : 1.6) * Math.max(1, k * 0.7); ctx.lineJoin = 'round'; paint(0, 0, null, true); }
    paint(0, 0, null);
    y += lh + gap;
  }
  ctx.restore();
}

export function regionVisible(reg, f, state) {
  if (reg.hidden && !state.showHidden) return false;
  const s = reg.special;
  if (!s) return true;
  const hover = state.hover === f, pressed = state.pressed === f, checked = state.checked && state.checked.has(f);
  const disabled = f.attrs.enabled === 'false' || f.attrs.disabled === 'true';
  if (s === 'NormalTexture') return !(pressed && f.PushedTexture) && !(disabled && f.DisabledTexture);
  if (s === 'PushedTexture') return pressed && !disabled;
  if (s === 'DisabledTexture') return disabled;
  if (s === 'HighlightTexture') return (hover || f.lockHi) && !disabled;
  if (s === 'CheckedTexture') return checked && !disabled;
  if (s === 'DisabledCheckedTexture') return checked && disabled;
  return true;
}

const MODEL_TYPES = new Set(['playermodel', 'dressupmodel', 'cinematicmodel', 'tabardmodel', 'model', 'modelscene']);
export function render(ctx, roots, data, opts) {
  const k = opts.k;
  const measure = makeMeasure(ctx, data);
  const lay = new Layout(roots, { w: opts.w / k, h: opts.h / k }, data, measure);
  const frames = flatten(roots);
  const state = opts.state || {};
  for (const f of frames) {
    if (!(opts.vis ? opts.vis(f) : f._visible) && !(state.showHidden && f.owned)) continue;
    if (opts.only && !opts.only(f)) continue;
    const fr = lay.rect(f);
    if (opts.run && f.parent && fr.unanchored) continue;
    ctx.save();
    let c = f._clip;
    while (c) { const cr = lay.rect(c); ctx.beginPath(); ctx.rect(cr.l * k, cr.t * k, (cr.r - cr.l) * k, (cr.b - cr.t) * k); ctx.clip(); c = c._clip; }
    if (f.type === 'statusbar' && f.BarTexture && !f.BarTexture.color && f.barColor) { f.BarTexture.color = f.barColor; f.BarTexture._bar = true; }
    for (const reg of sortedRegions(f)) {
      if (!regionVisible(reg, f, state)) continue;
      const rr = lay.rect(reg);
      if (opts.run && rr.unanchored) continue;
      let r = rr;
      if (reg.special === 'ButtonText' && state.pressed === f) r = { l: rr.l + 1.5, r: rr.r + 1.5, t: rr.t + 1.5, b: rr.b + 1.5 };
      if (reg.kind === 'fontstring') drawText(ctx, reg, r, data, k, f._alpha * reg.alpha);
      else drawTexture(ctx, reg, r, data, k, f._alpha * reg.alpha);
    }
    if (f.type === 'editbox' && opts.run && state.focus === f && Math.floor(performance.now() / 500) % 2 === 0) {
      ctx.save(); ctx.font = fontCss(data.fontInfo(f.editFontObj) || { height: 12 }, data, k);
      const tw = ctx.measureText(String(f.attrs.text || '')).width;
      ctx.fillStyle = '#fff'; ctx.fillRect(fr.l * k + editInsets(f)[0] * k + tw, (fr.t + (fr.b - fr.t) / 2 - 6) * k, Math.max(1, k), 12 * k); ctx.restore();
    }
    if (f.type === 'editbox' && f.attrs.text) {
      const pseudo = { text: f.attrs.text, font: data.fontInfo(f.editFontObj) || { height: 12, color: [1, 1, 1, 1] }, justifyH: 'LEFT', justifyV: 'MIDDLE', wordwrap: false };
      const ti = editInsets(f); drawText(ctx, pseudo, { l: fr.l + ti[0], r: fr.r - ti[1], t: fr.t + ti[2], b: fr.b - ti[3] }, data, k, f._alpha);
    }
    if (f.owned && MODEL_TYPES.has(f.type) && f.el) {
      const kv = Array.from(f.el.getElementsByTagName('KeyValue')).find(x => x.getAttribute('key') === 'creatureID');
      const id = kv ? +kv.getAttribute('value') : 0;
      const nm = id && data.npcName ? data.npcName(id) : '';
      const x = fr.l * k, y = fr.t * k, w = (fr.r - fr.l) * k, hh = (fr.b - fr.t) * k;
      ctx.globalAlpha = f._alpha;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y, w, hh);
      ctx.setLineDash([4, 3]); ctx.strokeStyle = 'rgba(255,209,0,0.6)'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, hh - 1); ctx.setLineDash([]);
      ctx.fillStyle = '#ffd100'; ctx.font = Math.max(9, 12 * k) + 'px "Segoe UI"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(nm || (id ? 'NPC ' + id : 'No NPC set'), x + w / 2, y + hh / 2, w - 6);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  return { layout: lay, frames };
}

export function hitTest(lay, frames, x, y, filter, vis) {
  for (let i = frames.length - 1; i >= 0; i--) {
    const f = frames[i];
    if (!(vis ? vis(f) : f._visible)) continue;
    if (filter && !filter(f)) continue;
    const r = lay.rect(f);
    if (x >= r.l && x <= r.r && y >= r.t && y <= r.b) return f;
  }
  return null;
}

function editInsets(f) {
  if (f.textInsets) return f.textInsets;
  if (f._xmlInsets === undefined) {
    let v = null;
    let el = f.el;
    const find = e => e && Array.from(e.children || []).find(x => x.tagName === 'TextInsets');
    let ti = find(el);
    if (!ti && f.inherits) for (const t of f.inherits) { ti = find(t); if (ti) break; }
    if (ti) { const g = (n) => { const a = ti.getAttribute(n); if (a != null) return +a; const ab = ti.querySelector('AbsInset'); return ab && ab.getAttribute(n) != null ? +ab.getAttribute(n) : 0; }; v = [g('left'), g('right'), g('top'), g('bottom')]; }
    f._xmlInsets = v;
  }
  return f._xmlInsets || [4, 4, 0, 0];
}
