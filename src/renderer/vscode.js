import { Designer } from './designer.js';
import { CMD, runCmd, cmd, gitMark, fileGlyph, seMenu } from './vs.js';

let X = null;
const L = { side: true, panel: false, secondary: true, bpTab: 'problems' };
const ci = (n, cls) => X.h('span', { class: 'codicon codicon-' + n + (cls ? ' ' + cls : '') });
const OUT = [];
let pv = null, pvPath = null, pvTimer = null, saveTimer = null, restoring = false;

function relTime(t) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'now'; if (s < 3600) return Math.floor(s / 60) + ' mins'; if (s < 86400) return Math.floor(s / 3600) + ' hours'; if (s < 86400 * 30) return Math.floor(s / 86400) + ' days';
  if (s < 86400 * 365) return Math.floor(s / 86400 / 30) + ' months'; return Math.floor(s / 86400 / 365) + ' years';
}

export function titleControls() {
  const { h, wd } = X;
  const mb = document.getElementById('menubar');
  const tb = (n, title, fn, id) => h('button', { class: 'tbar-b', title, id, onclick: fn }, ci(n));
  const lay = h('div', { class: 'tbar-lay' },
    tb('layout', 'Customize Layout...', e => layoutMenu(e)),
    tb('layout-sidebar-left', 'Toggle Primary Side Bar (Ctrl+B)', () => toggle('side'), 'tg-side'),
    tb('layout-panel', 'Toggle Panel (Ctrl+J)', () => toggle('panel'), 'tg-panel'),
    tb('layout-sidebar-right', 'Toggle Secondary Side Bar (Ctrl+Alt+B)', () => toggle('secondary'), 'tg-secondary'));
  const wc = h('div', { class: 'wctl' },
    h('button', { class: 'wc', title: 'Minimize', onclick: () => wd.win.minimize() }, ci('chrome-minimize')),
    h('button', { class: 'wc', id: 'wc-max', title: 'Maximize', onclick: () => wd.win.maximize() }, ci('chrome-maximize')),
    h('button', { class: 'wc close', title: 'Close', onclick: () => wd.win.close() }, ci('chrome-close')));
  mb.append(lay, wc);
  const setMax = m => { const b = document.getElementById('wc-max'); b.title = m ? 'Restore' : 'Maximize'; b.firstChild.className = 'codicon codicon-chrome-' + (m ? 'restore' : 'maximize'); };
  if (wd.win.onState) wd.win.onState(setMax);
  wd.win.isMaximized().then(setMax).catch(() => {});
  mb.addEventListener('dblclick', e => { if (e.target === mb || e.target.classList.contains('grow') || e.target.id === 'vstitle') wd.win.maximize(); });
}

function layoutMenu(e) {
  const r = e.currentTarget.getBoundingClientRect();
  const chk = (on, l) => (on ? '✓ ' : '    ') + l;
  X.ctxMenu({ preventDefault() {}, clientX: r.left - 160, clientY: r.bottom + 2 }, [
    [chk(L.side, 'Primary Side Bar'), () => toggle('side')],
    [chk(L.secondary, 'Secondary Side Bar (Preview)'), () => toggle('secondary')],
    [chk(L.panel, 'Panel'), () => toggle('panel')]]);
}

export function toggle(k, val) {
  L[k] = val == null ? !L[k] : !!val;
  applyLayout(); saveSession();
}
export function applyLayout() {
  const side = document.getElementById('side');
  if (L.side) { if (!X.S.panel) X.showPanel(X.S.lastPanel || 'files', true); else side.classList.remove('hidden'); }
  else { if (X.S.panel) X.S.lastPanel = X.S.panel; side.classList.add('hidden'); X.S.panel = null; document.querySelectorAll('#activity .act').forEach(a => a.classList.remove('on')); }
  document.getElementById('secondary').classList.toggle('hidden', !L.secondary);
  document.getElementById('bpanel').classList.toggle('hidden', !L.panel);
  const set = (id, n, on) => { const b = document.getElementById(id); if (b) { b.firstChild.className = 'codicon codicon-' + n + (on ? '' : '-off'); b.classList.toggle('on', on); } };
  set('tg-side', 'layout-sidebar-left', L.side); set('tg-panel', 'layout-panel', L.panel); set('tg-secondary', 'layout-sidebar-right', L.secondary);
  if (L.secondary) refreshPreview();
  if (L.panel) renderPanel();
}
export function sideShown(on) { if (!X) return; L.side = on; const b = document.getElementById('tg-side'); if (b) { b.firstChild.className = 'codicon codicon-layout-sidebar-left' + (on ? '' : '-off'); } saveSession(); }

export function buildSecondary() {
  const { h } = X;
  const sec = h('aside', { id: 'secondary' },
    h('div', { class: 'sec-h' }, h('span', { class: 'sec-t' }, 'PREVIEW'), h('span', { id: 'pv-file', class: 'sec-f' }), h('span', { class: 'grow' }),
      h('button', { class: 'tbar-b', title: 'Refresh Preview', onclick: () => { pvPath = null; refreshPreview(); } }, ci('refresh')),
      h('button', { class: 'tbar-b', title: 'Hide Secondary Side Bar', onclick: () => toggle('secondary', false) }, ci('close'))),
    h('div', { id: 'preview-host' }), h('div', { id: 'pv-empty' }, 'Open an addon with an XML file to preview its frames here.'));
  document.getElementById('main').append(sec);
  const bp = h('div', { id: 'bpanel', class: 'hidden' },
    h('div', { class: 'bp-tabs' }, ...[['problems', 'PROBLEMS'], ['output', 'OUTPUT']].map(([k, l]) => h('span', { class: 'bp-tab', 'data-k': k, onclick: () => { L.bpTab = k; renderPanel(); } }, l, k === 'problems' ? h('span', { class: 'bp-badge', id: 'bp-count' }) : null)),
      h('span', { class: 'grow' }), h('button', { class: 'tbar-b', title: 'Hide Panel', onclick: () => toggle('panel', false) }, ci('close'))),
    h('div', { id: 'bp-body' }));
  document.getElementById('center').append(bp);
  X.monaco.editor.onDidChangeMarkers(() => { if (L.panel) renderPanel(); updateProblemCount(); });
  window.addEventListener('wd:log', e => { OUT.push(new Date().toLocaleTimeString() + '  ' + e.detail); if (OUT.length > 500) OUT.shift(); if (L.panel && L.bpTab === 'output') renderPanel(); });
}

const RUNP = [];
export function runProblem(p) { RUNP.push(p); if (RUNP.length > 300) RUNP.shift(); if (!X) return; if (!L.panel || L.bpTab !== 'problems') { L.bpTab = 'problems'; toggle('panel', true); } renderPanel(); }
export function clearRunProblems() { RUNP.length = 0; if (X && L.panel) renderPanel(); }
export function runLog(s) { window.dispatchEvent(new CustomEvent('wd:log', { detail: '[run] ' + s })); }
function updateProblemCount() {
  const n = X.monaco.editor.getModelMarkers({}).length + RUNP.length;
  const c = document.getElementById('bp-count'); if (c) c.textContent = n ? String(n) : '';
}
function renderPanel() {
  const { h } = X;
  document.querySelectorAll('.bp-tab').forEach(t => t.classList.toggle('on', t.dataset.k === L.bpTab));
  const b = document.getElementById('bp-body'); b.innerHTML = '';
  updateProblemCount();
  if (L.bpTab === 'output') { b.append(h('pre', { class: 'bp-out' }, OUT.join('\n'))); b.scrollTop = b.scrollHeight; return; }
  const ms = X.monaco.editor.getModelMarkers({});
  if (RUNP.length) {
    b.append(h('div', { class: 'bp-file' }, ci('chevron-down'), h('span', { class: 'nm' }, 'Run mode'), h('span', { class: 'ty' }, 'errors from the running addon'), h('span', { class: 'bp-badge' }, String(RUNP.length))));
    for (const r of RUNP) {
      const full = r.file && X.S.project ? X.S.project.replace(/[\\/]+$/, '') + (X.S.project.includes('\\') ? '\\' : '/') + r.file.replace(/^@/, '').replace(/[\\/]/g, X.S.project.includes('\\') ? '\\' : '/') : null;
      b.append(h('div', { class: 'bp-row', title: r.tb || '', onclick: () => { if (full && r.line) goTo(full, r.line, 1); } }, ci('error', 'err'), h('span', {}, r.msg), h('span', { class: 'ty' }, r.file ? '[' + r.file + (r.line ? ', Ln ' + r.line : '') + ']' : '')));
    }
  }
  if (!ms.length && !RUNP.length) { b.append(h('div', { class: 'bp-none' }, 'No problems have been detected in the workspace.')); return; }
  const by = new Map(); for (const m of ms) { const k = m.resource.fsPath || m.resource.path; if (!by.has(k)) by.set(k, []); by.get(k).push(m); }
  for (const [p, list] of by) {
    b.append(h('div', { class: 'bp-file' }, ci('chevron-down'), h('span', { class: 'nm' }, X.base(p)), h('span', { class: 'ty' }, p), h('span', { class: 'bp-badge' }, String(list.length))));
    for (const m of list) b.append(h('div', { class: 'bp-row', onclick: () => goTo(p, m.startLineNumber, m.startColumn) }, ci(m.severity >= 8 ? 'error' : 'warning', m.severity >= 8 ? 'err' : 'warn'), h('span', {}, m.message), h('span', { class: 'ty' }, '[Ln ' + m.startLineNumber + ', Col ' + m.startColumn + ']')));
  }
}
async function goTo(p, line, col) {
  const f = [...X.S.files.keys()].find(k => k.toLowerCase() === String(p).toLowerCase()) || p;
  await X.openFile(f, { view: 'code' });
  const e = X.S.editor; e.revealLineInCenter(line); e.setPosition({ lineNumber: line, column: col || 1 }); e.focus();
}

function findXml() {
  const S = X.S;
  if (S.active && /\.xml$/i.test(S.active)) return S.active;
  if (S.lastXml && (S.files.has(S.lastXml) || (S.tree && inTree(S.lastXml)))) return S.lastXml;
  if (!S.tree) return null;
  const st = [S.tree]; while (st.length) { const n = st.shift(); for (const c of n.children || []) { if (!c.dir && /\.xml$/i.test(c.name)) return c.path; if (c.dir) st.push(c); } }
  return null;
}
function inTree(p) { const st = [X.S.tree]; while (st.length) { const n = st.pop(); if (n.path === p) return true; if (n.children) st.push(...n.children); } return false; }

export function refreshPreview() {
  if (!L.secondary || !X) return;
  const host = document.getElementById('preview-host'); if (!host) return;
  const S = X.S;
  if (!pv) {
    pv = new Designer(host, S.designer.data, { onChange() {}, onSelect() {}, onTree() {}, onView() {}, toast: m => X.toast(m), addonName: () => S.project ? X.base(S.project) : 'MyAddon' });
    pv.interactive = true;
  }
  if (pv.data !== S.designer.data) pv.data = S.designer.data;
  const d = S.designer.data;
  if (d && !d.__pvChained) { const prev = d.onAsset; d.onAsset = () => { if (prev) prev(); if (pv) pv.queueDraw(); }; d.__pvChained = true; }
  pv.res = S.designer.res; pv.uiScale = S.designer.uiScale; pv.zoom = 0; pv.draw();
  const p = findXml();
  document.getElementById('pv-empty').style.display = p ? 'none' : 'flex';
  host.style.display = p ? 'block' : 'none';
  document.getElementById('pv-file').textContent = p ? X.base(p) : '';
  if (!p) { pvPath = null; return; }
  if (/\.xml$/i.test(p)) S.lastXml = p;
  const f = S.files.get(p);
  const load = t => { if (t != null) { pv.setText(t); pv.draw(); } };
  if (f && f.model) load(f.model.getValue());
  else if (p !== pvPath) X.wd.project.read(p).then(load).catch(() => {});
  pvPath = p;
}
export function modelChanged(p) {
  if (!X) return;
  if (/\.xml$/i.test(p)) { clearTimeout(pvTimer); pvTimer = setTimeout(() => { if (findXml() === p) refreshPreview(); }, 250); }
  if (p === X.S.active) { clearTimeout(modelChanged.ot); modelChanged.ot = setTimeout(() => { if (X.S.panel === 'files') drawOutline(); }, 400); }
  saveSession();
}

export function renderExplorer(side) {
  if (!X) return;
  const { h, S } = X;
  S.exOpen = S.exOpen || { folder: true, outline: false, timeline: false };
  S.seOpen = S.seOpen || new Set();
  side.innerHTML = '';
  side.append(h('div', { class: 'ex-h' }, h('span', {}, 'EXPLORER'), h('span', { class: 'grow' }), h('button', { class: 'tbar-b', title: 'Views and More Actions...', onclick: e => X.ctxMenu(e, [['Open Folder...', () => runCmd('file.openAddon')], ['New Addon...', () => runCmd('file.newAddon')], ['Clone Repository...', () => runCmd('git.clone')], '-', ['Refresh Explorer', () => X.refreshTree()]]) }, ci('ellipsis'))));
  const wrap = h('div', { class: 'ex-wrap' }); side.append(wrap);
  const section = (key, title, actions, fill) => {
    const open = S.exOpen[key];
    const body = h('div', { class: 'ex-body' + (fill ? ' fill' : ''), id: 'ex-' + key });
    const head = h('div', { class: 'ex-sh', onclick: e => { if (e.target.closest('.ex-acts')) return; S.exOpen[key] = !S.exOpen[key]; renderExplorer(side); } },
      ci(open ? 'chevron-down' : 'chevron-right'), h('span', { class: 'ex-st' }, title), h('span', { class: 'grow' }), actions ? h('span', { class: 'ex-acts' }, actions) : null);
    const sec = h('div', { class: 'ex-sec' + (open ? ' open' : '') + (fill ? ' fill' : '') }, head, open ? body : null);
    wrap.append(sec);
    return body;
  };
  if (!S.project) {
    const b = section('folder', 'NO FOLDER OPENED', null, true);
    b.append(h('div', { class: 'ex-empty' },
      h('p', {}, 'You have not yet opened a folder.'),
      h('button', { class: 'primary wide', onclick: () => runCmd('file.openAddon') }, 'Open Folder'),
      h('p', {}, 'You can open a folder containing a WoW addon, or create a new addon.'),
      h('button', { class: 'primary wide', onclick: () => runCmd('file.newAddon') }, 'Create New Addon'),
      h('p', {}, 'You can clone a repository locally.'),
      h('button', { class: 'primary wide', onclick: () => runCmd('git.clone') }, 'Clone Repository')));
  } else {
    const ab = (n, t, fn) => h('button', { class: 'tbar-b', title: t, onclick: e => { e.stopPropagation(); fn(); } }, ci(n));
    const b = section('folder', X.base(S.project).toUpperCase(), [ab('new-file', 'New File...', () => X.newFileIn(selDir())), ab('new-folder', 'New Folder...', () => X.newFolderIn(selDir())), ab('refresh', 'Refresh Explorer', () => X.refreshTree()), ab('collapse-all', 'Collapse Folders in Explorer', () => { S.seOpen.clear(); renderExplorer(side); })], true);
    b.tabIndex = 0;
    drawTree(b, side);
  }
  section('outline', 'OUTLINE'); section('timeline', 'TIMELINE');
  if (S.exOpen.outline) drawOutline();
  if (S.exOpen.timeline) drawTimeline();
}
function selDir() { const n = X.S.seSel; if (!n) return X.S.project; return n.dir ? n.path : n.path.replace(/[\\/][^\\/]+$/, ''); }

function drawTree(body, side) {
  const { h, S, wd } = X;
  if (!S.tree) return;
  const add = (n, depth) => {
    const open = S.seOpen.has(n.path);
    const mk = n.dir ? null : gitMark(n.path);
    const mod = mk && mk[2] !== 'Checked in';
    const letter = mod ? (mk[2] === 'Added' ? 'U' : mk[2] === 'Deleted' ? 'D' : 'M') : '';
    const col = mod ? (letter === 'U' ? '#73c991' : letter === 'D' ? '#c74e39' : '#e2c08d') : '';
    const f = S.files.get(n.path);
    const row = h('div', { class: 'ex-row' + (S.seSel && S.seSel.path === n.path ? ' sel' : '') + (n.path === S.active ? ' act' : ''), style: 'padding-left:' + (8 + depth * 8) + 'px', draggable: 'true', title: n.path },
      n.dir ? ci(open ? 'chevron-down' : 'chevron-right', 'tw') : h('span', { class: 'tw' }),
      n.dir ? null : fileGlyph(n),
      h('span', { class: 'nm', style: col ? 'color:' + col : '' }, n.name),
      f && f.dirty ? h('span', { class: 'ex-dot' }, '●') : null,
      letter ? h('span', { class: 'ex-git', style: 'color:' + col }, letter) : null);
    row.addEventListener('click', () => { S.seSel = n; if (n.dir) { if (open) S.seOpen.delete(n.path); else S.seOpen.add(n.path); renderExplorer(side); } else X.openFile(n.path); });
    row.addEventListener('contextmenu', e => { S.seSel = n; seMenu(e, n, false); });
    row.addEventListener('dragstart', e => e.dataTransfer.setData('text/se-path', n.path));
    if (n.dir) {
      row.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/se-path')) { e.preventDefault(); row.classList.add('drop'); } });
      row.addEventListener('dragleave', () => row.classList.remove('drop'));
      row.addEventListener('drop', async e => { e.preventDefault(); row.classList.remove('drop'); const src = e.dataTransfer.getData('text/se-path'); if (!src || src === n.path || n.path.startsWith(src + '\\') || n.path.startsWith(src + '/')) return; await X.safe(() => wd.project.move(src, n.path)); await X.refreshTree(); });
    }
    body.append(row);
    if (n.dir && open) for (const c of n.children || []) add(c, depth + 1);
  };
  const dirs = (S.tree.children || []).filter(n => n.dir), files = (S.tree.children || []).filter(n => !n.dir);
  for (const n of [...dirs, ...files]) add(n, 0);
  body.addEventListener('contextmenu', e => { if (e.target === body) seMenu(e, S.tree, true); });
}

export function drawOutline() {
  const b = document.getElementById('ex-outline'); if (!b) return;
  const { h, S } = X; b.innerHTML = '';
  const f = S.active && S.files.get(S.active);
  if (!f || !f.model) { b.append(h('div', { class: 'ex-note' }, 'The active editor cannot provide outline information.')); return; }
  const lines = f.model.getLinesContent(); const items = [];
  const isXml = /\.xml$/i.test(S.active);
  lines.forEach((t, i) => {
    if (isXml) { const m = /<(\w+)\b[^>]*\bname="([^"]+)"/.exec(t); if (m) items.push({ n: m[2], k: m[1], l: i + 1, ic: 'symbol-class' }); }
    else { const m = /^\s*(local\s+)?function\s+([\w.:]+)\s*\(/.exec(t) || /^\s*([\w.:]+)\s*=\s*function\s*\(/.exec(t); if (m) items.push({ n: m[2] || m[1], k: '', l: i + 1, ic: 'symbol-method' }); }
  });
  if (!items.length) { b.append(h('div', { class: 'ex-note' }, 'No symbols found in document \'' + X.base(S.active) + '\'')); return; }
  for (const it of items) b.append(h('div', { class: 'ex-row', style: 'padding-left:14px', onclick: () => goTo(S.active, it.l, 1) }, ci(it.ic, 'sym'), h('span', { class: 'nm' }, it.n), it.k ? h('span', { class: 'ty' }, it.k) : null));
}
async function drawTimeline() {
  const b = document.getElementById('ex-timeline'); if (!b) return;
  const { h, S, wd } = X; b.innerHTML = '';
  if (!S.active || !S.files.get(S.active) || S.files.get(S.active).page) { b.append(h('div', { class: 'ex-note' }, 'The active editor cannot provide timeline information.')); return; }
  if (!S.git || !S.git.repo) { b.append(h('div', { class: 'ex-note' }, 'No timeline information was provided.')); return; }
  const rel = S.active.slice(S.git.root.length + 1).replace(/\\/g, '/');
  const log = await wd.git.log(S.project, 'HEAD', 50, rel).catch(() => []);
  if (!log.length) { b.append(h('div', { class: 'ex-note' }, 'No timeline information was provided.')); return; }
  for (const c of log) b.append(h('div', { class: 'ex-row', style: 'padding-left:14px', title: c.author + '\n' + c.message }, ci('git-commit', 'sym'), h('span', { class: 'nm' }, c.message.split('\n')[0]), h('span', { class: 'ty' }, relTime(c.time))));
}
export function activeChanged() { if (!X) return; if (X.S.panel === 'files') { if (X.S.exOpen && X.S.exOpen.outline) drawOutline(); if (X.S.exOpen && X.S.exOpen.timeline) drawTimeline(); } refreshPreview(); saveSession(); }

export function renderWatermark() {
  if (!X) return;
  const { h, S } = X;
  const w = document.getElementById('welcome'); w.innerHTML = '';
  const key = k => h('span', { class: 'wm-keys' }, k.split(' ').map(ch => h('span', { class: 'wm-chord' }, ch.split('+').map(x => h('kbd', {}, x)))));
  const row = (label, k, id) => h('dl', { class: 'wm-row', onclick: () => runCmd(id) }, h('dt', {}, label), h('dd', {}, key(k)));
  w.append(h('div', { class: 'wm' },
    h('div', { class: 'wm-logo', html: '<svg viewBox="0 0 24 24"><path d="M12 2l9 5v10l-9 5-9-5V7z" fill="currentColor"/><path d="M8 8l2 8 2-5 2 5 2-8" stroke="#1e1e1e" stroke-width="1.6" fill="none" stroke-linejoin="round"/></svg>' }),
    h('div', { class: 'wm-list' },
      row('Open Preview', 'Ctrl+Alt+B', 'view.togglePreview'),
      row('Show All Commands', 'Ctrl+Shift+P', 'workbench.showCommands'),
      row('Open Recent', 'Ctrl+R', 'file.openRecent'),
      row('Open File', 'Ctrl+O', 'file.openFile'),
      row('Open Folder', 'Ctrl+K Ctrl+O', 'file.openAddon'))));
}

function quickPick(placeholder, items, onPick) {
  const { h } = X;
  document.querySelectorAll('.qp').forEach(x => x.remove());
  const list = h('div', { class: 'qp-list' });
  const inp = h('input', { class: 'qp-in', placeholder });
  const box = h('div', { class: 'qp' }, inp, list);
  let sel = 0, shown = [];
  const draw = () => {
    const q = inp.value.replace(/^>/, '').trim().toLowerCase();
    shown = items.filter(it => !q || it.label.toLowerCase().includes(q) || (it.detail || '').toLowerCase().includes(q)).slice(0, 200);
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = '';
    if (!shown.length) list.append(h('div', { class: 'qp-none' }, 'No matching results'));
    shown.forEach((it, i) => list.append(h('div', { class: 'qp-it' + (i === sel ? ' on' : ''), onmousedown: e => { e.preventDefault(); done(it); } }, h('span', {}, it.label), it.detail ? h('span', { class: 'qp-d' }, it.detail) : null, it.key ? h('span', { class: 'qp-k' }, it.key) : null)));
    const on = list.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const close = () => box.remove();
  const done = it => { close(); onPick(it); };
  inp.addEventListener('input', () => { sel = 0; draw(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { sel = Math.min(shown.length - 1, sel + 1); draw(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); }
    else if (e.key === 'Enter') { if (shown[sel]) done(shown[sel]); }
    else if (e.key === 'Escape') close();
  });
  inp.addEventListener('blur', () => setTimeout(close, 100));
  document.getElementById('app').append(box);
  if (placeholder.startsWith('>')) inp.value = '>';
  draw(); inp.focus();
}

function registerVSCodeCommands() {
  cmd('workbench.showCommands', 'Show All Commands', () => quickPick('>', [...CMD.values()].filter(c => c.id !== 'workbench.showCommands' && (!c.when || c.when())).map(c => ({ label: c.label.replace(/…$/, '...'), key: c.key, id: c.id })), it => runCmd(it.id)), 'Ctrl+Shift+P');
  cmd('file.openRecent', 'Open Recent...', () => quickPick('Select to open (hold Ctrl-key to open in new window)', (X.S.settings.recent || []).map(p => ({ label: X.base(p), detail: p, p })), it => X.openProject(it.p)), 'Ctrl+R');
  cmd('file.openFile', 'Open File...', async () => { const p = await X.wd.project.pickFile().catch(() => null); if (p) X.openFile(p); }, 'Ctrl+O');
  cmd('view.togglePreview', 'Toggle Secondary Side Bar (Preview)', () => toggle('secondary'), 'Ctrl+Alt+B');
  cmd('view.toggleSide', 'Toggle Primary Side Bar', () => toggle('side'), 'Ctrl+B');
  cmd('view.togglePanel', 'Toggle Panel', () => toggle('panel'), 'Ctrl+J');
  cmd('view.problems', 'Problems', () => { L.bpTab = 'problems'; toggle('panel', true); }, 'Ctrl+Shift+M');
  cmd('view.output', 'Output', () => { L.bpTab = 'output'; toggle('panel', true); }, 'Ctrl+Shift+U');
  cmd('view.github', 'GitHub', () => X.openGithub());
  cmd('run.addon', 'Run Addon', () => X.runAddon(), 'Ctrl+F5');
  const keys = { 'ctrl+shift+p': 'workbench.showCommands', 'f1': 'workbench.showCommands', 'ctrl+r': 'file.openRecent', 'ctrl+o': 'file.openFile', 'ctrl+alt+b': 'view.togglePreview', 'ctrl+b': 'view.toggleSide', 'ctrl+j': 'view.togglePanel', 'ctrl+shift+m': 'view.problems', 'ctrl+shift+u': 'view.output', 'ctrl+f5': 'run.addon' };
  let chord = false;
  window.addEventListener('keydown', e => {
    const k = (e.ctrlKey ? 'ctrl+' : '') + (e.shiftKey ? 'shift+' : '') + (e.altKey ? 'alt+' : '') + e.key.toLowerCase();
    if (chord) { chord = false; if (k === 'ctrl+o') { e.preventDefault(); e.stopPropagation(); return runCmd('file.openAddon'); } }
    if (k === 'ctrl+k') { chord = true; setTimeout(() => { chord = false; }, 1500); return; }
    const id = keys[k]; if (!id) return;
    e.preventDefault(); e.stopPropagation(); runCmd(id);
  }, true);
}

export function saveSession() {
  if (restoring || !X) return;
  clearTimeout(saveTimer); saveTimer = setTimeout(flushSession, 400);
}
export function flushSession() {
  if (restoring || !X) return Promise.resolve();
  clearTimeout(saveTimer);
  const S = X.S;
  const tabs = S.tabs.map(p => {
    const f = S.files.get(p) || {};
    if (f.page) return f.web ? { web: f.url || '', gh: p === 'github://browser' } : null;
    const t = { p };
    if (f.model && f.dirty) t.text = f.model.getValue();
    if (f.view) t.view = f.view;
    if (f.model && S.active === p && S.editor.getModel() === f.model) { const pos = S.editor.getPosition(); if (pos) t.pos = [pos.lineNumber, pos.column]; }
    else if (f.pos) t.pos = f.pos;
    return t;
  }).filter(Boolean);
  const session = { project: S.project, tabs, active: S.active ? (S.files.get(S.active) && S.files.get(S.active).page ? S.tabs.filter(p => S.files.get(p) && S.files.get(p).page).indexOf(S.active) + 1000 * 0 + '#page' : S.active) : null, activeIdx: S.tabs.indexOf(S.active), layout: { side: L.side, panel: L.panel, secondary: L.secondary, bpTab: L.bpTab }, panel: S.panel || S.lastPanel || 'files', seOpen: [...(S.seOpen || [])], exOpen: S.exOpen || null };
  S.settings.session = session;
  return X.wd.settings.set({ session });
}

export async function restoreSession() {
  const S = X.S, ss = S.settings.session;
  if (!ss) { applyLayout(); return false; }
  restoring = true;
  try {
    Object.assign(L, ss.layout || {});
    if (ss.exOpen) S.exOpen = ss.exOpen;
    if (ss.project && await X.safe(() => X.wd.project.exists(ss.project))) await X.openProject(ss.project, { restore: true });
    S.seOpen = new Set(ss.seOpen || []);
    for (const t of ss.tabs || []) {
      if (t.web != null) { if (t.gh) X.openGithub(t.web || undefined); else if (t.web) X.openWeb(t.web); continue; }
      const exists = await X.wd.project.exists(t.p).catch(() => false);
      if (!exists && t.text == null) continue;
      if (!exists) continue;
      await X.openFile(t.p, t.view ? { view: t.view } : undefined);
      const f = S.files.get(t.p);
      if (f && f.model && t.text != null && t.text !== f.model.getValue()) f.model.setValue(t.text);
      if (f && t.pos) f.pos = t.pos;
    }
    const target = S.tabs[ss.activeIdx] || S.tabs[S.tabs.length - 1] || null;
    if (target) X.activate(target);
    const f = target && S.files.get(target);
    if (f && f.model && f.pos) { S.editor.setPosition({ lineNumber: f.pos[0], column: f.pos[1] }); S.editor.revealLineInCenter(f.pos[0]); }
    if (ss.panel && L.side) X.showPanel(ss.panel, true);
  } finally { restoring = false; }
  applyLayout();
  X.renderTabs();
  return true;
}

const SIZES = { side: 280, insp: 360, sec: 420, edw: 0 };
function addSashes() {
  const st = X.S.settings.sizes || {}; Object.assign(SIZES, st);
  const panes = { side: ['side', 1, 170], insp: ['inspector', -1, 220], sec: ['secondary', -1, 220] };
  const apply = () => {
    for (const [k, [id]] of Object.entries(panes)) document.getElementById(id).style.width = SIZES[k] + 'px';
    const wa = document.getElementById('workarea');
    if (SIZES.edw) wa.style.setProperty('--edw', SIZES.edw + 'px'); else wa.style.removeProperty('--edw');
  };
  const drag = (e, k, get, set) => {
    e.preventDefault(); const x0 = e.clientX, v0 = get();
    document.body.classList.add('sashing');
    const mv = ev => { set(v0, ev.clientX - x0); apply(); };
    const up = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); document.body.classList.remove('sashing'); X.S.settings.sizes = { ...SIZES }; X.wd.settings.set({ sizes: X.S.settings.sizes }); };
    window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
  };
  for (const [k, [id, dir, min]] of Object.entries(panes)) {
    const el = document.getElementById(id);
    const sh = X.h('div', { class: 'sash ' + (dir > 0 ? 'r' : 'l'), title: '' });
    sh.addEventListener('mousedown', e => drag(e, k, () => el.getBoundingClientRect().width, (v0, dx) => { SIZES[k] = Math.max(min, Math.min(window.innerWidth * 0.6, v0 + dx * dir)); }));
    sh.addEventListener('dblclick', () => { SIZES[k] = { side: 280, insp: 360, sec: 420 }[k]; apply(); X.S.settings.sizes = { ...SIZES }; X.wd.settings.set({ sizes: X.S.settings.sizes }); });
    el.append(sh);
  }
  const ed = document.getElementById('editor-host');
  const sh = X.h('div', { class: 'sash r ed' });
  sh.addEventListener('mousedown', e => drag(e, 'edw', () => ed.getBoundingClientRect().width, (v0, dx) => { const wa = document.getElementById('workarea').getBoundingClientRect().width; SIZES.edw = Math.max(200, Math.min(wa - 200, v0 + dx)); }));
  sh.addEventListener('dblclick', () => { SIZES.edw = 0; apply(); X.S.settings.sizes = { ...SIZES }; X.wd.settings.set({ sizes: X.S.settings.sizes }); });
  ed.append(sh);
  const keep = new MutationObserver(() => { if (!document.getElementById('side').contains(document.querySelector('#side > .sash'))) { const s2 = document.getElementById('side'); const old = addSashes.sideSash; if (old) s2.append(old); } });
  addSashes.sideSash = document.querySelector('#side > .sash');
  keep.observe(document.getElementById('side'), { childList: true });
  apply();
}

export function initVSCode(ctx) {
  X = ctx;
  registerVSCodeCommands();
  titleControls();
  buildSecondary();
  addSashes();
  if (X.wd.app.onFlush) X.wd.app.onFlush(async () => { try { await flushSession(); } finally { X.wd.app.flushed(); } });
}
