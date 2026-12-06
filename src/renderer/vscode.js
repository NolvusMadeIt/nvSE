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
    const row = h('div', { class: 'ex-row' + (S.seSel && S.seSel.path === n.path ? ' sel' : '') + (n.path === S.active ? ' act' : ''), style: 'padding-left:' + (8 + depth * 8) + 'px', draggable: 'true', title: n.name + '\n' + n.path, 'data-tt-sub': X.fileKind ? X.fileKind(n) : '' },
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
    h('div', { class: 'wm-logo', html: '<img src="data:image/png;base64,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" alt="">' }),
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
