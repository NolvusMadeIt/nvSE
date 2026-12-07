import { Designer } from '../designer.js';
import { render, hitTest } from '../ui/draw.js';
import { Runtime, blizzPicks, blizzLazyPaths } from './boot.js';

const KEYMAP = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Enter: 'ENTER', Escape: 'ESCAPE', Tab: 'TAB', Backspace: 'BACKSPACE', Delete: 'DELETE', ' ': 'SPACE', Home: 'HOME', End: 'END', PageUp: 'PAGEUP', PageDown: 'PAGEDOWN' };
const keyName = e => KEYMAP[e.key] || (/^F\d+$/.test(e.key) ? e.key : (e.key.length === 1 ? e.key.toUpperCase() : e.key.toUpperCase()));
const BTN = ['LeftButton', 'MiddleButton', 'RightButton', 'Button4', 'Button5'];

export class RunView {
  constructor(host, opts) {
    this.o = opts;
    this.design = !!opts.design;
    this.host = host;
    host.classList.add('run-view');
    host.innerHTML = '';
    this.bar = document.createElement('div');
    this.bar.className = 'run-bar';
    this.bar.innerHTML = `
      <button class="run-btn" data-a="restart" title="Reload the addon (like /reload, SavedVariables kept)">⟳ Reload</button>
      <button class="run-btn" data-a="stop" title="Stop running">■ Stop</button>
      <span class="run-sep"></span>
      <label>Screen <select class="run-res"></select></label>
      <label>UI scale <input class="run-scale" type="range" min="0.64" max="1.15" step="0.01" value="1"></label>
      <span class="run-sep"></span>
      <input class="run-ev" list="run-evlist" placeholder="Event name" spellcheck="false">
      <datalist id="run-evlist"></datalist>
      <input class="run-evargs" placeholder="args, comma separated" spellcheck="false">
      <button class="run-btn" data-a="fire" title="Fire this event at the addon">Fire</button>
      <span class="run-sep"></span>
      <input class="run-slash" placeholder="/command or /run code" spellcheck="false">
      <span class="run-status"></span>`;
    if (this.design) {
      this.bar.innerHTML = `
      <button class="run-btn" data-a="live" title="Run the addon here: click, drag and type into its windows">▶ Run</button>
      <button class="run-btn" data-a="restart" title="Load the addon again from its files">⟳ Reload</button>
      <span class="run-sep"></span>
      <label>Screen <select class="run-res"></select></label>
      <label>UI scale <input class="run-scale" type="range" min="0.64" max="1.15" step="0.01" value="1"></label>
      <span class="run-sep"></span>
      <span class="run-status"></span>`;
      this.bar.classList.add('design');
    }
    host.appendChild(this.bar);
    this.stage = document.createElement('div');
    this.stage.className = 'run-stage';
    host.appendChild(this.stage);
    this.res = opts.res || [1920, 1080]; this.uiScale = 1; this.zoom = 0; this.panX = 0; this.panY = 0;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'design-canvas';
    this.canvas.tabIndex = 0;
    this.stage.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.data = opts.data;
    new ResizeObserver(() => this.dirty = true).observe(this.stage);
    const sel = this.bar.querySelector('.run-res');
    for (const [w, h] of opts.resolutions || [[1920, 1080]]) { const op = document.createElement('option'); op.value = w + 'x' + h; op.textContent = w + '×' + h; sel.appendChild(op); }
    sel.value = this.res.join('x');
    sel.onchange = () => { this.res = sel.value.split('x').map(Number); if (this.rt) this.rt.changed(); };
    const sc = this.bar.querySelector('.run-scale');
    sc.oninput = () => { this.uiScale = +sc.value; if (this.rt) this.rt.changed(); };
    const dl = this.bar.querySelector('#run-evlist');
    if (dl) for (const ev of Object.keys(opts.api.events || {}).sort()) { const op = document.createElement('option'); op.value = ev; dl.appendChild(op); }
    this.bar.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return; this.action(a.dataset.a); });
    const slash = this.bar.querySelector('.run-slash');
    if (slash) slash.addEventListener('keydown', e => { if (e.key === 'Enter' && slash.value.trim()) { this.slash(slash.value.trim()); slash.value = ''; } });
    if (this.design) { this.bindDesign(); this.bindInput(); } else this.bindInput();
    this.loop = this.loop.bind(this);
  }

  get stageHost() { return this.stage; }
  geometry() { const save = this.host; this.host = this.stage; const g = Designer.prototype.geometry.call(this); this.host = save; return g; }
  toUnits(e) { return Designer.prototype.toUnits.call(this, e); }
  status(t) { this.bar.querySelector('.run-status').textContent = t || ''; }

  async start() {
    this.stopLoop();
    const o = this.o;
    const rt = new Runtime({
      data: o.data, api: o.api, dir: o.dir, name: o.name, player: o.player, spells: o.spells, projectId: o.projectId, game: o.game,
      uiScale: () => this.uiScale,
      screen: () => { const g = this.geometry(); return [g.uw, g.uh]; },
      onPrint: s => o.onPrint(s), onWarn: s => o.onWarn(s), onError: p => o.onError(p),
      onReload: () => this.action('restart')
    });
    rt.data.onAsset = () => { this.dirty = true; };
    this.rt = rt;
    this.status('Loading…');
    try {
      const blizz = [];
      for (const p of blizzPicks(o.uiFiles || [])) { const t = await o.readGame(p).catch(() => null); blizz.push({ name: p.split('/').pop(), path: p, text: t }); }
      if (!RunView.lazyCache) { const lz = []; for (const p of blizzLazyPaths(o.uiFiles || [])) { let t = await o.readGame(p).catch(() => null); if (t && /\.xml$/.test(p)) t = (t.match(/<(?:Script|Include)\s+file\s*=\s*"[^"]+"/gi) || []).join('\n'); if (t) lz.push({ path: p, text: t }); } RunView.lazyCache = lz; }
      await rt.start({ tocText: o.tocText, read: o.read, readDep: o.readDep, blizz, blizzLazy: RunView.lazyCache, saved: o.loadSaved() });
      this.status(this.design ? '' : 'Running ' + o.name);
    } catch (e) { console.error(e); o.onError({ file: null, line: 0, msg: 'Run mode could not start: ' + e.message, tb: '' }); this.status('Stopped'); return; }
    if (this.design) { this.liveMode = false; this.selected = null; this.dHover = null; this.dHide = new Set(); this.setLive(false); this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); if (o.onLoaded) o.onLoaded(this); return; }
    for (const r of rt.regs.values()) if (r.autoFocus && r.type === 'editbox' && rt.visible(r)) { rt.setFocus(r); break; }
    this.last = performance.now();
    this.running = true;
    this.raf = requestAnimationFrame(this.loop);
    this.canvas.focus();
  }

  stopLoop() { this.running = false; if (this.raf) cancelAnimationFrame(this.raf); this.raf = null; }

  saveSV() { if (!this.rt || this.design) return; try { const t = this.rt.savedText(); this.o.saveSaved(t); } catch (e) { console.error(e); } }

  action(a) {
    if (a === 'live') { this.setLive(!this.liveMode); return; }
    if (a === 'stop') { this.saveSV(); this.stopLoop(); this.status('Stopped'); this.o.onPrint('Run stopped. SavedVariables were saved.'); this.rt = null; this.draw(); }
    else if (a === 'restart') { this.saveSV(); this.o.onPrint('Reloading ' + this.o.name + '…'); this.start(); }
    else if (a === 'fire') {
      if (!this.rt) return;
      const ev = this.bar.querySelector('.run-ev').value.trim().toUpperCase();
      if (!ev) return;
      const raw = this.bar.querySelector('.run-evargs').value.trim();
      const args = raw ? raw.split(',').map(s => s.trim()).map(s => s === 'true' ? true : s === 'false' ? false : s === 'nil' ? null : (s !== '' && isFinite(+s) ? +s : s.replace(/^["']|["']$/g, ''))) : [];
      const n = this.rt.fire(ev, ...args);
      this.o.onPrint('Fired ' + ev + (args.length ? ' (' + args.join(', ') + ')' : '') + ' to ' + n + ' frame' + (n === 1 ? '' : 's') + '.');
    }
  }

  slash(line) {
    if (!this.rt) return;
    this.o.onPrint('> ' + line);
    const ok = this.rt.callLua('WD_slash', line)[0];
    if (!ok) this.o.onPrint('Unknown command. Registered: ' + (this.rt.callLua('WD_slashes')[0] || 'none').split('\n').join(' '));
  }

  loop(t) {
    if (!this.running) return;
    const dt = Math.min(0.25, (t - this.last) / 1000);
    this.last = t;
    if (!this.design || this.liveMode) { try { this.rt.tick(dt); } catch (e) { console.error(e); } }
    this.draw();
    this.raf = requestAnimationFrame(this.loop);
  }

  draw() {
    const g = this.geometry();
    this.g = g;
    const dpr = window.devicePixelRatio || 1;
    const c = this.canvas;
    if (c.width !== g.W * dpr || c.height !== g.H * dpr) { c.width = g.W * dpr; c.height = g.H * dpr; c.style.width = g.W + 'px'; c.style.height = g.H + 'px'; }
    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#1e1e1e'; ctx.fillRect(0, 0, g.W, g.H);
    ctx.save();
    ctx.translate(g.ox, g.oy);
    const grd = ctx.createLinearGradient(0, 0, 0, g.sh * g.s);
    grd.addColorStop(0, '#1b2129'); grd.addColorStop(1, '#0d1014');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, g.sw * g.s, g.sh * g.s);
    ctx.beginPath(); ctx.rect(0, 0, g.sw * g.s, g.sh * g.s); ctx.clip();
    const rt = this.rt;
    if (rt) {
      rt.layout();
      const res = render(ctx, rt.roots, rt.data, { k: g.k, w: g.sw * g.s, h: g.sh * g.s, run: true, only: this.design ? f => this.isOwn(f) : null, vis: this.design && !this.liveMode ? f => this.designVis(f) : null, state: { hover: rt.hover, pressed: rt.pressed, checked: rt.checked, focus: rt.focus } });
      this.layout = res.layout; this.frames = res.frames;
      if (this.design && !this.liveMode) this.drawDesignOverlay(ctx, g);
    } else { this.layout = null; this.frames = null; }
    ctx.restore();
  }

  drawDesignOverlay(ctx, g) {
    const k = g.k;
    const box = (f, color, w, dash) => {
      if (!f || !this.frames.includes(f)) return;
      const r = this.layout.rect(f);
      ctx.save(); ctx.setLineDash(dash || []); ctx.strokeStyle = color; ctx.lineWidth = w;
      ctx.strokeRect(r.l * k + 0.5, r.t * k + 0.5, (r.r - r.l) * k, (r.b - r.t) * k); ctx.restore();
    };
    if (this.dHover !== this.selected) box(this.dHover, 'rgba(0,150,255,0.75)', 1, [4, 3]);
    box(this.selected, '#0e7ad3', 2);
  }

  // a frame belongs to the addon when it, or a frame it sits inside, was made by the addon's own files
  isOwn(f) {
    if (f._dOwn !== undefined) return f._dOwn;
    let own = false;
    for (let x = f; x; x = x.parent) { if (x.src) { own = !!x.src.own; break; } }
    f._dOwn = own;
    return own;
  }

  designHit(u) {
    if (!this.layout || !this.frames || !this.rt) return null;
    return hitTest(this.layout, this.frames, u.x, u.y, f => f !== this.rt.uiParent && this.isOwn(f) && !(f.parent && this.layout.rect(f).unanchored), f => this.designVis(f));
  }

  // design view visibility: what the code shows at load, plus frames you showed or hid from the menu
  designVis(f) {
    const hd = this.dHide || (this.dHide = new Set());
    for (let x = f; x; x = x.parent) if (hd.has(x)) return false;
    return true;
  }
  toggleDesignShown(f) {
    if (this.designVis(f)) this.dHide.add(f);
    else for (let x = f; x; x = x.parent) this.dHide.delete(x);
  }
  select(f) {
    this.selected = f || null;
    this.status(this.describe(this.selected));
    if (this.o.onSelect) this.o.onSelect(this.selected);
  }
  hoverFrame(f) { this.dHover = f || null; }

  describe(f) {
    if (!f) return '';
    const TYPE = { frame: 'Frame', button: 'Button', checkbutton: 'CheckButton', editbox: 'EditBox', slider: 'Slider', statusbar: 'StatusBar', scrollframe: 'ScrollFrame' };
    let src = null; for (let x = f; x && !src; x = x.parent) src = x.src;
    const nm = f.name || (f.parentKey && f.parent ? (f.parent.name || '(parent)') + '.' + f.parentKey : '(unnamed)');
    return nm + '  ·  ' + (TYPE[f.type] || f.type || 'Frame') + (src ? '  ·  ' + src.file + (src.line ? ':' + src.line : '') : '');
  }

  // in Design view the input handlers only act while Run is on; the design handlers only while it is off
  gate(t, ev, fn) { t.addEventListener(ev, e => { if (this.design && !this.liveMode) return; return fn(e); }); }
  setLive(on) {
    if (!this.design || !this.rt) return;
    this.liveMode = !!on;
    const b = this.bar.querySelector('[data-a="live"]');
    if (b) { b.classList.toggle('on', this.liveMode); b.textContent = this.liveMode ? '■ Stop' : '▶ Run'; b.title = this.liveMode ? 'Freeze the addon where it is and go back to picking frames' : 'Run the addon here: click, drag and type into its windows'; }
    this.dHover = null;
    if (this.liveMode) { this.last = performance.now(); this.status('Running ' + this.o.name + ' (design picking is paused)'); this.canvas.focus(); }
    else { if (this.rt) { this.setHover && this.rt.hover && this.setHover(null); } this.status(this.describe(this.selected)); }
    if (this.o.onLive) this.o.onLive(this.liveMode);
  }

  bindDesign() {
    const c = this.canvas;
    c.addEventListener('contextmenu', e => {
      e.preventDefault();
      if (this.liveMode) return;
      const f = this.designHit(this.toUnits(e)) || this.selected;
      if (f !== this.selected) this.select(f);
      if (f && this.o.onContext) this.o.onContext(f, e);
    });
    c.addEventListener('mousemove', e => {
      if (this.liveMode) return;
      const f = this.designHit(this.toUnits(e));
      if (f !== this.dHover) { this.dHover = f; this.status(this.describe(f || this.selected)); }
    });
    c.addEventListener('mouseleave', () => {
      if (this.liveMode) return; this.dHover = null; this.status(this.describe(this.selected)); });
    c.addEventListener('mousedown', e => {
      if (e.button !== 0 || this.liveMode) return;
      c.focus();
      this.select(this.designHit(this.toUnits(e)));
    });
  }

  hit(u, want) {
    if (!this.layout || !this.frames) return null;
    return hitTest(this.layout, this.frames, u.x, u.y, f => f !== this.rt.uiParent && !(f.parent && this.layout.rect(f).unanchored) && (want === 'wheel' ? f.wheel : f.mouse));
  }

  setHover(f, motion = true) {
    const rt = this.rt;
    if (f === rt.hover) return;
    const old = rt.hover;
    rt.hover = f;
    if (old) rt.callLua('WD_fire', old.id, 'OnLeave', motion);
    if (f) rt.callLua('WD_fire', f.id, 'OnEnter', motion);
  }

  bindInput() {
    const c = this.canvas;
    this.gate(c, 'contextmenu', e => e.preventDefault());
    this.gate(c, 'mousemove', e => {
      const rt = this.rt; if (!rt) return;
      const u = this.toUnits(e);
      rt.cursorPos = [u.x, u.y];
      rt.mods = { shift: e.shiftKey, ctrl: e.ctrlKey, alt: e.altKey };
      if (rt.moving) {
        const m = rt.moving, dx = u.x - m.sx, dy = u.y - m.sy;
        if (m.mode === 'move') m.r.anchors = [{ point: 'TOPLEFT', relTo: 'SCREEN', relativePoint: 'BOTTOMLEFT', x: m.ox + dx, y: m.oy - dy }];
        else { m.r.size = { w: Math.max(1, m.w + dx), h: Math.max(1, m.h + dy) }; rt._sizeQ = rt._sizeQ || new Set(); rt._sizeQ.add(m.r); }
        rt.changed();
      }
      if (this.slider) this.slideTo(this.slider, u);
      if (this.down && !this.dragging && Math.hypot(u.x - this.down.x, u.y - this.down.y) > 4 / (this.g ? this.g.k : 1)) {
        const f = this.down.f;
        if (f.drag && f.drag.has(this.down.btn)) { this.dragging = f; rt.callLua('WD_fire', f.id, 'OnDragStart', this.down.btn); }
      }
      this.setHover(this.hit(u));
    });
    this.gate(c, 'mouseleave', () => { if (this.rt && !this.down) this.setHover(null); });
    this.gate(c, 'mousedown', e => {
      const rt = this.rt; if (!rt) return;
      c.focus();
      const u = this.toUnits(e);
      const btn = BTN[e.button] || 'LeftButton';
      const f = this.hit(u);
      if (rt.focus && rt.focus !== f) rt.clearFocus();
      if (!f) return;
      this.down = { f, btn, x: u.x, y: u.y };
      if ((f.type === 'button' || f.type === 'checkbutton') && f.attrs.enabled !== 'false') rt.pressed = f;
      if (f.type === 'editbox' && f.attrs.enabled !== 'false') rt.setFocus(f);
      if (f.type === 'slider' && f.attrs.enabled !== 'false') { this.slider = f; this.slideTo(f, u); }
      rt.callLua('WD_fire', f.id, 'OnMouseDown', btn);
      if (f.clicks && f.clicks.has(btn + 'Down')) rt.click(f, btn, true);
      rt.changed();
    });
    this.gate(window, 'mouseup', e => {
      const rt = this.rt; if (!rt || !this.down) return;
      const u = this.toUnits(e);
      const { f, btn } = this.down;
      const over = this.hit(u) === f;
      rt.pressed = null;
      this.slider = null;
      if (this.dragging) { rt.callLua('WD_fire', this.dragging.id, 'OnDragStop'); if (rt.moving && rt.moving.r === this.dragging) rt.moving = null; this.dragging = null; }
      rt.callLua('WD_fire', f.id, 'OnMouseUp', btn, over);
      if (over && f.clicks && f.clicks.has(btn + 'Up')) rt.click(f, btn, false);
      else if (over && f.clicks && f.clicks.has('AnyUp')) rt.click(f, btn, false);
      this.down = null;
      rt.changed();
    });
    this.gate(c, 'wheel', e => {
      const rt = this.rt; if (!rt) return;
      e.preventDefault();
      const f = this.hit(this.toUnits(e), 'wheel');
      if (f) rt.callLua('WD_fire', f.id, 'OnMouseWheel', e.deltaY < 0 ? 1 : -1);
    }, { passive: false });
    this.gate(c, 'keydown', e => {
      const rt = this.rt; if (!rt) return;
      rt.mods = { shift: e.shiftKey, ctrl: e.ctrlKey, alt: e.altKey };
      const f = rt.focus;
      if (f) {
        e.preventDefault();
        const id = f.id;
        let txt = String(f.attrs.text || '');
        if (e.key === 'Enter' && !(f.multiLine && !e.ctrlKey)) { rt.callLua('WD_fire', id, 'OnEnterPressed'); return; }
        if (e.key === 'Escape') { if (rt.callLua('WD_has', id, 'OnEscapePressed')[0]) rt.callLua('WD_fire', id, 'OnEscapePressed'); else rt.clearFocus(); return; }
        if (e.key === 'Tab') { rt.callLua('WD_fire', id, 'OnTabPressed'); return; }
        if (e.ctrlKey && e.key.toLowerCase() === 'v') { navigator.clipboard.readText().then(t => { this.typeText(f, t); }).catch(() => {}); return; }
        if (e.key === 'Backspace') { if (txt) { f.attrs.text = txt.slice(0, -1); rt.changed(); rt.callLua('WD_fire', id, 'OnTextChanged', true); } return; }
        if (e.key === 'Enter' && f.multiLine) { this.typeText(f, '\n'); return; }
        if (e.key.length === 1 && !e.ctrlKey && !e.altKey) { this.typeText(f, e.key); return; }
        rt.callLua('WD_fire', id, 'OnKeyDown', keyName(e));
        return;
      }
      const k = keyName(e);
      const kb = [...rt.regs.values()].filter(r => r.keyboard && rt.visible(r)).sort((a, b) => b.frameLevel - a.frameLevel);
      let handled = false;
      for (const r of kb) { rt.callLua('WD_fire', r.id, 'OnKeyDown', k); if (!r.propagate) { handled = true; break; } }
      if (!handled && e.key === 'Escape') rt.callLua('WD_escape');
      if (kb.length || e.key === 'Escape') e.preventDefault();
    });
    this.gate(c, 'keyup', e => {
      const rt = this.rt; if (!rt || rt.focus) return;
      const k = keyName(e);
      for (const r of rt.regs.values()) if (r.keyboard && rt.visible(r)) rt.callLua('WD_fire', r.id, 'OnKeyUp', k);
    });
  }

  typeText(f, s) {
    const rt = this.rt;
    for (const ch of s) {
      if (f.numeric && !/[0-9]/.test(ch)) continue;
      let t = String(f.attrs.text || '');
      if (f.maxLetters && t.length >= f.maxLetters) break;
      if (ch === '\n' && !f.multiLine) continue;
      f.attrs.text = t + ch;
      rt.callLua('WD_fire', f.id, 'OnChar', ch);
    }
    rt.changed();
    rt.callLua('WD_fire', f.id, 'OnTextChanged', true);
  }

  slideTo(f, u) {
    const rt = this.rt, r = this.layout.rect(f);
    const [mn, mx] = f.minmax || [0, 0];
    const vert = f.orientation === 'VERTICAL';
    const frac = vert ? (u.y - r.t) / Math.max(1, r.b - r.t) : (u.x - r.l) / Math.max(1, r.r - r.l);
    rt.setValue(f, mn + Math.max(0, Math.min(1, frac)) * (mx - mn), true);
  }

  dispose() { this.saveSV(); this.stopLoop(); this.rt = null; }
}
