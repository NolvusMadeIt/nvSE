import { startTour } from './tour.js';
import { WI, WA, WF } from './wowicons.js';
import './styles.css';
import './themes.css';
import './wowselect.js';
import { initTooltips, setTooltipMode } from './tooltip.js';
import { monaco, ctx as mctx, lint } from './monaco.js';
import { loadGame } from './gameload.js';
import { runAddon as runAddonTab } from './run/runtab.js';
import luaparse from 'luaparse';
import { loadLib, learn as learnProps, propsFor, closure as libClosure, mixinSource } from './proplib.js';
import { GAMES, gameOfProduct } from './run/flavor.js';
import { Designer, renderThumb, RESOLUTIONS, SCRIPT_HANDLERS, POINTS, STRATA, LAYERS, kid, kids } from './designer.js';
import { describe } from './apidocs.js';
import { UI_HEADER } from './xmlfmt.js';
import { initVS } from './vs.js';
import * as VSC from './vscode.js';
import { initGh, openLink, openGithub, openWeb } from './ghview.js';
let VS = null;

const wd = window.wowdev;
const $ = (s, r = document) => r.querySelector(s);
function h(tag, attrs, ...ch) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of ch.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : String(c));
  return el;
}
const base = p => p.split(/[\\/]/).pop();
const ext = p => (/\.(\w+)$/.exec(p) || [, ''])[1].toLowerCase();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const ICONS = {
  git: '<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 8v8M8 6c6 0 8 2 8 6"/>',
  gitrepo: '<path d="M4 4h12l4 4v12H4z"/><circle cx="9" cy="11" r="1.5"/><circle cx="9" cy="17" r="1.5"/><circle cx="15" cy="14" r="1.5"/><path d="M9 12.5v3M10.5 11c3 0 4.5 1 4.5 1.5"/>',
  files: '<path d="M14 3H6v18h12V7z M14 3v4h4"/><path d="M9 12h6M9 16h6"/>',
  tools: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M17.5 14v7M14 17.5h7"/>',
  tex: '<rect x="3" y="4" width="18" height="16" rx="1"/><circle cx="9" cy="10" r="2"/><path d="M3 18l6-5 4 3 3-2 5 4"/>',
  api: '<path d="M8 6l-5 6 5 6M16 6l5 6-5 6M14 4l-4 16"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'
};
const svg = n => h('span', { html: '<svg viewBox="0 0 24 24">' + ICONS[n] + '</svg>' });

const S = { settings: {}, game: null, data: null, api: null, project: null, tree: null, files: new Map(), tabs: [], active: null, panel: null, expanded: new Set(), designer: null, iface: '120000' };

function toast(msg, err) {
  const t = h('div', { class: 'toast' + (err ? ' err' : '') }, msg);
  window.dispatchEvent(new CustomEvent('wd:log', { detail: (err ? '[error] ' : '') + (typeof msg === 'string' ? msg : (msg && msg.textContent) || '') }));
  $('#toasts').append(t);
  setTimeout(() => t.remove(), err ? 7000 : 3500);
}
function loading(msg) {
  let l = $('.loading');
  if (!msg) { if (l) l.remove(); return; }
  if (!l) { l = h('div', { class: 'loading' }, h('div', { class: 'spin' }), h('div', { class: 'lm' })); document.body.append(l); }
  $('.lm', l).textContent = msg;
}
async function safe(fn, label) { try { return await fn(); } catch (e) { toast((label ? label + ': ' : '') + e.message, true); return null; } }

function modal(title, body, buttons) {
  return new Promise(res => {
    const bg = h('div', { class: 'modal-bg' });
    const close = v => { bg.remove(); res(v); };
    const foot = h('div', { class: 'mf' }, buttons.map(b => h('button', { class: b.cls || '', onclick: async () => { if (b.run) { const r = await b.run(); if (r === false) return; close(r === undefined ? b.value : r); } else close(b.value); } }, b.label)));
    bg.append(h('div', { class: 'modal' }, h('h3', {}, title), h('button', { class: 'wf-x', title: 'Close', onclick: () => close(null) }), h('div', { class: 'mb' }, body), foot));
    bg.addEventListener('keydown', e => { if (e.key === 'Escape') close(null); });
    document.body.append(bg);
    const first = bg.querySelector('input'); if (first) first.focus();
  });
}

function ctxMenu(e, items) {
  e.preventDefault();
  document.querySelectorAll('.ctx').forEach(x => x.remove());
  const m = h('div', { class: 'ctx', style: `left:${e.clientX}px;top:${e.clientY}px` }, items.map(it => it === '-' ? h('hr') : h('div', { onclick: () => { m.remove(); it[1](); } }, it[0])));
  document.body.append(m);
  setTimeout(() => window.addEventListener('click', () => m.remove(), { once: true }), 0);
}

async function ask(title, label, value = '') {
  const inp = h('input', { value });
  return modal(title, [h('div', { class: 'f' }, h('label', {}, label), inp)], [{ label: 'Cancel', value: null }, { label: 'OK', cls: 'primary', run: () => inp.value.trim() || false }]);
}

function buildShell() {
  const app = $('#app');
  app.append(
    h('div', { id: 'menubar' }),
    h('div', { id: 'toolbar' }),
    h('div', { id: 'main' },
      h('nav', { id: 'activity' }, [['files', 'Solution Explorer'], ['git', 'Git Changes'], ['gitrepo', 'Git Repository'], ['tools', 'Toolbox'], ['tex', 'Textures and atlases'], ['api', 'WoW API'], ['gear', 'Settings']].map(([n, t]) => h('div', { class: 'act', 'data-p': n === 'gear' ? 'settings' : n, title: t, onclick: () => showPanel(n === 'gear' ? 'settings' : n) }, h('span', { class: 'vsi wi', html: '<img src="' + WA[n] + '">' })))),
      h('aside', { id: 'side' }),
      h('section', { id: 'center' },
        h('div', { id: 'tabs' }),
        h('div', { id: 'workarea', class: 'code' }, h('div', { id: 'editor-host' }), h('div', { id: 'dcol' }, h('div', { id: 'dstage' }, h('div', { id: 'design-host' }), h('div', { id: 'live-host' }))), h('div', { id: 'media-view' }), h('div', { id: 'page-view' }), h('div', { id: 'welcome' }))),
      h('aside', { id: 'inspector' }, h('div', { id: 'viewbar', class: 'hidden' }), h('div', { id: 'hier', class: 'tree' }), h('div', { id: 'props' }))),
    h('footer', { id: 'status' }, h('span', { id: 'st-proj' }, 'No addon open'), h('span', { class: 'grow' }), h('span', { id: 'st-pos' }), h('span', { id: 'st-lang' }), h('span', { id: 'st-game' })),
    h('div', { id: 'toasts' }));
  S.editor = monaco.editor.create($('#editor-host'), {
    theme: ({ wow: 'wowwow', dark: 'wowdev', light: 'wowlight', blue: 'wowlight' })[S.settings.theme || 'wow'], automaticLayout: true, fontSize: S.settings.fontSize || 14, fontFamily: 'Consolas, "Courier New", monospace',
    minimap: { enabled: true }, tabSize: 4, insertSpaces: false, model: null, scrollBeyondLastLine: false, fixedOverflowWidgets: true
  });
  S.editor.onDidChangeCursorPosition(e => { $('#st-pos').textContent = 'Ln ' + e.position.lineNumber + ', Col ' + e.position.column; });
  S.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => saveFile(S.active));
  window.addEventListener('keydown', e => { if (e.ctrlKey && e.key.toLowerCase() === 's') { e.preventDefault(); if (e.shiftKey) saveAll(); else saveFile(S.active); } });
  S.designer = new Designer($('#design-host'), { templates: new Map(), fonts: new Map(), atlas: {}, nineSlice: {}, template: () => null, fontInfo: () => null, image: () => null, fontFamily: () => null }, {
    onChange: text => designerChanged(text),
    onSelect: el => { renderProps(el); renderHier(); },
    onTree: () => renderHier(),
    onView: () => renderViewbar(),
    toast: m => toast(m),
    addonName: () => S.project ? base(S.project) : 'MyAddon'
  });
  showPanel('files');
  renderWelcome();
}
function addActivity(id, p) {
  const bar = $('#activity'); const gear = bar.querySelector('[data-p="settings"]');
  bar.insertBefore(h('div', { class: 'act', 'data-p': id, title: p.title, onclick: () => showPanel(id), html: '<svg viewBox="0 0 24 24">' + (p.icon || '') + '</svg>' }), gear);
}
function lintText(p, text) {
  const out = [];
  if (/\.lua$/i.test(p)) { const r = mctx.luaCheck ? mctx.luaCheck(text) : null; if (r) out.push(r); }
  else if (/\.xml$/i.test(p)) { const doc = new DOMParser().parseFromString(text, 'text/xml'); const err = doc.getElementsByTagName('parsererror')[0]; if (err) { const m = /line (\d+)/.exec(err.textContent); out.push({ line: m ? +m[1] : 1, message: err.textContent.split('\n')[0] }); } }
  return out;
}
async function reloadOpen() {
  for (const [p, f] of S.files) {
    if (!f.model || f.dirty) continue;
    const t = await wd.project.read(p).catch(() => null);
    if (t == null) { await closeTab(p, true); continue; }
    if (t !== f.model.getValue()) { f.model.setValue(t); f.saved = f.model.getAlternativeVersionId(); f.dirty = false; }
  }
  renderTabs();
}
async function renderBnet(box) {
  box.innerHTML = '';
  box.append(h('div', { class: 'note' }, 'Not required. Signing in lets nvSE read your World of Warcraft characters (name, realm, class, race, level and faction) so Run mode can preview your addon as one of your own characters instead of the test character. nvSE never changes anything on your Battle.net account.'));
  const acc = await safe(() => wd.bnet.account());
  if (!acc) {
    const reg = h('select', {}, [['us', 'Americas'], ['eu', 'Europe'], ['kr', 'Korea'], ['tw', 'Taiwan']].map(([v, l]) => h('option', { value: v }, l)));
    const st = h('div', { class: 'note' });
    box.append(h('div', { class: 'f row' }, h('label', {}, 'Region'), reg));
    box.append(h('div', { class: 'btnrow' }, h('button', { class: 'primary', onclick: async () => {
      st.textContent = 'Finish signing in on the Battle.net page in your browser…';
      try { const a = await wd.bnet.signIn(reg.value); toast('Signed in to Battle.net as ' + a.battletag + '.'); renderBnet(box); } catch (e) { st.textContent = e.message; }
    } }, 'Sign in with Battle.net')), st);
    return;
  }
  box.append(h('div', { class: 'note' }, 'Signed in as ' + acc.battletag + ' (' + acc.region.toUpperCase() + ').'));
  const cur = S.settings.runPlayer;
  const sel = h('select', { onchange: e => {
    const c = acc.characters[+e.target.value];
    S.settings.runPlayer = c ? { name: c.name, realm: c.realm, class: (c.class || '').replace(/\s/g, '').toUpperCase(), race: c.race, raceFile: (c.race || '').replace(/[\s']/g, ''), level: c.level, faction: c.faction } : null;
    wd.settings.set({ runPlayer: S.settings.runPlayer });
    toast(c ? 'Run mode will preview as ' + c.name + '.' : 'Run mode will use the test character.');
  } }, [h('option', { value: '-1' }, 'Test character'), ...acc.characters.map((c, i) => h('option', { value: String(i), selected: !!cur && cur.name === c.name && cur.realm === c.realm }, c.name + ' - ' + c.realm + ' (' + c.level + ' ' + (c.race || '') + ' ' + (c.class || '') + ')'))]);
  box.append(h('div', { class: 'f row' }, h('label', {}, 'Run mode character'), sel));
  box.append(h('div', { class: 'btnrow' },
    h('button', { onclick: async () => { try { await wd.bnet.refresh(); toast('Characters updated.'); } catch (e) { toast(e.message, true); } renderBnet(box); } }, 'Refresh characters'),
    h('button', { onclick: async () => { await wd.bnet.signOut(); renderBnet(box); toast('Signed out of Battle.net.'); } }, 'Sign out')));
}
function applyTheme(t) {
  document.body.classList.remove('th-wow', 'th-dark', 'th-light', 'th-blue');
  document.body.classList.add('th-' + t);
  const m = { wow: 'wowwow', dark: 'wowdev', light: 'wowlight', blue: 'wowlight' }[t] || 'wowwow';
  try { monaco.editor.setTheme(m); } catch (e) { void e; }
}
async function switchFlavor(product) { if (S.settings.wowRoot && product && product !== S.settings.product) await connect(S.settings.wowRoot, product); }
async function fillFlavors() {
  const sel = $('#flavorSel'); if (!sel) return;
  sel.innerHTML = '';
  if (!S.settings.wowRoot) { sel.append(h('option', { value: '' }, 'No game')); return; }
  const fl = await safe(() => wd.wow.flavors(S.settings.wowRoot)) || [];
  for (const f of fl) sel.append(h('option', { value: f.product, selected: f.product === S.settings.product }, (f.folder || f.product)));
}

function showPanel(p, force) {
  const side = $('#side');
  if (!force && S.panel === p && !side.classList.contains('hidden') && p !== 'settings') { side.classList.add('hidden'); S.panel = null; }
  else { side.classList.remove('hidden'); S.panel = p; }
  document.querySelectorAll('#activity .act').forEach(a => a.classList.toggle('on', a.dataset.p === S.panel));
  renderSide();
  try { VSC.sideShown(!side.classList.contains('hidden')); } catch (e) { void e; }
}

function renderSide() {
  const side = $('#side');
  side.innerHTML = '';
  if (!S.panel) return;
  const ext = S.panels && S.panels.get(S.panel);
  if (ext) { side.append(h('div', { class: 'ph' }, h('span', {}, ext.title))); const body = h('div', { class: 'extpanel' }); side.append(body); try { ext.render(body); } catch (e) { body.append(h('div', { class: 'empty' }, e.message)); } return; }
  const fn = ({ files: VSC.renderExplorer, git: VS && VS.renderGitChanges, gitrepo: VS && VS.renderGitRepo, tools: renderToolbox, tex: renderTextures, api: renderApi, settings: renderSettings })[S.panel];
  if (fn) fn(side);
}

const wfKey = e => ({ lua: 'lua', xml: 'xml', toc: 'toc', txt: 'txt', md: 'md', json: 'json', ttf: 'font', otf: 'font', ogg: 'sound', mp3: 'sound', wav: 'sound' })[e] || 'txt';
const wimg = k => '<img src="' + WF[k] + '">';
function fileKind(n) {
  if (n.dir) return 'Folder';
  return ({ lua: 'Lua script', xml: 'XML frame file', toc: 'Addon table of contents', json: 'JSON data', md: 'Markdown text', txt: 'Text file', ttf: 'Font', otf: 'Font', ogg: 'Sound', mp3: 'Sound', wav: 'Sound', blp: 'Texture', tga: 'Texture', png: 'Image', jpg: 'Image' })[ext(n.name)] || 'File';
}
function fileIcon(n) {
  if (n.dir) return h('span', { class: 'ficon dir wi', html: wimg(S.expanded.has(n.path) ? 'diropen' : 'dir') });
  const e = ext(n.name);
  return h('span', { class: 'ficon wi', html: wimg(n.kind === 'media' ? 'media' : wfKey(e)) });
}

function renderExplorer(side) {
  side.append(h('div', { class: 'panel-title' }, h('span', { class: 'grow' }, S.project ? base(S.project) : 'Explorer'),
    S.project && h('button', { class: 'ib', title: 'New file', onclick: () => newFileIn(S.project) }, '+ File'),
    S.project && h('button', { class: 'ib', title: 'New folder', onclick: () => newFolderIn(S.project) }, '+ Folder'),
    S.project && h('button', { class: 'ib', title: 'Refresh', onclick: refreshTree }, '⟳')));
  const body = h('div', { class: 'panel-body tree' });
  side.append(body);
  if (!S.tree) { body.append(h('div', { class: 'empty' }, 'Open an addon folder or create a new addon.', h('div', { class: 'btnrow', style: 'justify-content:center' }, h('button', { class: 'primary', onclick: newAddon }, 'New Addon'), h('button', { onclick: openAddon }, 'Open Addon')))); return; }
  const walk = (nodes, depth) => {
    for (const n of nodes) {
      body.append(h('div', { class: 'row' + (S.active === n.path ? ' sel' : ''), style: 'padding-left:' + (8 + depth * 12) + 'px', title: n.name + '\n' + n.path, 'data-tt-sub': fileKind(n),
        onclick: () => { if (n.dir) { S.expanded.has(n.path) ? S.expanded.delete(n.path) : S.expanded.add(n.path); renderSide(); } else openFile(n.path); },
        oncontextmenu: e => fileMenu(e, n) },
        fileIcon(n), h('span', { class: 'nm' }, n.name), S.files.get(n.path) && S.files.get(n.path).dirty ? h('span', { class: 'dirty' }, '●') : null));
      if (n.dir && S.expanded.has(n.path)) walk(n.children, depth + 1);
    }
  };
  walk(S.tree.children, 0);
}

function fileMenu(e, n) {
  const dir = n.dir ? n.path : n.path.replace(/[\\/][^\\/]+$/, '');
  ctxMenu(e, [['New File…', () => newFileIn(dir)], ['New Folder…', () => newFolderIn(dir)], '-', ['Rename…', () => renamePath(n)], ['Delete', () => deletePath(n)], '-', ['Show in File Explorer', () => wd.project.reveal(n.path)]]);
}

async function refreshTree() { if (S.project) { S.tree = await safe(() => wd.project.tree(S.project, !!S.seShowAll)); if (VS) await VS.refreshGit(); renderSide(); } }

async function newFileIn(dir) {
  const n = await ask('New file', 'File name (.lua, .xml or .toc)', 'NewFile.lua');
  if (!n) return;
  const text = /\.xml$/i.test(n) ? '<?xml version="1.0" encoding="UTF-8"?>\r\n' + UI_HEADER + '\r\n</Ui>\r\n' : '';
  const f = await safe(() => wd.project.newFile(dir, n, text));
  if (f) { await refreshTree(); await openFile(f); offerTocAdd(f); }
}
async function offerTocAdd(f) {
  if (!/\.(lua|xml)$/i.test(f)) return;
  const toc = findToc(); if (!toc) return;
  const rel = f.slice(S.project.length + 1);
  const fm = S.files.get(toc);
  const text = fm ? fm.model.getValue() : await wd.project.read(toc);
  if (text.split(/\r?\n/).some(l => l.trim().toLowerCase() === rel.toLowerCase())) return;
  const nt = text.replace(/\s*$/, '') + '\r\n' + rel + '\r\n';
  if (fm) fm.model.setValue(nt); else await wd.project.write(toc, nt);
  if (fm && !fm.dirty) await saveFile(toc); else if (fm) await saveFile(toc);
  toast('Added ' + rel + ' to ' + base(toc));
}
function findToc() {
  if (!S.tree) return null;
  const tocs = S.tree.children.filter(n => !n.dir && /\.toc$/i.test(n.name));
  return (tocs.find(n => n.name.toLowerCase() === base(S.project).toLowerCase() + '.toc') || tocs[0] || {}).path || null;
}
async function newFolderIn(dir) { const n = await ask('New folder', 'Folder name', 'media'); if (n && await safe(() => wd.project.newFolder(dir, n))) refreshTree(); }
async function renamePath(n) {
  const nn = await ask('Rename', 'New name', n.name);
  if (!nn || nn === n.name) return;
  if (await safe(() => wd.project.rename(n.path, nn))) { for (const p of S.tabs.slice()) if (p === n.path || p.startsWith(n.path + '\\')) await closeTab(p, true); refreshTree(); }
}
async function deletePath(n) {
  const ok = await modal('Delete', [h('div', {}, 'Delete ' + n.name + (n.dir ? ' and everything in it' : '') + '?')], [{ label: 'Cancel', value: false }, { label: 'Delete', cls: 'danger', value: true }]);
  if (!ok) return;
  if (await safe(() => wd.project.delete(n.path))) { for (const p of S.tabs.slice()) if (p === n.path || p.startsWith(n.path + '\\')) await closeTab(p, true); refreshTree(); }
}

async function openProject(dir, opts) {
  for (const p of S.tabs.slice()) await closeTab(p, true);
  S.project = dir;
  S.expanded = new Set();
  S.tree = await safe(() => wd.project.tree(dir, !!S.seShowAll));
  if (!S.tree) return;
  S.git = null; S.seOpen = new Set(); S.seSel = null; S.repoSel = null;
  if (VS) { VS.updateTitle(); VS.refreshGit(); }
  S.settings.recent = [dir, ...(S.settings.recent || []).filter(x => x !== dir)].slice(0, 8);
  S.settings.lastProject = dir;
  wd.settings.set({ recent: S.settings.recent, lastProject: dir });
  $('#st-proj').textContent = base(dir);
  if (S.data) { S.data.localDir = dir; S.data.addonName = base(dir); }
  await indexProjectXml();
  if (S.dcol) stopLive(S.dcol);
  S.dcol = null;
  if (S.dcol) stopDesignRun(S.dcol);
  S.dcol = null;
  await openDesigner(null, { quiet: true });
  dcol().on = true;
  if (opts && opts.restore) { if (S.panel === 'files') renderSide(); renderWelcome(); layoutDesigner(true); return; }
  if (S.panel !== 'files') showPanel('files', true); else renderSide();
  const toc = findToc();
  const xml = S.tree.children.find(n => !n.dir && /\.xml$/i.test(n.name));
  const lua = S.tree.children.find(n => !n.dir && /\.lua$/i.test(n.name));
  if (lua) await openFile(lua.path);
  if (toc) await openFile(toc);
  renderWelcome();
  layoutDesigner(true);
}

async function indexProjectXml() {
  if (!S.data || !S.tree) return;
  mctx.localTemplates = new Set();
  const walk = async nodes => {
    for (const n of nodes) {
      if (n.dir) { await walk(n.children); continue; }
      if (!/\.xml$/i.test(n.name)) continue;
      const t = S.files.get(n.path) ? S.files.get(n.path).model.getValue() : await wd.project.read(n.path).catch(() => '');
      S.data.addXml(t, n.path, 10);
      for (const m of t.matchAll(/<\w+[^>]*\bvirtual="true"[^>]*>/g)) { const nm = /\bname="([^"]+)"/.exec(m[0]); if (nm) mctx.localTemplates.add(nm[1].toLowerCase()); }
    }
  };
  await walk(S.tree.children);
}

async function openAddon() {
  const dir = await safe(() => wd.project.pickFolder());
  if (dir) openProject(dir);
}

const LANG = { lua: 'lua', xml: 'xml', toc: 'toc' };

async function openFile(p, opts) {
  if (!(await loadFile(p))) return;
  if (!S.tabs.includes(p)) S.tabs.push(p);
  const f = S.files.get(p);
  if (opts && opts.view === 'design' && f && f.model && ext(p) === 'xml') return openDesigner(p);
  activate(p);
}

async function loadFile(p) {
  if (!S.files.has(p)) {
    const e = ext(p);
    if (!LANG[e]) S.files.set(p, { media: true });
    else {
      const text = await safe(() => wd.project.read(p), 'Open'); if (text == null) return false;
      const model = monaco.editor.createModel(text, LANG[e], monaco.Uri.file(p));
      const f = { model, saved: model.getAlternativeVersionId(), dirty: false, view: 'code' };
      model.onDidChangeContent(() => {
        const d = model.getAlternativeVersionId() !== f.saved;
        if (d !== f.dirty) { f.dirty = d; renderTabs(); if (S.panel === 'files') renderSide(); }
        VSC.modelChanged(p);
        clearTimeout(f.lt); f.lt = setTimeout(() => lint(model), 400);
        if (e === 'xml' && !f.fromDesigner && designTarget() === p) { clearTimeout(f.dt); f.dt = setTimeout(() => { S.designer.setText(model.getValue()); renderProps(S.designer.selected); }, 300); }
      });
      lint(model);
      S.files.set(p, f);
    }
  }
  return true;
}

function activate(p) {
  if (VS && p) VS.navPush(p, S.active);
  S.active = p;
  const f = p && S.files.get(p);
  const wa = $('#workarea');
  $('#welcome').style.display = p ? 'none' : 'flex';
  $('#media-view').style.display = f && f.media ? 'flex' : 'none';
  $('#page-view').style.display = f && f.page ? 'block' : 'none';
  if (!p && designerTab() && designerTab().live) { S.editor.setModel(null); renderTabs(); layoutDesigner(); return; }
  if (!p) { S.editor.setModel(null); wa.className = 'code'; $('#viewbar').classList.add('hidden'); $('#inspector').classList.remove('on'); renderTabs(); renderWelcome(); return; }
  if (f.page) {
    wa.className = 'page'; $('#viewbar').classList.add('hidden'); $('#inspector').classList.remove('on');
    if (f.host !== $('#page-view').firstChild) { $('#page-view').innerHTML = ''; $('#page-view').append(f.host); }
    if (f.onShow) f.onShow();
  } else if (f.media) {
    const mv = $('#media-view'); mv.innerHTML = '';
    mv.append(h('img', { src: 'wowtex://local/' + encodeURIComponent(p) }), h('div', { style: 'color:#9d9d9d' }, base(p) + '. Use it in XML as ' + texPathFor(p)));
    wa.className = 'code'; $('#viewbar').classList.add('hidden'); $('#inspector').classList.remove('on');
  } else {
    S.editor.setModel(f.model);
    $('#st-lang').textContent = { lua: 'Lua', xml: 'WoW XML', toc: 'TOC' }[f.model.getLanguageId()];
    layoutDesigner();
  }
  renderTabs();
  if (S.panel === 'files') renderSide();
  VSC.activeChanged();
}

function texPathFor(p) {
  const rel = p.slice(S.project.length + 1).replace(/\.(tga|blp|png|jpg)$/i, '');
  return 'Interface\\AddOns\\' + base(S.project) + '\\' + rel;
}

function renderTabs() {
  const t = $('#tabs'); t.innerHTML = '';
  for (const p of S.tabs) {
    const f = S.files.get(p) || {};
    const e = ext(p);
    t.append(h('div', { class: 'tab' + (p === S.active ? ' on' : '') + (f.dirty ? ' dirty' : ''), title: p, onclick: () => activate(p), onauxclick: ev => { if (ev.button === 1) closeTab(p); } },
      f.page ? h('span', { class: 'ficon gh', html: f.icon || '' }) : h('span', { class: 'ficon wi', html: wimg(LANG[e] ? wfKey(e) : 'media') }), f.page ? f.title : base(p),
      h('span', { class: 'x', onclick: ev => { ev.stopPropagation(); closeTab(p); } })));
  }
}

async function closeTab(p, force) {
  const f = S.files.get(p);
  const held = designerHolds(p);
  if (f && f.dirty && !force && held) {
    const r = await modal('Unsaved changes', [h('div', {}, 'Save changes to ' + base(p) + '?')], [{ label: 'Cancel', value: 'c' }, { label: "Don't Save", value: 'n' }, { label: 'Save', cls: 'primary', value: 's' }]);
    if (r === 'c' || r == null) return;
    if (r === 's') await saveFile(p);
    if (r === 'n') { const t = await wd.project.read(p).catch(() => null); if (t != null) { f.model.setValue(t); f.saved = f.model.getAlternativeVersionId(); f.dirty = false; } }
  }
  if (held) { const i = S.tabs.indexOf(p); if (i >= 0) { S.tabs.splice(i, 1); if (S.active === p) activate(S.tabs[Math.min(i, S.tabs.length - 1)] || null); } renderTabs(); return; }
  if (f && f.dirty && !force) {
    const r = await modal('Unsaved changes', [h('div', {}, 'Save changes to ' + base(p) + '?')], [{ label: 'Cancel', value: 'c' }, { label: "Don't Save", value: 'n' }, { label: 'Save', cls: 'primary', value: 's' }]);
    if (r === 'c' || r == null) return;
    if (r === 's') await saveFile(p);
  }
  if (f && f.onClose) { try { f.onClose(); } catch (e) { console.error(e); } }
  const i = S.tabs.indexOf(p);
  if (i < 0) { S.files.delete(p); return; }
  S.tabs.splice(i, 1);
  if (S.active === p) activate(S.tabs[Math.min(i, S.tabs.length - 1)] || null);
  if (f && f.model) f.model.dispose();
  if (f && f.host) f.host.remove();
  S.files.delete(p);
  renderTabs();
}

async function saveFile(p) {
  const f = p && S.files.get(p);
  if (!f || f.media || f.page) return;
  if (await safe(() => wd.project.write(p, f.model.getValue()), 'Save')) {
    f.saved = f.model.getAlternativeVersionId(); f.dirty = false; renderTabs(); if (S.panel === 'files') renderSide();
    if (/\.xml$/i.test(p) && S.data) S.data.addXml(f.model.getValue(), p, 10);
    if (VS && !S.savingAll) VS.refreshGit();
    window.dispatchEvent(new CustomEvent('wd:saved', { detail: p }));
  }
}
async function saveAll() { S.savingAll = true; try { for (const [p, f] of [...S.files]) if (f && f.model && f.dirty) await saveFile(p); } finally { S.savingAll = false; } if (VS) VS.refreshGit(); }

function designerChanged(text) {
  const t = designTarget();
  const f = t && S.files.get(t);
  if (!f || !f.model) return;
  f.fromDesigner = true;
  f.model.pushEditOperations([], [{ range: f.model.getFullModelRange(), text }], () => null);
  f.fromDesigner = false;
  renderTabs();
}

const CTXREF = {};
function dcol() { if (!S.dcol) S.dcol = { on: S.settings.designerOn !== false, target: null, live: false }; return S.dcol; }
function designerTab() { const c = dcol(); return S.project && c.on ? c : null; }
function designTarget() { const c = designerTab(); return c ? c.target : null; }
function designerHolds(p) { const c = designerTab(); return !!(c && c.target === p); }
function projectXmls() {
  const out = [];
  const w = ns => ns.forEach(n => n.dir ? w(n.children) : /\.xml$/i.test(n.name) && out.push(n.path));
  if (S.tree) w(S.tree.children);
  return out;
}
const FRAME_RE = /<(Frame|Button|CheckButton|StatusBar|Slider|EditBox|ScrollFrame|GameTooltip|Cooldown|Model|PlayerModel|MessageFrame|SimpleHTML)\b/g;
async function pickDesignTarget() {
  let best = null, bestN = -1;
  for (const p of projectXmls()) {
    const t = S.files.get(p) && S.files.get(p).model ? S.files.get(p).model.getValue() : await wd.project.read(p).catch(() => '');
    const n = (String(t).match(FRAME_RE) || []).length;
    if (n > bestN) { best = p; bestN = n; }
  }
  return best;
}
async function setDesignTarget(c, p) {
  const old = c.target;
  if (p && !(await loadFile(p))) p = null;
  c.target = p || null;
  if (old && old !== c.target && !S.tabs.includes(old)) { const of = S.files.get(old); if (of && !of.dirty) { if (of.model) of.model.dispose(); S.files.delete(old); } }
  S.designer.selected = null;
}
async function openDesigner(target, opts) {
  if (!S.project) { toast('Open an addon folder first.'); return; }
  const c = dcol();
  c.on = true; wd.settings.set({ designerOn: true });
  if (target) await setDesignTarget(c, target);
  else if (c.target && !S.files.get(c.target)) await setDesignTarget(c, null);
  if (!(opts && opts.quiet)) layoutDesigner(true);
}
function closeDesignerCol() {
  const c = dcol();
  stopLive(c); stopDesignRun(c); c.on = false; wd.settings.set({ designerOn: false });
  layoutDesigner();
}
function layoutDesigner(reload) {
  const p = S.active, f = p && S.files.get(p);
  const wa = $('#workarea');
  const c = designerTab();
  const noCode = !f || f.page || f.media;
  const dv = inDesignView(c);
  if (c && !dv && c.dView) stopDesignRun(c);
  if (noCode && !(c && (c.live || dv))) { if (/live/.test(wa.className)) { activate(S.active); return; } renderViewbar(); return; }
  if (noCode) { $('#welcome').style.display = 'none'; $('#media-view').style.display = 'none'; $('#page-view').style.display = 'none'; }
  wa.className = c ? (c.live || dv ? (noCode ? 'live liveonly' : 'live') : 'split') : 'code';
  $('#inspector').classList.toggle('on', !!c && !c.live);
  if (c) {
    if (c.live && c.runHost && c.runHost.parentNode !== $('#live-host')) { $('#live-host').innerHTML = ''; $('#live-host').append(c.runHost); }
    if (dv) { if (!c.dHost) startDesignRun(c); else if (c.dHost.parentNode !== $('#live-host')) { $('#live-host').innerHTML = ''; $('#live-host').append(c.dHost); } }
    if (!c.live && !dv && (reload || S.designer.shownFor !== c.target)) {
      const tf = c.target && S.files.get(c.target);
      S.designer.shownFor = c.target;
      S.designer.setText(tf && tf.model ? tf.model.getValue() : '<Ui></Ui>');
      renderProps(S.designer.selected);
    }
    if (!c.live && !dv) setTimeout(() => S.designer.draw(), 0);
  }
  renderViewbar();
}
function inDesignView(c) { return !!(c && c.on && S.project && !c.live && !c.target); }
async function startDesignRun(c) {
  stopDesignRun(c);
  const tok = c.dTok;
  c.dHost = h('div', { class: 'live-run' });
  $('#live-host').innerHTML = ''; $('#live-host').append(c.dHost);
  let v = null;
  try { v = await runAddonTab(CTXREF.ctx, { host: c.dHost, design: true, onSelect: fr => { S.designSel = fr; if (fr) S.designSelKey = runLabel(fr); renderRunProps(fr); renderRunHier(c.dView || null); }, onContext: (fr, e) => runCtxMenu(c.dView, fr, e),
    onLoaded: vv => { c.dView = vv; learnFrom(vv); const k = S.designSelKey; const r = k ? [...vv.rt.regs.values()].find(x => vv.isOwn(x) && runLabel(x) === k) : null; if (r) vv.select(r); else { S.designSel = null; renderRunProps(null); } renderRunHier(vv); } }); } catch (e) { console.error(e); toast('Design view could not load the addon: ' + e.message, true); }
  if (tok !== c.dTok) { if (v) v.dispose(); return; }
  c.dView = v || null;
}
function stopDesignRun(c) {
  c.dTok = (c.dTok || 0) + 1;
  if (c.dView) { try { c.dView.dispose(); } catch (e) { console.error(e); } }
  c.dView = null;
  if (c.dHost) c.dHost.remove();
  c.dHost = null;
}
let designReloadT = null;
window.addEventListener('wd:saved', () => {
  const c = designerTab();
  if (!inDesignView(c)) return;
  clearTimeout(designReloadT);
  designReloadT = setTimeout(() => { if (inDesignView(designerTab())) { stopDesignRun(c); layoutDesigner(); } }, 300);
});
function stopLive(c) {
  if (c.runView) { try { c.runView.dispose(); } catch (e) { console.error(e); } }
  c.runView = null; c.live = false;
  if (c.runHost) c.runHost.remove();
  c.runHost = null;
  $('#live-host').innerHTML = '';
  updatePreviewBtn(c);
}
async function livePreview() {
  if (!S.project) { toast('Open an addon folder first.'); return; }
  let c = designerTab();
  if (!c) { await openDesigner(); c = designerTab(); if (!c) return; }
  if (c.live) { stopLive(c); layoutDesigner(true); return; }
  await saveAll();
  c.live = true;
  c.runHost = h('div', { class: 'live-run' });
  layoutDesigner();
  let v = null;
  try { v = await runAddonTab(CTXREF.ctx, { host: c.runHost }); } catch (e) { console.error(e); toast('Live Preview failed: ' + e.message, true); }
  if (!v) { stopLive(c); layoutDesigner(true); return; }
  c.runView = v;
  renderViewbar();
}
function renderViewbar() {
  const vb = $('#viewbar');
  const c = designerTab();
  updatePreviewBtn(c);
  if (!c || c.live) { vb.classList.add('hidden'); return; }
  vb.classList.remove('hidden'); vb.innerHTML = '';
  const d = S.designer;
  const xmls = projectXmls();
  const rel = p => p.slice((S.project || '').length + 1);
  const row = (label, ...kids) => h('div', { class: 'vbrow' }, h('span', { class: 'vbl' }, label), ...kids);
  const full = 'flex:1;min-width:0;width:auto;max-width:none';
  vb.append(h('div', { class: 'vbhead' }, h('b', { class: 'vbt' }, 'Designer'), h('div', { style: 'flex:1' }),
    h('button', { class: 'ib', title: 'Close the designer (View > Designer opens it again)', onclick: () => closeDesignerCol() }, '\u2715')));
  vb.append(row('File', h('select', { style: full, title: 'Show the whole addon, or design one XML file', onchange: async e => { await setDesignTarget(c, e.target.value || null); layoutDesigner(true); } },
      h('option', { value: '', selected: !c.target }, 'Whole addon'), ...xmls.map(p => h('option', { value: p, selected: p === c.target }, rel(p)))),
    h('button', { title: 'Open this file in the code editor', disabled: !c.target, onclick: () => c.target && openFile(c.target) }, 'View Code')));
  if (!c.target) return;
  vb.append(row('Screen', h('select', { style: full, onchange: e => { d.res = e.target.value.split('x').map(Number); d.zoom = 0; wd.settings.set({ res: e.target.value }); d.draw(); } },
    RESOLUTIONS.map(([w, hh]) => h('option', { value: w + 'x' + hh, selected: d.res[0] === w && d.res[1] === hh }, w + ' \u00d7 ' + hh)))));
  const sv = h('span', { style: 'width:38px;text-align:right;color:#9d9d9d' }, d.uiScale.toFixed(2));
  vb.append(row('UI scale', h('input', { type: 'range', min: '0.64', max: '1.15', step: '0.01', value: String(d.uiScale), style: full, oninput: e => { d.uiScale = +e.target.value; sv.textContent = d.uiScale.toFixed(2); d.draw(); }, onchange: () => wd.settings.set({ uiScale: d.uiScale }) }), sv));
  vb.append(row('Zoom', h('button', { onclick: () => { d.zoom = 0; d.panX = d.panY = 0; d.draw(); } }, 'Fit'), h('button', { onclick: () => { d.zoom = 1; d.panX = d.panY = 0; d.draw(); } }, '100%'), h('div', { style: 'flex:1' }),
    h('label', { style: 'display:flex;gap:6px;align-items:center' }, h('input', { type: 'checkbox', checked: d.showHidden, onchange: e => { d.showHidden = e.target.checked; d.draw(); } }), 'Show hidden')));
}

function updatePreviewBtn(c) {
  const b = document.getElementById('lpbtn'); if (!b) return;
  const on = !!(c && c.live);
  b.classList.toggle('on', on); b.lastChild.textContent = on ? 'Stop Preview' : 'Live Preview';
}

function renderHier() {
  { const c = designerTab(); if (inDesignView(c)) { renderRunHier(c.dView); return; } }
  const el = $('#hier'); el.innerHTML = '';
  el.append(h('div', { class: 'panel-title' }, h('span', { class: 'grow' }, 'Hierarchy')));
  const items = S.designer.tree();
  if (!items.length) { el.append(h('div', { class: 'empty' }, 'Nothing yet. Add a Frame from the Toolbox.')); return; }
  for (const it of items) el.append(h('div', { class: 'row' + (it.el === S.designer.selected ? ' sel' : ''), style: 'padding-left:' + (8 + it.depth * 14) + 'px;' + (it.hidden ? 'opacity:.55' : ''), onclick: () => S.designer.select(it.el), oncontextmenu: e => ctxMenu(e, [['Duplicate', () => S.designer.duplicate(it.el)], ['Delete', () => S.designer.remove(it.el)]]) },
    h('span', { class: 'nm' }, it.label || '(unnamed)'), h('span', { class: 'ty' }, it.type + (it.inherits ? ' : ' + it.inherits : '') + (it.virtual ? ' (template)' : ''))));
}

const REGION_TAGS = ['Texture', 'FontString', 'MaskTexture', 'Line'];
const SPECIAL_TEX = ['NormalTexture', 'PushedTexture', 'HighlightTexture', 'DisabledTexture', 'CheckedTexture', 'DisabledCheckedTexture', 'ThumbTexture', 'BarTexture'];

function fld(label, input) { return h('div', { class: 'f' }, h('label', {}, label), input); }
function attrInput(el, name, opts = {}) {
  const inp = h('input', { value: el.getAttribute(name) || '', placeholder: opts.ph || '', list: opts.list || null,
    onchange: e => { const v = e.target.value.trim(); if (v) el.setAttribute(name, v); else el.removeAttribute(name); S.designer.commit(); } });
  return inp;
}
function attrSelect(el, name, values, def) {
  const cur = el.getAttribute(name) || '';
  return h('select', { onchange: e => { const v = e.target.value; if (v) el.setAttribute(name, v); else el.removeAttribute(name); S.designer.commit(); } },
    h('option', { value: '' }, def ? '(default: ' + def + ')' : '(default)'), values.map(v => h('option', { value: v, selected: cur.toUpperCase() === v.toUpperCase() }, v)));
}
function attrCheck(el, name, label) {
  return h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: el.getAttribute(name) === 'true', onchange: e => { if (e.target.checked) el.setAttribute(name, 'true'); else el.removeAttribute(name); S.designer.commit(); } }), label);
}
function sizeOf(el) {
  const s = kid(el, 'Size'); if (!s) return ['', ''];
  const a = kid(s, 'AbsDimension') || s;
  return [a.getAttribute('x') || '', a.getAttribute('y') || ''];
}
function setSize(el, x, y) {
  const s = S.designer.ensure(el, 'Size');
  const abs = kid(s, 'AbsDimension');
  const t = abs || s;
  if (x !== '') t.setAttribute('x', x); else t.removeAttribute('x');
  if (y !== '') t.setAttribute('y', y); else t.removeAttribute('y');
  if (!t.attributes.length && !abs) el.removeChild(s);
  S.designer.commit();
}

function templateList() {
  let dl = $('#dl-templates');
  if (!dl && S.data) {
    dl = h('datalist', { id: 'dl-templates' });
    for (const [k, t] of S.data.templates) if (t.el.getAttribute('virtual') === 'true') dl.append(h('option', { value: t.el.getAttribute('name') }));
    const fl = h('datalist', { id: 'dl-fonts' });
    for (const [, f] of S.data.fonts) fl.append(h('option', { value: f.el.getAttribute('name') }));
    document.body.append(dl, fl);
  }
  return 'dl-templates';
}

function anchorEditor(el) {
  const box = h('div', { class: 'anchors' });
  const A = kid(el, 'Anchors');
  const list = A ? kids(A, 'Anchor') : [];
  list.forEach(a => {
    const off = kid(a, 'Offset'); const abs = off ? (kid(off, 'AbsDimension') || off) : a;
    const rel = a.getAttribute('relativeKey') || a.getAttribute('relativeTo') || '';
    const relInp = h('input', { value: rel, placeholder: '$parent', title: 'Relative to: $parent, $parent.Key or a frame name', onchange: e => {
      const v = e.target.value.trim(); a.removeAttribute('relativeKey'); a.removeAttribute('relativeTo');
      if (v) a.setAttribute(v.startsWith('$') ? 'relativeKey' : 'relativeTo', v); S.designer.commit(); } });
    const num = (k) => h('input', { type: 'number', value: abs.getAttribute(k) || '0', style: 'width:56px', onchange: e => {
      const x = k === 'x' ? e.target.value : (abs.getAttribute('x') || 0), y = k === 'y' ? e.target.value : (abs.getAttribute('y') || 0);
      S.designer.setOffset(a, +x, +y); S.designer.commit(); } });
    box.append(h('div', { class: 'anchor' },
      attrSelect(a, 'point', POINTS), h('span', {}, 'to'), relInp, attrSelect(a, 'relativePoint', POINTS, 'same'),
      h('span', {}, 'x'), num('x'), h('span', {}, 'y'), num('y'),
      h('button', { class: 'ib', title: 'Remove anchor', onclick: () => { A.removeChild(a); if (!A.children.length) el.removeChild(A); S.designer.commit(); } }, '✕')));
  });
  box.append(h('div', { class: 'btnrow' },
    h('button', { onclick: () => { const AA = S.designer.ensure(el, 'Anchors'); const n = S.designer.doc.createElement('Anchor'); n.setAttribute('point', list.length ? 'BOTTOMRIGHT' : 'CENTER'); AA.appendChild(n); S.designer.commit(); } }, '+ Anchor'),
    h('button', { title: 'Stretch to fill the parent', onclick: () => { const old = kid(el, 'Anchors'); if (old) el.removeChild(old); const s = kid(el, 'Size'); if (s) el.removeChild(s); el.setAttribute('setAllPoints', 'true'); S.designer.commit(); } }, 'Fill Parent')));
  return box;
}

const MODEL_TAGS = ['PlayerModel', 'DressUpModel', 'CinematicModel', 'TabardModel'];
const PG = { mode: 'cat', tab: 'props', q: '', sel: null, open: new Set(['Size', 'Color', 'Anchors']), closedCats: new Set() };

function pgCommit() { S.designer.commit(); }
function setAttr(el, n, v) { if (v === '' || v == null) el.removeAttribute(n); else el.setAttribute(n, v); }
function boolAttr(el, n, def) { const v = el.getAttribute(n); return v == null ? !!def : v === 'true'; }

function baseTag(el) {
  let t = el.tagName;
  if (S.data && !FRAME_LIKE.includes(t)) { const tp = S.data.template(el.getAttribute('inherits') || ''); if (tp && FRAME_LIKE.includes(tp.tagName)) t = tp.tagName; }
  return t;
}
const FRAME_LIKE = ['Frame', 'Button', 'CheckButton', 'EditBox', 'Slider', 'StatusBar', 'ScrollFrame', 'Cooldown', 'GameTooltip', 'MessageFrame', 'ScrollingMessageFrame', 'SimpleHTML', 'ModelScene', 'PlayerModel', 'DressUpModel', 'CinematicModel', 'TabardModel', 'Model', 'DropdownButton', 'EventFrame', 'ColorSelect'];

function propDefs(el) {
  const tag = el.tagName, bt = baseTag(el);
  const isText = tag === 'FontString' || tag === 'ButtonText';
  const isRegion = REGION_TAGS.includes(tag) || SPECIAL_TEX.includes(tag) || tag === 'ButtonText';
  const isTex = isRegion && !isText;
  const isTop = el.parentElement === S.designer.doc.documentElement;
  const P = [];
  const A = (cat, name, attr, kind, desc, extra = {}) => P.push({ cat, name, kind, desc, attr, ...extra,
    get: extra.get || (() => kind === 'bool' ? boolAttr(el, attr, extra.def) : (el.getAttribute(attr) || '')),
    set: extra.set || (v => { if (kind === 'bool') { if (v === !!extra.def) el.removeAttribute(attr); else el.setAttribute(attr, v ? 'true' : 'false'); } else setAttr(el, attr, v); pgCommit(); }),
    isDefault: extra.isDefault || (() => el.getAttribute(attr) == null) });

  A('Design', '(Name)', 'name', 'text', 'The global name of this object. Lua code can reach it by this name.');
  if (!isTop) A('Design', 'ParentKey', 'parentKey', 'text', 'The key this object is stored under on its parent, so Lua can use self:GetParent().Key.');
  A('Design', 'Inherits', 'inherits', isText ? 'font' : 'template', isText ? 'The font object this text uses, for example GameFontNormal.' : 'The Blizzard or addon template this object is built from.');
  if (!isRegion) A('Design', 'Mixin', 'mixin', 'text', 'Lua mixin tables copied into this object when it is created.');
  if (isTop) A('Design', 'Virtual', 'virtual', 'bool', 'Makes this a template that other objects can inherit instead of a real object.');
  if (isTop && !isRegion) A('Design', 'Parent', 'parent', 'text', 'The frame this object is parented to. Defaults to UIParent.', { ph: 'UIParent' });

  if (el.getAttribute('setAllPoints') !== 'true') {
    const [sx, sy] = sizeOf(el);
    P.push({ cat: 'Layout', name: 'Size', kind: 'size', desc: 'The width and height of this object in UI units.', get: () => (sx || '0') + ', ' + (sy || '0'), isDefault: () => !kid(el, 'Size'),
      sub: [
        { name: 'Width', kind: 'num', desc: 'The width in UI units.', get: () => sx, set: v => setSize(el, v, sizeOf(el)[1]), isDefault: () => !sx },
        { name: 'Height', kind: 'num', desc: 'The height in UI units.', get: () => sy, set: v => setSize(el, sizeOf(el)[0], v), isDefault: () => !sy }] });
    const AN = kid(el, 'Anchors'), list = AN ? kids(AN, 'Anchor') : [];
    P.push({ cat: 'Layout', name: 'Anchors', kind: 'coll', desc: 'Where this object is attached. Each anchor ties one of its points to a point on another frame.', get: () => '(Collection) ' + list.length, isDefault: () => !list.length,
      add: () => { const AA = S.designer.ensure(el, 'Anchors'); const n = S.designer.doc.createElement('Anchor'); n.setAttribute('point', list.length ? 'BOTTOMRIGHT' : 'CENTER'); AA.appendChild(n); pgCommit(); },
      sub: list.map((a, i) => {
        const off = kid(a, 'Offset'); const abs = off ? (kid(off, 'AbsDimension') || off) : a;
        const rel = () => a.getAttribute('relativeKey') || a.getAttribute('relativeTo') || '';
        return { name: 'Anchor ' + (i + 1), kind: 'group', desc: 'One anchor point.', get: () => (a.getAttribute('point') || 'TOPLEFT') + ' → ' + (rel() || '$parent') + ' ' + (a.getAttribute('relativePoint') || a.getAttribute('point') || 'TOPLEFT'), isDefault: () => false,
          del: () => { AN.removeChild(a); if (!AN.children.length) el.removeChild(AN); pgCommit(); },
          sub: [
            { name: 'Point', kind: 'enum', values: POINTS, desc: 'The point on this object.', get: () => (a.getAttribute('point') || 'TOPLEFT').toUpperCase(), set: v => { a.setAttribute('point', v); pgCommit(); }, isDefault: () => false },
            { name: 'RelativeTo', kind: 'text', ph: '$parent', desc: 'The frame to attach to: $parent, $parent.Key or a global frame name.', get: rel, set: v => { a.removeAttribute('relativeKey'); a.removeAttribute('relativeTo'); if (v) a.setAttribute(v.startsWith('$') ? 'relativeKey' : 'relativeTo', v); pgCommit(); }, isDefault: () => !rel() },
            { name: 'RelativePoint', kind: 'enum', values: POINTS, def: 'same as Point', desc: 'The point on the other frame.', get: () => (a.getAttribute('relativePoint') || '').toUpperCase(), set: v => { setAttr(a, 'relativePoint', v); pgCommit(); }, isDefault: () => !a.getAttribute('relativePoint') },
            { name: 'X', kind: 'num', desc: 'Horizontal offset in UI units.', get: () => abs.getAttribute('x') || '0', set: v => { S.designer.setOffset(a, +v || 0, +(abs.getAttribute('y') || 0)); pgCommit(); }, isDefault: () => !+(abs.getAttribute('x') || 0) },
            { name: 'Y', kind: 'num', desc: 'Vertical offset in UI units. Positive is up.', get: () => abs.getAttribute('y') || '0', set: v => { S.designer.setOffset(a, +(abs.getAttribute('x') || 0), +v || 0); pgCommit(); }, isDefault: () => !+(abs.getAttribute('y') || 0) }] };
      }) });
  }
  A('Layout', 'SetAllPoints', 'setAllPoints', 'bool', 'Stretches this object to fill its parent.', { set: v => { if (v) { const o = kid(el, 'Anchors'); if (o) el.removeChild(o); const s = kid(el, 'Size'); if (s) el.removeChild(s); el.setAttribute('setAllPoints', 'true'); } else el.removeAttribute('setAllPoints'); pgCommit(); } });
  if (!isRegion) A('Layout', 'Scale', 'scale', 'num', 'Scales this frame and everything inside it. 1 is normal size.');

  A('Appearance', 'Hidden', 'hidden', 'bool', 'Starts hidden. Call :Show() in Lua to show it.');
  A('Appearance', 'Alpha', 'alpha', 'num', 'Opacity from 0 (invisible) to 1 (solid).');
  if (!isRegion) {
    A('Appearance', 'FrameStrata', 'frameStrata', 'enum', 'The drawing band this frame sits in. Higher strata draw on top.', { values: STRATA, def: isTop ? 'MEDIUM' : 'parent' });
    A('Appearance', 'FrameLevel', 'frameLevel', 'num', 'The order inside the strata. Higher levels draw on top.');
    if (['Button', 'CheckButton', 'DropdownButton'].includes(bt)) A('Appearance', 'Text', 'text', 'text', 'The text shown on the button.');
  }
  if (isTex) {
    A('Appearance', 'Atlas', 'atlas', 'atlas', 'A named piece of a Blizzard texture sheet. Click … to pick one visually.');
    A('Appearance', 'File', 'file', 'file', 'A texture file path, for example Interface\\Icons\\INV_Misc_QuestionMark.');
    A('Appearance', 'UseAtlasSize', 'useAtlasSize', 'bool', 'Sizes the texture to the atlas\'s own size.');
    A('Appearance', 'AlphaMode', 'alphaMode', 'enum', 'How the texture blends with what is under it.', { values: ['BLEND', 'ADD', 'MOD', 'ALPHAKEY', 'DISABLE'], def: 'BLEND' });
    A('Appearance', 'Desaturated', 'desaturated', 'bool', 'Shows the texture in greyscale.');
    A('Appearance', 'HorizTile', 'horizTile', 'bool', 'Repeats the texture across instead of stretching it.');
    A('Appearance', 'VertTile', 'vertTile', 'bool', 'Repeats the texture down instead of stretching it.');
  }
  if (isText) {
    A('Appearance', 'Text', 'text', 'text', 'The text shown. Use a localization key or plain text.');
    A('Appearance', 'JustifyH', 'justifyH', 'enum', 'Horizontal alignment.', { values: ['LEFT', 'CENTER', 'RIGHT'], def: 'CENTER' });
    A('Appearance', 'JustifyV', 'justifyV', 'enum', 'Vertical alignment.', { values: ['TOP', 'MIDDLE', 'BOTTOM'], def: 'MIDDLE' });
    A('Appearance', 'WordWrap', 'wordwrap', 'bool', 'Wraps long text onto more lines.', { def: true });
    A('Appearance', 'MaxLines', 'maxLines', 'num', 'The most lines shown before the text is cut off.');
  }
  if (isRegion) {
    const c = kid(el, 'Color');
    const cv = k2 => c ? (c.getAttribute(k2) || '1') : '1';
    const setC = (k2, v) => { const n = S.designer.ensure(el, 'Color'); n.setAttribute(k2, v); pgCommit(); };
    P.push({ cat: 'Appearance', name: 'Color', kind: 'color', desc: 'Tints the texture or text. Values run from 0 to 1.', get: () => c ? ['r', 'g', 'b', 'a'].map(cv).join(', ') : '(none)', isDefault: () => !c,
      setHex: hx => { const n = S.designer.ensure(el, 'Color'); ['r', 'g', 'b'].forEach((k2, i) => n.setAttribute(k2, (parseInt(hx.slice(i * 2, i * 2 + 2), 16) / 255).toFixed(3).replace(/\.?0+$/, '') || '0')); if (!n.getAttribute('a')) n.setAttribute('a', '1'); pgCommit(); },
      hex: () => '#' + ['r', 'g', 'b'].map(k2 => Math.round(parseFloat(cv(k2)) * 255).toString(16).padStart(2, '0')).join(''),
      clear: c ? () => { el.removeChild(c); pgCommit(); } : null,
      sub: ['r', 'g', 'b', 'a'].map(k2 => ({ name: { r: 'Red', g: 'Green', b: 'Blue', a: 'Alpha' }[k2], kind: 'num', desc: 'From 0 to 1.', get: () => cv(k2), set: v => setC(k2, v), isDefault: () => !c })) });
    if (REGION_TAGS.includes(tag) && el.parentElement && el.parentElement.tagName === 'Layer')
      P.push({ cat: 'Appearance', name: 'DrawLayer', kind: 'enum', values: LAYERS, desc: 'The layer inside the frame. Later layers draw on top.', get: () => (el.parentElement.getAttribute('level') || 'ARTWORK').toUpperCase(), set: v => S.designer.moveToLayer(el, v), isDefault: () => false });
  }

  if (!isRegion) {
    A('Behavior', 'EnableMouse', 'enableMouse', 'bool', 'Lets this frame receive mouse clicks and hover.');
    A('Behavior', 'EnableKeyboard', 'enableKeyboard', 'bool', 'Lets this frame receive key presses.');
    A('Behavior', 'Movable', 'movable', 'bool', 'Lets Lua move this frame with :StartMoving().');
    A('Behavior', 'Resizable', 'resizable', 'bool', 'Lets Lua resize this frame with :StartSizing().');
    A('Behavior', 'ClampedToScreen', 'clampedToScreen', 'bool', 'Stops the frame from being dragged off screen.');
    A('Behavior', 'Toplevel', 'toplevel', 'bool', 'Raises the frame above others when clicked.');
    A('Behavior', 'ClipChildren', 'clipChildren', 'bool', 'Cuts off child frames that go outside this frame.');
    A('Behavior', 'DontSavePosition', 'dontSavePosition', 'bool', 'Stops the game from saving where the player moved it.');
  }
  if (bt === 'CheckButton') A('Behavior', 'Checked', 'checked', 'bool', 'Starts checked.');
  if (bt === 'EditBox') {
    A('Behavior', 'AutoFocus', 'autoFocus', 'bool', 'Grabs the keyboard as soon as it is shown.', { def: true });
    A('Behavior', 'MultiLine', 'multiLine', 'bool', 'Allows more than one line of text.');
    A('Behavior', 'Numeric', 'numeric', 'bool', 'Only allows digits.');
    A('Behavior', 'Password', 'password', 'bool', 'Hides the typed text.');
    A('Behavior', 'Letters', 'letters', 'num', 'The most characters allowed. 0 means no limit.');
    A('Behavior', 'HistoryLines', 'historyLines', 'num', 'How many entered lines the up arrow can recall.');
  }
  if (bt === 'Slider' || bt === 'StatusBar') {
    A('Data', 'MinValue', 'minValue', 'num', 'The lowest value.');
    A('Data', 'MaxValue', 'maxValue', 'num', 'The highest value.');
    A('Data', 'DefaultValue', 'defaultValue', 'num', 'The starting value.');
    if (bt === 'Slider') A('Data', 'ValueStep', 'valueStep', 'num', 'How much one step of the slider changes the value.');
    A('Appearance', 'Orientation', 'orientation', 'enum', 'Which way the bar or slider runs.', { values: ['HORIZONTAL', 'VERTICAL'], def: 'HORIZONTAL' });
  }
  if (bt === 'Cooldown') {
    A('Appearance', 'Reverse', 'reverse', 'bool', 'Runs the swipe the other way.');
    A('Appearance', 'DrawEdge', 'drawEdge', 'bool', 'Draws the bright edge line on the swipe.');
    A('Appearance', 'DrawBling', 'drawBling', 'bool', 'Flashes when the cooldown finishes.', { def: true });
    A('Appearance', 'DrawSwipe', 'drawSwipe', 'bool', 'Draws the dark swipe.', { def: true });
  }
  if (MODEL_TAGS.includes(bt)) {
    const kv = npcKV(el);
    P.push({ cat: 'Model', name: 'Creature', kind: 'npc', desc: 'The NPC shown in this model. Pick any creature from your game by name. Its ID is written for you and calls self:SetCreature when the frame is shown.', get: () => kv ? +kv.getAttribute('value') : 0, set: id => setNpc(el, id), isDefault: () => !kv });
  }
  return P;
}

function npcKV(el) { const K = kid(el, 'KeyValues'); return K ? kids(K, 'KeyValue').find(x => x.getAttribute('key') === 'creatureID') || null : null; }
const NPC_LINE = 'self:SetCreature(self.creatureID)';
async function setNpc(el, id) {
  const d = S.designer;
  let kv = npcKV(el);
  const sc = kid(el, 'Scripts'), os = sc && kid(sc, 'OnShow');
  if (!id) {
    if (kv) { const K = kv.parentElement; K.removeChild(kv); if (!K.children.length) el.removeChild(K); }
    if (os && !os.getAttribute('function') && os.textContent.trim() === NPC_LINE) { sc.removeChild(os); if (!sc.children.length) el.removeChild(sc); }
    d.commit(); return;
  }
  if (!kv) { const K = d.ensure(el, 'KeyValues'); kv = d.doc.createElement('KeyValue'); kv.setAttribute('key', 'creatureID'); K.appendChild(kv); }
  kv.setAttribute('value', String(id)); kv.setAttribute('type', 'number');
  let luaFn = null;
  if (!os) { const s2 = d.doc.createElement('OnShow'); s2.textContent = NPC_LINE; d.ensure(el, 'Scripts').appendChild(s2); }
  else if (os.getAttribute('function')) luaFn = os.getAttribute('function');
  else if (!os.textContent.includes(NPC_LINE)) os.textContent = NPC_LINE + '\n' + os.textContent;
  d.commit();
  if (luaFn) {
    const lp = findLua(); if (!lp || !(await loadFile(lp))) return;
    const f = S.files.get(lp), text = f.model.getValue();
    const m = new RegExp('function\\s+' + luaFn.replace(/[.:]/g, '[.:]') + '\\s*\\([^)]*\\)[^\\n]*\\n').exec(text);
    if (m && !text.slice(m.index, m.index + 400).includes(NPC_LINE)) {
      const pos = f.model.getPositionAt(m.index + m[0].length);
      f.model.pushEditOperations([], [{ range: new monaco.Range(pos.lineNumber, 1, pos.lineNumber, 1), text: '\t' + NPC_LINE + '\r\n' }], () => null);
      toast('Added SetCreature to ' + luaFn);
    }
  }
}

function npcName(id) { return S.npcIndex ? (S.npcIndex.get(id) || '') : ''; }
async function ensureNpcs() {
  if (S.npcs || !S.game) return S.npcs;
  if (!S.npcLoading) S.npcLoading = wd.wow.npcs().then(list => { S.npcs = list; S.npcIndex = new Map(list.map(r => [r[0], r[1]])); if (S.data) S.data.npcName = npcName; S.designer.queueDraw(); return list; }).catch(e => { S.npcLoading = null; toast('Could not read NPCs: ' + e.message, true); return null; });
  return S.npcLoading;
}

function npcPicker(anchor, cur, onPick) {
  document.querySelectorAll('.npcpop').forEach(x => x.remove());
  const pop = h('div', { class: 'npcpop' });
  const q = h('input', { class: 'search', placeholder: 'Type an NPC name…' });
  const vp = h('div', { class: 'npcvp' }), inner = h('div', { class: 'npcin' });
  vp.append(inner);
  const info = h('div', { class: 'npcinfo' }, 'Loading NPCs from your game…');
  pop.append(q, vp, info);
  document.body.append(pop);
  const r = anchor.getBoundingClientRect();
  const W = Math.max(300, r.width);
  pop.style.left = Math.max(4, Math.min(r.left, innerWidth - W - 4)) + 'px'; pop.style.width = W + 'px';
  const below = innerHeight - r.bottom > 360;
  pop.style.top = (below ? r.bottom + 2 : Math.max(4, r.top - 362)) + 'px';
  const RH = 30;
  let rows = [], hi = 0;
  const paint = () => {
    inner.style.height = rows.length * RH + 'px'; inner.innerHTML = '';
    const a = Math.floor(vp.scrollTop / RH), b = Math.min(rows.length, a + Math.ceil(vp.clientHeight / RH) + 2);
    for (let i = a; i < b; i++) {
      const n = rows[i];
      inner.append(h('div', { class: 'npcrow' + (i === hi ? ' hi' : '') + (n[0] === cur ? ' cur' : ''), style: 'top:' + i * RH + 'px', onmousedown: e => { e.preventDefault(); done(n); } }, h('span', {}, n[1]), n[2] ? h('small', {}, '<' + n[2] + '>') : null));
    }
  };
  const filter = () => {
    const s = q.value.trim().toLowerCase();
    rows = !S.npcs ? [] : !s ? S.npcs : S.npcs.filter(n => n[1].toLowerCase().includes(s));
    if (s) rows = rows.slice().sort((x, y) => (x[1].toLowerCase().startsWith(s) ? 0 : 1) - (y[1].toLowerCase().startsWith(s) ? 0 : 1) || x[1].localeCompare(y[1]));
    hi = 0; vp.scrollTop = 0;
    info.textContent = S.npcs ? rows.length.toLocaleString() + ' NPCs' : (S.game ? 'Loading NPCs from your game…' : 'Connect your game in Settings to list NPCs.');
    paint();
  };
  const close = () => { pop.remove(); window.removeEventListener('mousedown', outside, true); };
  const done = n => { close(); onPick(n); };
  const outside = e => { if (!pop.contains(e.target)) close(); };
  setTimeout(() => window.addEventListener('mousedown', outside, true), 0);
  vp.onscroll = paint;
  let t; q.oninput = () => { clearTimeout(t); t = setTimeout(filter, 120); };
  q.onkeydown = e => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hi = Math.max(0, Math.min(rows.length - 1, hi + (e.key === 'ArrowDown' ? 1 : -1))); if (hi * RH < vp.scrollTop) vp.scrollTop = hi * RH; else if ((hi + 1) * RH > vp.scrollTop + vp.clientHeight) vp.scrollTop = (hi + 1) * RH - vp.clientHeight; paint(); }
    else if (e.key === 'Enter' && rows[hi]) done(rows[hi]);
  };
  q.focus();
  ensureNpcs().then(() => { if (document.body.contains(pop)) filter(); });
  filter();
}

function pgEditor(p, onSel) {
  const commitV = v => p.set(v);
  const focus = () => onSel();
  if (p.kind === 'bool') {
    const v = p.get();
    return h('select', { class: 'pgv', onfocus: focus, onchange: e => commitV(e.target.value === 'True') }, h('option', { selected: v }, 'True'), h('option', { selected: !v }, 'False'));
  }
  if (p.kind === 'enum') {
    const cur = p.get();
    return h('select', { class: 'pgv', onfocus: focus, onchange: e => commitV(e.target.value) }, p.def != null || !p.values.includes(cur) ? h('option', { value: '' }, p.def ? '(' + p.def + ')' : '') : null, p.values.map(v => h('option', { value: v, selected: cur.toUpperCase() === v }, v)));
  }
  if (p.kind === 'npc') {
    const id = p.get(), nm = id ? (npcName(id) || 'NPC') : '';
    const box = h('div', { class: 'pgv pgnpc', tabindex: '0', onfocus: focus });
    const open = () => { focus(); npcPicker(box, id, n => commitV(n[0])); };
    box.append(...[h('span', { class: 'nm' }, nm || h('i', {}, '(none)')), id ? h('span', { class: 'id' }, 'ID ' + id) : null, id ? h('b', { class: 'clr', title: 'Clear', onclick: e => { e.stopPropagation(); commitV(0); } }, '✕') : null, h('b', { class: 'dd' }, '▾')].filter(Boolean));
    box.onclick = open; box.onkeydown = e => { if (e.key === 'Enter' || e.key === 'F4' || e.key === ' ') { e.preventDefault(); open(); } };
    if (id && !S.npcs) ensureNpcs().then(() => { const s = box.querySelector('.nm'); if (s) s.textContent = npcName(id) || 'NPC'; });
    return box;
  }
  if (p.kind === 'size' || p.kind === 'coll' || p.kind === 'group') {
    const box = h('div', { class: 'pgv pgro', onclick: focus }, p.get());
    if (p.add) box.append(h('b', { class: 'dots', title: 'Add anchor', onclick: e => { e.stopPropagation(); p.add(); } }, '…'));
    if (p.del) box.append(h('b', { class: 'dots', title: 'Remove this anchor', onclick: e => { e.stopPropagation(); p.del(); } }, '✕'));
    return box;
  }
  if (p.kind === 'color') {
    const ci = h('input', { type: 'color', class: 'sw', value: p.hex(), onchange: e => p.setHex(e.target.value.slice(1)) });
    return h('div', { class: 'pgv pgro', onclick: focus }, ci, h('span', {}, p.get()), p.clear ? h('b', { class: 'dots', title: 'Remove color', onclick: e => { e.stopPropagation(); p.clear(); } }, '✕') : null);
  }
  const listId = p.kind === 'template' ? templateList() : p.kind === 'font' ? (templateList(), 'dl-fonts') : null;
  const inp = h('input', { class: 'pgv', value: p.get(), placeholder: p.ph || '', list: listId, onfocus: focus, onkeydown: e => { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { e.target.value = p.get(); e.target.blur(); } }, onchange: e => commitV(e.target.value.trim()) });
  if (p.kind === 'num') inp.setAttribute('inputmode', 'decimal');
  if (p.kind === 'atlas' || p.kind === 'file') return h('div', { class: 'pgv pgwrap' }, inp, h('b', { class: 'dots', title: 'Pick visually', onclick: () => { focus(); S.texMode = p.kind; showPanel('tex'); } }, '…'));
  return inp;
}

function renderProps(el) {
  const P = $('#props'); P.innerHTML = '';
  P.append(h('div', { class: 'panel-title' }, h('span', { class: 'grow' }, 'Properties')));
  const d = S.designer;
  const valid = el && el.ownerDocument && el.parentElement;
  const items = d.tree();
  const combo = h('select', { class: 'pgobj', onchange: e => { const it = items[+e.target.value]; if (it) d.select(it.el); } },
    !valid ? h('option', { value: '' }, '') : null,
    items.map((it, i) => h('option', { value: i, selected: it.el === el }, (it.label || '(unnamed)') + '  ' + it.type)));
  P.append(h('div', { class: 'pgtop' }, combo));
  if (!valid) { P.append(h('div', { class: 'empty' }, S.designer.error || 'Select something in the design view or the hierarchy.')); return; }
  const tb = h('div', { class: 'pgbar' });
  const btn = (on, title, txt, fn) => h('button', { class: 'pgb' + (on ? ' on' : ''), title, onclick: fn }, txt);
  const search = h('input', { class: 'pgsearch', placeholder: 'Search', value: PG.q });
  tb.append(btn(PG.mode === 'cat', 'Categorized', h('span', { html: '<svg viewBox="0 0 16 16"><path d="M2 3h5M2 7h12M2 10h12M2 13h12M9 3h5" /></svg>' }), () => { PG.mode = 'cat'; renderProps(el); }),
    btn(PG.mode === 'az', 'Alphabetical', h('span', { html: '<svg viewBox="0 0 16 16"><text x="1" y="8" font-size="7" fill="currentColor" stroke="none">A</text><text x="1" y="15" font-size="7" fill="currentColor" stroke="none">Z</text><path d="M12 2v12M9 11l3 3 3-3"/></svg>' }), () => { PG.mode = 'az'; renderProps(el); }),
    h('span', { class: 'sep' }),
    btn(PG.tab === 'props', 'Properties', h('span', { html: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12"/><path d="M5 5h6M5 8h6M5 11h6"/></svg>' }), () => { PG.tab = 'props'; renderProps(el); }),
    btn(PG.tab === 'events', 'Events', h('span', { html: '<svg viewBox="0 0 16 16"><path d="M9 1L3 9h4l-1 6 6-8H8z" fill="#ffd100" stroke="none"/></svg>' }), () => { PG.tab = 'events'; renderProps(el); }),
    search);
  P.append(tb);
  const grid = h('div', { class: 'pg' }), desc = h('div', { class: 'pgdesc' });
  P.append(grid, desc);
  const showDesc = p => { desc.innerHTML = ''; if (p) desc.append(h('b', {}, p.name), h('div', {}, p.desc || '')); };
  let selRow = null;
  const rowFor = (p, depth, key) => {
    const hasSub = p.sub && p.sub.length;
    const open = PG.open.has(key);
    const row = h('div', { class: 'pgrow' + (PG.sel === key ? ' sel' : '') });
    const pick = () => { if (selRow) selRow.classList.remove('sel'); row.classList.add('sel'); selRow = row; PG.sel = key; showDesc(p); };
    if (PG.sel === key) { selRow = row; showDesc(p); }
    const nm = h('div', { class: 'pgn', style: 'padding-left:' + (14 + depth * 12) + 'px', onclick: pick, ondblclick: () => { if (hasSub) { open ? PG.open.delete(key) : PG.open.add(key); renderProps(el); } } },
      hasSub ? h('b', { class: 'tw', onclick: e => { e.stopPropagation(); open ? PG.open.delete(key) : PG.open.add(key); renderProps(el); } }, open ? '−' : '+') : null, p.name);
    const ed = pgEditor(p, pick);
    if (!p.isDefault()) ed.classList.add('nd');
    row.append(nm, h('div', { class: 'pgc' }, ed));
    grid.append(row);
    if (hasSub && open) p.sub.forEach(s => rowFor(s, depth + 1, key + '/' + s.name));
  };
  const q = PG.q.toLowerCase();
  if (PG.tab === 'props') {
    let defs = propDefs(el).filter(p => !q || p.name.toLowerCase().includes(q));
    const sortN = (a, b) => a.name.replace(/[()]/g, '').localeCompare(b.name.replace(/[()]/g, ''));
    if (PG.mode === 'az') defs.sort(sortN).forEach(p => rowFor(p, 0, p.name));
    else {
      const cats = [...new Set(defs.map(p => p.cat))].sort();
      for (const c of cats) {
        const closed = PG.closedCats.has(c);
        grid.append(h('div', { class: 'pgcat', onclick: () => { closed ? PG.closedCats.delete(c) : PG.closedCats.add(c); renderProps(el); } }, h('b', { class: 'tw' }, closed ? '+' : '−'), c));
        if (!closed) defs.filter(p => p.cat === c).sort(sortN).forEach(p => rowFor(p, 0, p.name));
      }
    }
  } else {
    const isRegion = REGION_TAGS.includes(el.tagName) || SPECIAL_TEX.includes(el.tagName) || el.tagName === 'ButtonText';
    if (isRegion) grid.append(h('div', { class: 'empty' }, 'Textures and text have no events. Select a frame.'));
    else {
      const sc = kid(el, 'Scripts');
      const evs = eventsFor(baseTag(el)).filter(n => !q || n.toLowerCase().includes(q));
      if (PG.mode === 'az') evs.sort();
      for (const n of evs) {
        const s = sc && kid(sc, n);
        const val = s ? (s.getAttribute('function') || (s.getAttribute('method') ? 'method: ' + s.getAttribute('method') : '(inline code)')) : '';
        const p = { name: n, desc: n + '(' + (HANDLER_ARGS[n] || 'self') + '). Double-click to write the handler in Lua.' };
        const key = 'ev:' + n;
        const row = h('div', { class: 'pgrow' + (PG.sel === key ? ' sel' : '') });
        const pick = () => { if (selRow) selRow.classList.remove('sel'); row.classList.add('sel'); selRow = row; PG.sel = key; showDesc(p); };
        if (PG.sel === key) { selRow = row; showDesc(p); }
        const go = async () => { if (!s) await toggleScript(el, n, true); const fn = (kid(kid(el, 'Scripts'), n) || {}).getAttribute && kid(kid(el, 'Scripts'), n).getAttribute('function'); if (fn) goToFunction(fn); };
        const inp = h('input', { class: 'pgv' + (s ? ' nd' : ''), value: val, onfocus: pick, ondblclick: go, onkeydown: e => { if (e.key === 'Enter') e.target.blur(); },
          onchange: e => { const v = e.target.value.trim(); const SS = S.designer.ensure(el, 'Scripts'); let x = kid(SS, n);
            if (!v) { if (x) SS.removeChild(x); if (!SS.children.length) el.removeChild(SS); }
            else { if (!x) { x = S.designer.doc.createElement(n); SS.appendChild(x); } x.textContent = ''; x.removeAttribute('method'); x.setAttribute('function', v); }
            S.designer.commit(); } });
        row.append(h('div', { class: 'pgn', style: 'padding-left:14px', onclick: pick, ondblclick: go }, h('span', { html: '<svg viewBox="0 0 16 16" width="10" height="10"><path d="M9 1L3 9h4l-1 6 6-8H8z" fill="#ffd100"/></svg>' }), ' ' + n), h('div', { class: 'pgc' }, inp));
        grid.append(row);
      }
    }
  }
  search.oninput = () => { PG.q = search.value; const pos = search.selectionStart; renderProps(el); const ns = $('#props .pgsearch'); ns.focus(); ns.setSelectionRange(pos, pos); };
  if (!desc.children.length) showDesc({ name: el.getAttribute('name') || el.getAttribute('parentKey') || el.tagName, desc: el.tagName + (el.getAttribute('inherits') ? ' inheriting ' + el.getAttribute('inherits') : '') });
}

const EV_BASE = ['OnLoad', 'OnShow', 'OnHide', 'OnEvent', 'OnUpdate', 'OnEnter', 'OnLeave', 'OnMouseDown', 'OnMouseUp', 'OnMouseWheel', 'OnDragStart', 'OnDragStop', 'OnSizeChanged', 'OnKeyDown'];
function eventsFor(bt) {
  const ev = EV_BASE.slice();
  if (['Button', 'CheckButton', 'DropdownButton'].includes(bt)) ev.push('OnClick');
  if (bt === 'Slider' || bt === 'StatusBar') ev.push('OnValueChanged');
  if (bt === 'EditBox') ev.push('OnTextChanged', 'OnEnterPressed', 'OnEscapePressed', 'OnEditFocusGained', 'OnEditFocusLost');
  return ev;
}

// open an addon file (path as the TOC lists it) at a line
async function goToSource(rel, line) {
  if (!S.project || !rel) return;
  const norm = x => String(x).replace(/\\/g, '/').toLowerCase();
  const want = norm(rel);
  let p = [...S.files.keys()].find(k => norm(k.slice(S.project.length + 1)) === want);
  if (!p) { const sep = S.project.includes('\\') ? '\\' : '/'; p = S.project + sep + String(rel).replace(/[\\/]/g, sep); }
  await openFile(p, { view: 'code' });
  if (S.active !== p || !S.editor) return;
  S.editor.revealLineInCenter(line || 1); S.editor.setPosition({ lineNumber: line || 1, column: 1 }); S.editor.focus();
}

function projPath(rel) {
  const norm = x => String(x).replace(/\\/g, '/').toLowerCase();
  const want = norm(rel);
  const p = [...S.files.keys()].find(k => norm(k.slice(S.project.length + 1)) === want);
  if (p) return p;
  const sep = S.project.includes('\\') ? '\\' : '/';
  return S.project + sep + String(rel).replace(/[\\/]/g, sep);
}
async function srcText(p) { const f = S.files.get(p); return f && f.model ? f.model.getValue() : await wd.project.read(p).catch(() => null); }
const LUA_LIT = /^(-?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?|0[xX][0-9a-fA-F]+|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|true|false|nil)$/;
// finds obj:Method( ... ) on a line and splits its arguments at top-level commas
function parseCallArgs(line, method) {
  const re = new RegExp('[:.]\\s*' + method + '\\s*\\(', 'g');
  const m = re.exec(line); if (!m) return null;
  let i = m.index + m[0].length, depth = 0, q = null, st = i; const args = [];
  for (; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === '\\') i++; else if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") q = ch;
    else if (ch === '(' || ch === '{' || ch === '[') depth++;
    else if (ch === ')' || ch === '}' || ch === ']') { if (!depth) break; depth--; }
    else if (ch === ',' && !depth) { args.push([st, i]); st = i + 1; }
  }
  if (i >= line.length) return null;
  if (line.slice(st, i).trim() || args.length) args.push([st, i]);
  return args.map(([a, b]) => { const raw = line.slice(a, b), lead = raw.length - raw.trimStart().length, t = raw.trim(); return { text: t, start: a + lead, end: a + lead + t.length, lit: LUA_LIT.test(t) }; });
}
async function writeSrcLine(p, ln, newLine) {
  const f = S.files.get(p);
  if (f && f.model) {
    const len = f.model.getLineMaxColumn(ln);
    f.model.pushEditOperations([], [{ range: new monaco.Range(ln, 1, ln, len), text: newLine }], () => null);
    await saveFile(p);
    return;
  }
  const t = await wd.project.read(p); const eol = t.includes('\r\n') ? '\r\n' : '\n'; const ls = t.split(/\r?\n/);
  ls[ln - 1] = newLine;
  if (await safe(() => wd.project.write(p, ls.join(eol)), 'Save')) window.dispatchEvent(new CustomEvent('wd:saved', { detail: p }));
}
// swaps a Set* call's literal arguments for editable fields; computed arguments stay as text with the jump link
async function makeEditable(cell, method, s) {
  if (!S.project || !s || !s.line) return;
  const p = projPath(s.file), t = await srcText(p); if (t == null) return;
  const line = t.split(/\r?\n/)[s.line - 1]; if (line == null) return;
  const args = parseCallArgs(line, method); if (!args || !args.length || !args.some(a => a.lit)) return;
  const wrap = h('span', { class: 'pgedit' });
  const inputs = args.map(a => {
    if (!a.lit) return wrap.append(h('span', { class: 'pgcomp', title: 'Worked out by code. Use the link to edit it there.' }, a.text)), null;
    const inp = h('input', { value: a.text, spellcheck: 'false', style: 'width:' + Math.max(3, Math.min(14, a.text.length + 1)) + 'ch' });
    inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); if (e.key === 'Escape') { inp.value = a.text; inp.blur(); } };
    inp.onchange = async () => {
      const v = inp.value.trim();
      if (!LUA_LIT.test(v)) { inp.classList.add('bad'); inp.title = 'Use a number, a quoted string, true, false or nil.'; return; }
      inp.classList.remove('bad');
      const cur = (await srcText(p)).split(/\r?\n/)[s.line - 1];
      const now = parseCallArgs(cur, method); const k = args.indexOf(a);
      if (!now || !now[k] || now[k].text !== a.text) { toast('That line changed in the editor. Reloading the design view.', true); window.dispatchEvent(new CustomEvent('wd:saved', { detail: p })); return; }
      await writeSrcLine(p, s.line, cur.slice(0, now[k].start) + v + cur.slice(now[k].end));
    };
    wrap.append(inp); return inp;
  });
  args.forEach((a, i) => { if (i < args.length - 1) { const sepAt = wrap.children[i]; sepAt.after(h('span', { class: 'pgcomma' }, ',')); } });
  const old = cell.querySelector('.pgval'); if (old) old.replaceWith(wrap);
  return inputs;
}

// the shared property library: learned templates are drawable everywhere (Toolbox thumbnails, designer)
function registerLib() {
  if (!S.data) return;
  for (const t of Object.values(loadLib().templates)) if (!S.data.template(t.name) || (S.data.templates.get(t.name.toLowerCase()) || {}).source === 'library') S.data.addXml('<Ui xmlns="http://www.blizzard.com/wow/ui/">' + t.xml + '</Ui>', 'library', -1);
}
function learnFrom(v) {
  const rt = v && v.rt; if (!rt || !rt.ownFiles) return;
  const docs = [...(rt.addonDocs || [])].filter(d => rt.ownFiles.has(d._wdFile));
  const n = learnProps(v.o.name, docs, rt.ownTexts || new Map());
  if (n) { registerLib(); if (S.panel === 'tools') renderSide(); }
}
// the variable a Lua creation line assigns to, e.g. "b" in "local b = CreateFrame(...)"
function creationVar(line) { const m = /^\s*(?:local\s+)?([A-Za-z_][\w.]*(?:\[[^\]]+\])?)\s*=\s*(?:[\w.:]+\s*:\s*)?Create\w*\s*\(/.exec(line || ''); return m ? m[1] : null; }
// adds one line of code right after a frame's creation and its set-up lines
async function addAfterCreation(fr, make) {
  if (!fr.src || !/\.lua$/i.test(fr.src.file)) { toast('This frame comes from XML. Set it there.', true); return; }
  const p = projPath(fr.src.file), t = await srcText(p); if (t == null) return;
  const ls = t.split(/\r?\n/), cl = ls[fr.src.line - 1], vr = creationVar(cl);
  if (!vr) { toast('The creation line does not assign the frame to a variable, so there is nowhere to add it.', true); goToSource(fr.src.file, fr.src.line); return; }
  let at = fr.src.line;
  const esc = vr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  while (at < ls.length && new RegExp('^\\s*' + esc + '\\s*[:.]').test(ls[at])) at++;
  const ind = /^\s*/.exec(cl)[0];
  const line = ind + make(vr);
  const f = S.files.get(p);
  if (f && f.model) { f.model.pushEditOperations([], [{ range: new monaco.Range(at + 1, 1, at + 1, 1), text: line + '\n' }], () => null); if (at + 1 > f.model.getLineCount()) {} await saveFile(p); }
  else { ls.splice(at, 0, line); const eol = t.includes('\r\n') ? '\r\n' : '\n'; if (await safe(() => wd.project.write(p, ls.join(eol)), 'Save')) window.dispatchEvent(new CustomEvent('wd:saved', { detail: p })); }
}
// copies a learned template (and the learned templates and mixins it needs) into the project the designer is editing
async function ensureLearned(name) {
  const { tpls, mixins } = libClosure(name);
  if (!tpls.length || !S.designer.doc) return;
  const doc = S.designer.doc, ui = doc.documentElement;
  const have = new Set(Array.from(doc.getElementsByTagName('*')).map(e => e.getAttribute('virtual') === 'true' && e.getAttribute('name')).filter(Boolean));
  for (const t of tpls.slice().reverse()) {
    if (have.has(t.name)) continue;
    if (S.project && [...S.files.values()].some(f => f.model && /\.xml$/i.test(f.model.uri.path) && new RegExp('name="' + t.name + '"[^>]*virtual="true"|virtual="true"[^>]*name="' + t.name + '"').test(f.model.getValue()))) continue;
    const el = new DOMParser().parseFromString('<Ui xmlns="' + (ui.namespaceURI || 'http://www.blizzard.com/wow/ui/') + '">' + t.xml + '</Ui>', 'text/xml').documentElement.firstElementChild;
    if (!el) continue;
    ui.insertBefore(doc.importNode(el, true), ui.firstElementChild);
    ui.insertBefore(doc.createTextNode('\n  '), ui.firstElementChild.nextSibling);
  }
  if (!mixins.length || !S.project) return;
  const sep = S.project.includes('\\') ? '\\' : '/', lp = S.project + sep + 'LearnedMixins.lua';
  let cur = await wd.project.read(lp).catch(() => null);
  const add = mixins.filter(m => !cur || !new RegExp('^\\s*' + m.name + '\\s*=', 'm').test(cur));
  if (add.length) {
    cur = (cur || '-- Mixins nvSE copied from its property library\n') + add.map(m => '\n' + mixinSource(m)).join('');
    await safe(() => wd.project.write(lp, cur), 'Save');
    const toc = findToc();
    if (toc) {
      const ft = S.files.get(toc), tt = ft && ft.model ? ft.model.getValue() : await wd.project.read(toc);
      if (!/^\s*LearnedMixins\.lua\s*$/im.test(tt)) {
        const ls = tt.split(/\r?\n/), xi = ls.findIndex(l => /\.xml\s*$/i.test(l) && !/^\s*#/.test(l));
        ls.splice(xi < 0 ? ls.length : xi, 0, 'LearnedMixins.lua');
        const nt = ls.join(tt.includes('\r\n') ? '\r\n' : '\n');
        if (ft && ft.model) { ft.model.setValue(nt); await saveFile(toc); } else await safe(() => wd.project.write(toc, nt), 'Save');
      }
    }
    refreshTree();
  }
}

const RUN_TYPES = { frame: 'Frame', button: 'Button', checkbutton: 'CheckButton', editbox: 'EditBox', slider: 'Slider', statusbar: 'StatusBar', scrollframe: 'ScrollFrame', texture: 'Texture', fontstring: 'FontString', masktexture: 'MaskTexture', line: 'Line' };
// Properties for a frame picked in Design view: where it was made and which addon line set each property
function renderRunProps(fr) {
  const P = $('#props'); P.innerHTML = '';
  P.append(h('div', { class: 'panel-title' }, h('span', { class: 'grow' }, 'Properties')));
  if (!fr) { P.append(h('div', { class: 'empty' }, 'Select something in the design view.')); return; }
  const loc = s => s ? h('a', { class: 'pgsrc', title: 'Go to code', onclick: () => goToSource(s.file, s.line) }, s.file.replace(/^.*[\\/]/, '') + ':' + s.line) : null;
  let own = null; for (let x = fr; x; x = x.parent) if (x.src) { own = x.src; break; }
  P.append(h('div', { class: 'pgtop pghead' }, h('b', {}, fr.name || fr.parentKey || '(unnamed)'), h('span', { class: 'pgtype' }, RUN_TYPES[fr.type || fr.kind] || fr.type || 'Frame')));
  const grid = h('div', { class: 'pg' });
  P.append(grid);
  const row = (name, val, s, method) => { const cell = h('div', { class: 'pgc pgrun' }, h('span', { class: 'pgval', title: val }, val), loc(s)); grid.append(h('div', { class: 'pgrow' }, h('div', { class: 'pgn', style: 'padding-left:14px' }, name), cell)); if (method) makeEditable(cell, method, s).catch(e => console.error(e)); };
  const cat = t => grid.append(h('div', { class: 'pgcat' }, t));
  cat('Source');
  const mk = { texture: 'CreateTexture', fontstring: 'CreateFontString', masktexture: 'CreateMaskTexture', line: 'CreateLine' }[fr.kind] || 'CreateFrame';
  row('Created', fr.src ? mk : own ? 'with its parent' : '', fr.src || own);
  const set = fr.setBy ? [...fr.setBy.entries()] : [];
  const scripts = set.filter(([k]) => /^On[A-Z]/.test(k)), props = set.filter(([k]) => !/^On[A-Z]/.test(k));
  if (props.length) {
    cat('Set by code');
    for (const [k, e] of props.sort((a, b) => a[0].localeCompare(b[0]))) {
      if (e.all && e.all.length > 1) e.all.forEach((x, i) => row(k + ' ' + (i + 1), (x.args || []).join(', '), x, k));
      else row(k, (e.args || []).join(', '), e, k);
    }
  }
  if (scripts.length) { cat('Scripts'); for (const [k, e] of scripts) row(k, 'function', e); }
  const lp = fr.tpl ? propsFor(fr.tpl) : null;
  if (lp && (lp.keyValues.length || lp.setters.length)) {
    cat('From ' + lp.tpls.map(t => t.name).join(', '));
    const addRow = (name, hint, has, make) => {
      const inp = h('input', { placeholder: hint, spellcheck: 'false' });
      inp.onkeydown = async e => { if (e.key !== 'Enter' || !inp.value.trim()) return; const v = inp.value.trim(); inp.disabled = true; await addAfterCreation(fr, vr => make(vr, v)); };
      grid.append(h('div', { class: 'pgrow' }, h('div', { class: 'pgn', style: 'padding-left:14px', title: 'Learned from ' + lp.tpls.map(t => t.from).filter((x, i, a) => a.indexOf(x) === i).join(', ') }, name), h('div', { class: 'pgc pgrun' }, has ? h('span', { class: 'pgval' }, has) : h('span', { class: 'pgedit' }, inp), has ? loc(fr.setBy.get('Set' + name)) : null)));
    };
    for (const k of lp.keyValues) addRow(k.key, k.value != null ? String(k.value) : k.type, null, (vr, v) => vr + '.' + k.key + ' = ' + v);
    for (const p of lp.setters) { const e = fr.setBy && fr.setBy.get(p.setter); addRow(p.name, p.params.join(', ') || 'value', e ? (e.args || []).join(', ') : null, (vr, v) => vr + ':' + p.setter + '(' + v + ')'); }
    // mixin setters are plain Lua, so find their calls on this frame's variable in the code
    (async () => {
      if (!fr.src || !/\.lua$/i.test(fr.src.file)) return;
      const t = await srcText(projPath(fr.src.file)); if (t == null) return;
      const ls = t.split(/\r?\n/), vr = creationVar(ls[fr.src.line - 1]); if (!vr) return;
      const esc = vr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rows = [...grid.querySelectorAll('.pgrow')];
      for (const p of lp.setters) {
        if (fr.setBy && fr.setBy.get(p.setter)) continue;
        const re = new RegExp('(^|[^\\w.])' + esc + '\\s*:\\s*' + p.setter + '\\s*\\(');
        let ln = -1; ls.forEach((l, i) => { if (i >= fr.src.line - 1 && re.test(l.replace(/--.*$/, ''))) ln = i; });
        if (ln < 0) continue;
        const r = rows.find(x => x.firstChild.textContent === p.name); if (!r) continue;
        const args = parseCallArgs(ls[ln], p.setter) || [];
        const src = { file: fr.src.file, line: ln + 1 };
        const cell = h('div', { class: 'pgc pgrun' }, h('span', { class: 'pgval' }, args.map(a => a.text).join(', ')), loc(src));
        r.lastChild.replaceWith(cell);
        makeEditable(cell, p.setter, src).catch(e => console.error(e));
      }
    })().catch(e => console.error(e));
  }
  if (!props.length && !scripts.length && !(lp && (lp.keyValues.length || lp.setters.length))) grid.append(h('div', { class: 'empty' }, 'Nothing on this frame was set by the addon\'s code.'));
}

function runLabel(f) {
  if (f.name) return f.name;
  if (f.parentKey) return (f.parent ? runLabel(f.parent) : '(parent)') + '.' + f.parentKey;
  return '(unnamed ' + (RUN_TYPES[f.type || f.kind] || 'Frame') + ')';
}
// right-click menu for a frame or region in Design view (canvas and Hierarchy share it)
function runCtxMenu(v, f, e) {
  if (!v || !f) return;
  const items = [];
  if (f.src) items.push(['Go to creation (' + f.src.file.replace(/^.*[\\/]/, '') + ':' + f.src.line + ')', () => goToSource(f.src.file, f.src.line)]);
  const set = f.setBy ? [...f.setBy.entries()] : [];
  for (const [k, s] of set.filter(([k]) => /^On[A-Z]/.test(k))) items.push(['Go to ' + k + ' script', () => goToSource(s.file, s.line)]);
  for (const [k, s] of set.filter(([k]) => /^Set(Text|FormattedText)$/.test(k))) items.push(['Go to ' + k, () => goToSource(s.file, s.line)]);
  if (items.length) items.push('-');
  if (f.kind === 'frame') items.push([v.designVis(f) ? 'Hide in design view' : 'Show in design view', () => { v.toggleDesignShown(f); renderRunHier(v); }]);
  if (f.parent && f.parent !== v.rt.uiParent && v.isOwn(f.parent)) items.push(['Select parent', () => v.select(f.parent)]);
  items.push(['Copy name', () => navigator.clipboard.writeText(runLabel(f))]);
  ctxMenu(e, items);
}
// lines in the addon's own Lua that create frames which weren't made at load (made later, on events, slash commands, clicks...)
function createdLater(v) {
  const out = [], texts = v.rt.ownTexts; if (!texts) return out;
  const made = new Set();
  for (const r of v.rt.regs.values()) if (r.src && r.src.own) made.add(r.src.file + ':' + r.src.line);
  for (const [file, text] of texts) {
    if (!/\.lua$/i.test(file)) continue;
    text.split('\n').forEach((ln, i) => {
      const code = ln.replace(/--.*$/, '');
      const m = /\bCreateFrame\s*\(\s*["']([A-Za-z]+)["']\s*(?:,\s*["']([^"']+)["'])?/.exec(code);
      if (!m || made.has(file + ':' + (i + 1))) return;
      const args = parseCallArgs(code.replace(/\bCreateFrame\s*\(/, ':CreateFrame('), 'CreateFrame') || [];
      out.push({ file, line: i + 1, type: m[1], name: m[2] || null, args: args.map(a => a.text), text });
    });
  }
  return out;
}
// builds a frame that's only made later: first by calling the global function around that line, else from the line itself
async function buildLater(v, x) {
  if (!v || !v.rt) return;
  const rt = v.rt, at = () => [...rt.regs.values()].find(r => r.src && r.src.file === x.file && r.src.line === x.line);
  let fnPath = null;
  try {
    const ast = luaparse.parse(x.text, { ranges: true, locations: true, luaVersion: '5.1', comments: false, encodingMode: 'none' });
    const locals = new Set();
    for (const st of ast.body) {
      if (st.type === 'LocalStatement') st.variables.forEach(q => locals.add(q.name));
      if (st.type === 'FunctionDeclaration' && !st.isLocal && st.identifier && st.loc.start.line <= x.line && st.loc.end.line >= x.line) {
        const path = (function mp(e) { return e.type === 'Identifier' ? (locals.has(e.name) ? null : e.name) : e.type === 'MemberExpression' && mp(e.base) ? mp(e.base) + e.indexer + e.identifier.name : null; })(st.identifier);
        if (path) fnPath = { path, method: st.identifier.indexer === ':', base: st.identifier.base ? (function mp(e) { return e.type === 'Identifier' ? e.name : mp(e.base) + e.indexer + e.identifier.name; })(st.identifier.base) : null };
      }
    }
  } catch { /* not parseable, use the line itself */ }
  if (fnPath) {
    const call = fnPath.path.replace(':', '.');
    rt.runChunk('local f = ' + call + '; if type(f) == "function" then pcall(f' + (fnPath.method ? ', ' + fnPath.base : '') + ') end', '@nvse-build');
  }
  if (!at()) {
    const parentArg = x.args[2] || 'UIParent', tplArg = x.args[3];
    let parentName = null;
    if (/^["']/.test(parentArg)) parentName = parentArg.slice(1, -1);
    else if (/^[A-Za-z_][\w.]*$/.test(parentArg)) {
      const def = new RegExp('(?:local\\s+)?' + parentArg.replace(/\./g, '\\.') + '\\s*=\\s*CreateFrame\\s*\\(\\s*["\'][A-Za-z]+["\']\\s*,\\s*["\']([^"\']+)["\']').exec(x.text);
      parentName = def ? def[1] : parentArg;
    }
    const lit = q => q && /^["']/.test(q) ? q : 'nil';
    rt.runChunk('\n'.repeat(x.line - 1) + 'local p = ' + (parentName ? '_G[' + JSON.stringify(parentName) + '] or UIParent' : 'UIParent') + ' CreateFrame(' + JSON.stringify(x.type) + ', ' + lit(x.args[1]) + ', p, ' + lit(tplArg) + ')', '@' + x.file);
  }
  rt.changed && rt.changed();
  const r = at();
  if (r) { v.select(r); toast('Built ' + (r.name || x.type) + ' from ' + x.file.replace(/^.*[\\/]/, '') + ':' + x.line + '.'); }
  else toast('Could not build the frame from ' + x.file.replace(/^.*[\\/]/, '') + ':' + x.line + '. Its code needs values that only exist while the addon runs.', true);
  renderRunHier(v);
}
function renderRunHier(v) {
  const el = $('#hier'); el.innerHTML = '';
  el.append(h('div', { class: 'panel-title' }, h('span', { class: 'grow' }, 'Hierarchy')));
  if (!v || !v.rt) { el.append(h('div', { class: 'empty' }, 'Loading the addon…')); return; }
  const sel = v.selected || S.designSel;
  const row = (f, depth, region) => el.append(h('div', {
    class: 'row' + (f === sel ? ' sel' : ''),
    style: 'padding-left:' + (8 + depth * 14) + 'px;' + (!region && !v.designVis(f) ? 'opacity:.55' : ''),
    onclick: () => v.select(f), onmouseenter: () => v.hoverFrame(region ? null : f), onmouseleave: () => v.hoverFrame(null),
    oncontextmenu: e => { e.preventDefault(); if (f !== v.selected) v.select(f); runCtxMenu(v, f, e); },
  }, h('span', { class: 'nm' }, region ? (f.name || f.parentKey || '(' + (RUN_TYPES[f.kind] || f.kind) + ')') : (f.name || f.parentKey || '(unnamed)')), h('span', { class: 'ty' }, (RUN_TYPES[f.type || f.kind] || f.type || 'Frame') + (!region && f.hidden ? ' · hidden at load' : ''))));
  let n = 0;
  const exp = v.hierOpen || (v.hierOpen = new Set());
  // made or touched by the addon's own lines (anything else came from a template)
  const mine = x => !!((x.src && x.src.own) || (x.setBy && x.setBy.size) || x === sel);
  const walk = (f, depth) => {
    if (f !== v.rt.uiParent && v.isOwn(f)) {
      row(f, depth, false); n++;
      const regs = f.regions || [], kids = f.children || [];
      const tpl = [...regs.filter(r => !mine(r)), ...kids.filter(c => !mine(c) && !hasMine(c))];
      for (const r of regs) if (mine(r)) row(r, depth + 1, true);
      for (const c of kids) if (mine(c) || hasMine(c)) walk(c, depth + 1);
      if (tpl.length) {
        const open = exp.has(f);
        el.append(h('div', { class: 'row tplgrp', style: 'padding-left:' + (8 + (depth + 1) * 14) + 'px;opacity:.7', onclick: () => { open ? exp.delete(f) : exp.add(f); renderRunHier(v); } },
          h('span', { class: 'nm' }, (open ? '▾ ' : '▸ ') + tpl.length + ' template part' + (tpl.length > 1 ? 's' : '')), h('span', { class: 'ty' }, '')));
        if (open) for (const x of tpl) { if (x.kind === 'frame') walk(x, depth + 2); else row(x, depth + 2, true); }
      }
    } else for (const c of f.children || []) walk(c, depth);
  };
  const hasMine = f => (f.children || []).some(c => mine(c) || hasMine(c)) || (f.regions || []).some(mine);
  for (const r of v.rt.roots) walk(r, 0);
  if (!n) el.append(h('div', { class: 'empty' }, 'The addon made no frames at load.'));
  const later = createdLater(v);
  if (later.length) {
    el.append(h('div', { class: 'pgcat' }, 'Created later'));
    for (const x of later) el.append(h('div', { class: 'row', style: 'padding-left:8px', title: 'Made when this line runs, not at load. Click to build it here; right-click for its code.', onclick: () => buildLater(v, x),
      oncontextmenu: e => ctxMenu(e, [['Build it in the design view', () => buildLater(v, x)], ['Go to code (' + x.file.replace(/^.*[\\/]/, '') + ':' + x.line + ')', () => goToSource(x.file, x.line)]]) },
      h('span', { class: 'nm' }, x.name || '(unnamed ' + x.type + ')'), h('span', { class: 'ty' }, x.type + ' · ' + x.file.replace(/^.*[\\/]/, '') + ':' + x.line)));
  }
}

async function goToFunction(fn) {
  const lp = findLua(); if (!lp) return;
  await openFile(lp);
  const f = S.files.get(lp); if (!f || !f.model) return;
  const m = f.model.findMatches('function\\s+' + fn.replace(/[.:]/g, '[.:]') + '\\s*\\(', false, true, false, null, false)[0];
  if (m) { S.editor.revealLineInCenter(m.range.startLineNumber); S.editor.setPosition({ lineNumber: m.range.startLineNumber + 1, column: 2 }); S.editor.focus(); }
}

function colorField(el, tag) {
  const c = kid(el, tag);
  const v = c ? [c.getAttribute('r') || 1, c.getAttribute('g') || 1, c.getAttribute('b') || 1].map(x => Math.round(parseFloat(x) * 255).toString(16).padStart(2, '0')).join('') : 'ffffff';
  const a = c ? (c.getAttribute('a') || '1') : '1';
  const ci = h('input', { type: 'color', value: '#' + v });
  const ai = h('input', { type: 'number', min: '0', max: '1', step: '0.05', value: a, style: 'width:60px' });
  const apply = () => {
    const n = S.designer.ensure(el, tag);
    const hx = ci.value.slice(1);
    ['r', 'g', 'b'].forEach((k, i) => n.setAttribute(k, (parseInt(hx.slice(i * 2, i * 2 + 2), 16) / 255).toFixed(3).replace(/\.?0+$/, '') || '0'));
    n.setAttribute('a', ai.value);
    S.designer.commit();
  };
  ci.onchange = apply; ai.onchange = apply;
  return h('div', { class: 'f row' }, h('label', {}, 'Color'), ci, h('span', {}, 'alpha'), ai,
    c ? h('button', { class: 'ib', title: 'Remove color', onclick: () => { el.removeChild(c); S.designer.commit(); } }, '✕') : null);
}

const HANDLER_ARGS = { OnEvent: 'self, event, ...', OnUpdate: 'self, elapsed', OnClick: 'self, button, down', OnMouseDown: 'self, button', OnMouseUp: 'self, button', OnMouseWheel: 'self, delta', OnDragStart: 'self, button', OnSizeChanged: 'self, width, height', OnValueChanged: 'self, value, userInput', OnTextChanged: 'self, userInput', OnKeyDown: 'self, key', OnEnter: 'self, motion', OnLeave: 'self, motion', OnShow: 'self', OnHide: 'self', OnLoad: 'self', OnDragStop: 'self', OnEnterPressed: 'self', OnEscapePressed: 'self', OnEditFocusGained: 'self', OnEditFocusLost: 'self' };

function ownerName(el) {
  const parts = [];
  let e = el;
  while (e && e.parentElement && e.parentElement.tagName !== 'Ui') {
    const k = e.getAttribute('name') || e.getAttribute('parentKey');
    if (k && !['Frames', 'Layers', 'Layer'].includes(e.tagName)) parts.unshift(k.replace(/^\$parent/, ''));
    e = e.parentElement;
  }
  if (e) parts.unshift(e.getAttribute('name') || 'Frame');
  return parts.filter(Boolean).join('_').replace(/[^\w]/g, '');
}

async function toggleScript(el, n, on) {
  const d = S.designer;
  if (!on) {
    const sc = kid(el, 'Scripts'); const s = sc && kid(sc, n);
    if (s) { sc.removeChild(s); if (!sc.children.length) el.removeChild(sc); d.commit(); }
    return;
  }
  const fn = ownerName(el) + '_' + n;
  const sc = d.ensure(el, 'Scripts');
  const s = d.doc.createElement(n); s.setAttribute('function', fn); sc.appendChild(s);
  d.commit();
  const luaPath = findLua();
  if (!luaPath) { toast('Add a Lua file to write ' + fn + ' in.'); return; }
  if (!(await loadFile(luaPath))) return;
  if (!S.tabs.includes(luaPath)) { S.tabs.push(luaPath); renderTabs(); }
  const f = S.files.get(luaPath);
  const text = f.model.getValue();
  if (new RegExp('function\\s+' + fn + '\\s*\\(').test(text)) return;
  const stub = '\r\nfunction ' + fn + '(' + HANDLER_ARGS[n] + ')\r\n' + (n === 'OnDragStart' ? '\tself:StartMoving()\r\n' : n === 'OnDragStop' ? '\tself:StopMovingOrSizing()\r\n' : '\t\r\n') + 'end\r\n';
  const end = f.model.getFullModelRange();
  f.model.pushEditOperations([], [{ range: new monaco.Range(end.endLineNumber, end.endColumn, end.endLineNumber, end.endColumn), text: stub }], () => null);
  toast('Added ' + fn + ' to ' + base(luaPath));
}
function findLua() {
  if (!S.tree) return null;
  const all = [];
  const w = ns => ns.forEach(n => n.dir ? w(n.children) : /\.lua$/i.test(n.name) && all.push(n));
  w(S.tree.children);
  return (all.find(n => /^core\.lua$/i.test(n.name)) || all.find(n => n.name.toLowerCase() === base(S.project).toLowerCase() + '.lua') || all[0] || {}).path || null;
}

function needXml() {
  const f = designerTab();
  if (!f || f.live || !f.target) { openDesigner(); toast('Pick the XML file to add it to in the Designer, then click it again.'); return false; }
  return true;
}

const parchment = (l, t, r, b) => '<Frames><Frame parentKey="Parchment"><Anchors><Anchor point="TOPLEFT" x="' + l + '" y="' + t + '"/><Anchor point="BOTTOMRIGHT" x="' + r + '" y="' + b + '"/></Anchors><Layers><Layer level="BACKGROUND"><Texture parentKey="Bg" atlas="QuestBG-Parchment" setAllPoints="true"/></Layer></Layers></Frame></Frames>';

const TOOLS = [
  ['Windows', [
    { label: 'Window', tag: 'Frame', inherits: 'ButtonFrameTemplate', size: [380, 420], attrs: { movable: 'true', enableMouse: 'true' }, inner: parchment(4, -24, -6, 26) },
    { label: 'Portrait Window', tag: 'Frame', inherits: 'PortraitFrameTemplate', size: [338, 424], attrs: { movable: 'true', enableMouse: 'true' }, inner: parchment(2, -21, -2, 2) },
    { label: 'Basic Window', tag: 'Frame', inherits: 'BasicFrameTemplateWithInset', size: [300, 300], attrs: { movable: 'true', enableMouse: 'true' }, inner: parchment(4, -24, -6, 4) },
    { label: 'Default Panel', tag: 'Frame', inherits: 'DefaultPanelTemplate', size: [300, 300], attrs: { movable: 'true', enableMouse: 'true' }, inner: parchment(2, -21, -2, 2) },
    { label: 'Flat Panel', tag: 'Frame', inherits: 'DefaultPanelFlatTemplate', size: [300, 300], attrs: { movable: 'true', enableMouse: 'true' }, inner: parchment(2, -21, -2, 2) },
    { label: 'Simple Panel', tag: 'Frame', inherits: 'SimplePanelTemplate', size: [300, 300] },
    { label: 'Translucent', tag: 'Frame', inherits: 'TranslucentFrameTemplate', size: [260, 160] },
    { label: 'Dialog Border', tag: 'Frame', inherits: 'DialogBorderTemplate', size: [300, 160] },
    { label: 'Dialog Dark', tag: 'Frame', inherits: 'DialogBorderDarkTemplate', size: [300, 160] }]],
  ['Containers', [
    { label: 'Frame', tag: 'Frame', size: [200, 120] },
    { label: 'Inset', tag: 'Frame', inherits: 'InsetFrameTemplate', size: [200, 140] },
    { label: 'Backdrop Panel', tag: 'Frame', inherits: 'BackdropTemplate', size: [240, 160] },
    { label: 'Thin Border', tag: 'Frame', inherits: 'ThinBorderTemplate', size: [200, 120] },
    { label: 'Scroll Frame', tag: 'ScrollFrame', inherits: 'ScrollFrameTemplate', size: [220, 200] },
    { label: 'Scroll List', tag: 'Frame', inherits: 'WowScrollBoxList', size: [220, 200] },
    { label: 'Scroll Bar', tag: 'EventFrame', inherits: 'MinimalScrollBar', size: [8, 200] },
    { label: 'Tooltip', tag: 'GameTooltip', inherits: 'GameTooltipTemplate', attrs: { frameStrata: 'TOOLTIP' } },
    { label: 'Chat Messages', tag: 'ScrollingMessageFrame', size: [300, 120], attrs: { fade: 'false' } }]],
  ['Buttons', [
    { label: 'Button', tag: 'Button', inherits: 'UIPanelButtonTemplate', size: [120, 22], attrs: { text: 'Button' } },
    { label: 'Dynamic Button', tag: 'Button', inherits: 'UIPanelDynamicResizeButtonTemplate', size: [120, 22], attrs: { text: 'Button' } },
    { label: 'Big Button', tag: 'Button', inherits: 'MagicButtonTemplate', size: [140, 22], attrs: { text: 'Accept' } },
    { label: 'Menu Button', tag: 'Button', inherits: 'UIMenuButtonStretchTemplate', size: [120, 24], attrs: { text: 'Menu' } },
    { label: 'Close Button', tag: 'Button', inherits: 'UIPanelCloseButton' },
    { label: 'Square Button', tag: 'Button', inherits: 'UIPanelSquareButton', size: [26, 26] },
    { label: 'Icon Button', tag: 'Button', inherits: 'SquareIconButtonTemplate' },
    { label: 'Info Button', tag: 'Button', inherits: 'UIPanelInfoButton' },
    { label: 'Help Button', tag: 'Button', inherits: 'MainHelpPlateButton' },
    { label: 'Scroll Up', tag: 'Button', inherits: 'UIPanelScrollUpButtonTemplate' },
    { label: 'Scroll Down', tag: 'Button', inherits: 'UIPanelScrollDownButtonTemplate' },
    { label: 'Tab', tag: 'Button', inherits: 'PanelTabButtonTemplate', attrs: { text: 'Tab' } },
    { label: 'Top Tab', tag: 'Button', inherits: 'PanelTopTabButtonTemplate', attrs: { text: 'Tab' } },
    { label: 'Item Slot', tag: 'ItemButton', inherits: 'ItemButtonTemplate' }]],
  ['Choices', [
    { label: 'Check Box', tag: 'CheckButton', inherits: 'UICheckButtonTemplate' },
    { label: 'Settings Check', tag: 'CheckButton', inherits: 'SettingsCheckboxTemplate' },
    { label: 'Radio Button', tag: 'CheckButton', inherits: 'UIRadioButtonTemplate' },
    { label: 'Dropdown', tag: 'DropdownButton', inherits: 'WowStyle1DropdownTemplate', size: [150, 26] },
    { label: 'Filter Dropdown', tag: 'DropdownButton', inherits: 'WowStyle1FilterDropdownTemplate', size: [93, 22] },
    { label: 'Dropdown Style 2', tag: 'DropdownButton', inherits: 'WowStyle2DropdownTemplate', size: [150, 26] },
    { label: 'Old Dropdown', tag: 'Frame', inherits: 'UIDropDownMenuTemplate' }]],
  ['Input', [
    { label: 'Edit Box', tag: 'EditBox', inherits: 'InputBoxTemplate', size: [160, 22], attrs: { autoFocus: 'false' } },
    { label: 'Search Box', tag: 'EditBox', inherits: 'SearchBoxTemplate', size: [160, 22], attrs: { autoFocus: 'false' } },
    { label: 'Multi-line Box', tag: 'ScrollFrame', inherits: 'InputScrollFrameTemplate', size: [220, 100] },
    { label: 'Slider', tag: 'Slider', inherits: 'MinimalSliderTemplate', size: [180, 20], attrs: { minValue: '0', maxValue: '100', defaultValue: '50', valueStep: '1' } },
    { label: 'Slider + Steppers', tag: 'Frame', inherits: 'MinimalSliderWithSteppersTemplate', size: [220, 20] },
    { label: 'Options Slider', tag: 'Slider', inherits: 'OptionsSliderTemplate', size: [180, 17], attrs: { minValue: '0', maxValue: '100', defaultValue: '50', valueStep: '1' } },
    { label: 'Horizontal Slider', tag: 'Slider', inherits: 'HorizontalSliderTemplate', size: [180, 17], attrs: { minValue: '0', maxValue: '100', defaultValue: '50', valueStep: '1' } }]],
  ['Bars and timers', [
    { label: 'Status Bar', tag: 'StatusBar', size: [200, 16], attrs: { minValue: '0', maxValue: '100', defaultValue: '60' }, inner: '<BarTexture file="Interface\\TargetingFrame\\UI-StatusBar"/><BarColor r="0" g="0.8" b="0"/>' },
    { label: 'Health Bar', tag: 'StatusBar', size: [200, 16], attrs: { minValue: '0', maxValue: '100', defaultValue: '75' }, inner: '<BarTexture atlas="UI-HUD-UnitFrame-Player-PortraitOn-Bar-Health"/>' },
    { label: 'Cast Bar', tag: 'StatusBar', inherits: 'CastingBarFrameTemplate', size: [195, 13] },
    { label: 'Cooldown', tag: 'Cooldown', inherits: 'CooldownFrameTemplate', size: [36, 36] }]],
  ['Art and text', [
    { label: 'Icon', tag: 'Texture', size: [36, 36], attrs: { file: 'Interface\\Icons\\INV_Misc_QuestionMark' } },
    { label: 'Atlas', tag: 'Texture', attrs: { atlas: 'UI-HUD-ActionBar-IconFrame', useAtlasSize: 'true' } },
    { label: 'Solid Color', tag: 'Texture', size: [100, 40], color: [0, 0, 0, 0.6], layer: 'BACKGROUND' },
    { label: 'Divider', tag: 'Texture', size: [200, 8], attrs: { atlas: 'Options_HorizontalDivider' } },
    { label: 'Text', tag: 'FontString', inherits: 'GameFontNormal', attrs: { text: 'Text' }, layer: 'OVERLAY' },
    { label: 'White Text', tag: 'FontString', inherits: 'GameFontHighlight', attrs: { text: 'Text' }, layer: 'OVERLAY' },
    { label: 'Small Text', tag: 'FontString', inherits: 'GameFontNormalSmall', attrs: { text: 'Text' }, layer: 'OVERLAY' },
    { label: 'Title Text', tag: 'FontString', inherits: 'GameFontNormalLarge', attrs: { text: 'Title' }, layer: 'OVERLAY' },
    { label: 'Huge Text', tag: 'FontString', inherits: 'GameFontNormalHuge', attrs: { text: 'Title' }, layer: 'OVERLAY' },
    { label: 'Grey Text', tag: 'FontString', inherits: 'GameFontDisable', attrs: { text: 'Text' }, layer: 'OVERLAY' },
    { label: 'Red Text', tag: 'FontString', inherits: 'GameFontRed', attrs: { text: 'Text' }, layer: 'OVERLAY' },
    { label: 'Green Text', tag: 'FontString', inherits: 'GameFontGreen', attrs: { text: 'Text' }, layer: 'OVERLAY' },
    { label: 'Quest Text', tag: 'FontString', inherits: 'QuestFont', attrs: { text: 'Text' }, layer: 'OVERLAY' },
    { label: 'Number Text', tag: 'FontString', inherits: 'NumberFontNormal', attrs: { text: '99' }, layer: 'OVERLAY' }]],
  ['Models', [
    { label: 'NPC Model', tag: 'PlayerModel', size: [200, 260] },
    { label: 'Dress Up Model', tag: 'DressUpModel', size: [200, 260] },
    { label: 'Model Scene', tag: 'ModelScene', size: [200, 260] }]]
];

const TB = { q: '', closed: new Set(), thumbs: [] };
function toolAvailable(it) {
  if (!it.inherits || !S.data) return true;
  return !!(S.data.template(it.inherits) || S.data.fonts.get(it.inherits.toLowerCase()));
}
function thumbObserver() {
  if (TB.io) return TB.io;
  TB.io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { TB.io.unobserve(e.target); paintThumb(e.target); } }, { root: null, rootMargin: '200px' });
  return TB.io;
}
function paintThumb(cv) {
  if (!S.data || !cv.isConnected) return;
  try { renderThumb(cv, cv._spec, S.data, cv._w, cv._h); } catch (e) { console.error(e); }
  if (!TB.thumbs.includes(cv)) TB.thumbs.push(cv);
}
function repaintThumbs() {
  clearTimeout(TB.rt);
  TB.rt = setTimeout(() => { TB.thumbs = TB.thumbs.filter(c => c.isConnected); TB.thumbs.forEach(paintThumb); }, 250);
}
function thumbCanvas(spec, w, hh) {
  const cv = h('canvas', { class: 'tthumb' });
  cv._spec = spec; cv._w = w; cv._h = hh; cv.style.width = w + 'px'; cv.style.height = hh + 'px';
  if (S.data) thumbObserver().observe(cv);
  return cv;
}
function toolTile(it, onAdd) {
  return h('div', { class: 'ttile', title: (it.inherits || it.tag) + '\nClick to add', onclick: typeof onAdd === 'function' ? onAdd : (() => { if (needXml()) S.designer.add(it); }) },
    h('div', { class: 'tpic' }, S.data ? thumbCanvas(it, 112, 64) : h('span', { class: 'ti' }, it.tag.slice(0, 2))),
    h('b', {}, it.label), h('small', {}, it.inherits || it.tag));
}

function renderToolbox(side) {
  TB.thumbs = [];
  side.append(h('div', { class: 'panel-title' }, h('span', { class: 'grow' }, 'Toolbox')));
  const body = h('div', { class: 'panel-body' }); side.append(body);
  const q = h('input', { class: 'search', placeholder: 'Search the toolbox…', value: TB.q });
  const list = h('div', {});
  body.append(q, h('div', { class: 'note' }, 'Click to add. Frames go inside the selected frame; art and text go into the selected frame\'s layers.'), list);
  const fill = () => {
    list.innerHTML = '';
    const s = TB.q.toLowerCase();
    for (const [g, items] of TOOLS) {
      const shown = items.filter(it => toolAvailable(it) && (!s || (it.label + ' ' + (it.inherits || '') + ' ' + it.tag).toLowerCase().includes(s)));
      if (!shown.length) continue;
      const closed = TB.closed.has(g) && !s;
      list.append(h('div', { class: 'tgrp', onclick: () => { closed ? TB.closed.delete(g) : TB.closed.add(g); fill(); } }, h('b', {}, closed ? '▸' : '▾'), g, h('small', {}, String(shown.length))));
      if (!closed) list.append(h('div', { class: 'tgal' }, shown.map(toolTile)));
    }
    windowPartsGroup(list, s);
    { const lg = 'Learned from your addons', lib = Object.values(loadLib().templates).filter(t => /Frame|Button|Slider|EditBox|StatusBar|ScrollFrame|CheckButton|Texture|FontString|Cooldown|Model/.test(t.tag));
      const shown = lib.filter(t => !s || (t.name + ' ' + t.from).toLowerCase().includes(s));
      if (shown.length) {
        const closed = TB.closed.has(lg) && !s;
        list.append(h('div', { class: 'tgrp', onclick: () => { closed ? TB.closed.delete(lg) : TB.closed.add(lg); fill(); } }, h('b', {}, closed ? '▸' : '▾'), lg, h('small', {}, String(shown.length))));
        if (!closed) list.append(h('div', { class: 'tgal' }, shown.sort((a, b) => a.name.localeCompare(b.name)).map(t => {
          const it = { label: t.name.replace(/Template$/, ''), tag: t.tag, inherits: t.name, size: /FontString/.test(t.tag) ? null : (sizeOf(S.data && S.data.template(t.name) || document.createElement('x'))[0] ? null : [120, 40]), attrs: /FontString/.test(t.tag) ? { text: 'Text' } : (/Button/.test(t.tag) ? { text: 'Button' } : {}), layer: /FontString/.test(t.tag) ? 'OVERLAY' : null };
          const tile = toolTile(it, async () => { if (!needXml()) return; await ensureLearned(t.name); S.designer.add(it); });
          tile.title = t.name + '\nLearned from ' + t.from + '\nClick to add (its template' + (t.mixins.length ? ' and mixin code' : '') + ' are copied into this addon)';
          return tile;
        })));
      }
    }
    const ig = 'Images';
    const iclosed = !TB.closed.has('open:' + ig) && !s;
    list.append(h('div', { class: 'tgrp', onclick: () => { TB.closed.has('open:' + ig) ? TB.closed.delete('open:' + ig) : TB.closed.add('open:' + ig); fill(); } }, h('b', {}, iclosed ? '▸' : '▾'), ig));
    if (!iclosed) {
      if (!S.data) list.append(h('div', { class: 'note' }, 'Connect your game in Settings to see its images.'));
      else {
        const grid = h('div', { class: 'texgrid' });
        let n = 0;
        for (const [k, a] of Object.entries(S.data.atlas)) {
          if (s && !k.includes(s)) continue;
          if (++n > 120) break;
          grid.append(h('div', { class: 'texcell', title: a.name + ' (' + a.w + '×' + a.h + ')\nClick to add', onclick: () => { if (needXml()) S.designer.add({ label: 'Art', tag: 'Texture', attrs: { atlas: a.name, useAtlasSize: 'true' } }); } }, atlasThumb(a), h('small', {}, a.name)));
        }
        list.append(grid, h('div', { class: 'note' }, h('a', { href: '#', onclick: e => { e.preventDefault(); showPanel('tex'); } }, 'Browse every image and texture file…')));
      }
    }
    const tg = 'All game templates';
    const tclosed = !TB.closed.has('open:' + tg) && !s;
    list.append(h('div', { class: 'tgrp', onclick: () => { TB.closed.has('open:' + tg) ? TB.closed.delete('open:' + tg) : TB.closed.add('open:' + tg); fill(); } }, h('b', {}, tclosed ? '▸' : '▾'), tg));
    if (!tclosed) {
      if (!S.data) { list.append(h('div', { class: 'note' }, 'Connect your game in Settings to list Blizzard templates.')); return; }
      const all = [];
      for (const [, t] of S.data.templates) if (t.el.getAttribute('virtual') === 'true' && /Frame|Button|Slider|EditBox|StatusBar|ScrollFrame|CheckButton|Texture|FontString|Cooldown|Model/.test(t.el.tagName)) all.push(t);
      all.sort((a, b) => a.el.getAttribute('name').localeCompare(b.el.getAttribute('name')));
      const gal = h('div', { class: 'tgal' });
      let n = 0;
      for (const t of all) {
        const nm = t.el.getAttribute('name');
        if (s && !nm.toLowerCase().includes(s)) continue;
        if (++n > 200) break;
        const [sx] = sizeOf(t.el);
        gal.append(toolTile({ label: nm.replace(/Template$/, ''), tag: t.el.tagName, inherits: nm, size: sx ? null : (/FontString/.test(t.el.tagName) ? null : [120, 40]), attrs: /FontString/.test(t.el.tagName) ? { text: 'Text' } : (/Button/.test(t.el.tagName) ? { text: 'Button' } : {}), layer: /FontString/.test(t.el.tagName) ? 'OVERLAY' : null }));
      }
      list.append(gal);
      if (n > 200) list.append(h('div', { class: 'note' }, 'Showing the first 200. Search to narrow it down.'));
    }
  };
  let t; q.oninput = () => { clearTimeout(t); t = setTimeout(() => { TB.q = q.value; fill(); }, 180); };
  fill();
}

const NS_PIECES = [
  ['TopLeftCorner', 'Top Left Corner', [['TOPLEFT', 0, 0]], false, false],
  ['TopEdge', 'Top Edge (title bar)', [['TOPLEFT', 'c', 0], ['TOPRIGHT', '-c', 0]], false, false, 'h'],
  ['TopRightCorner', 'Top Right Corner', [['TOPRIGHT', 0, 0]], true, false],
  ['LeftEdge', 'Left Side', [['TOPLEFT', 0, 'c'], ['BOTTOMLEFT', 0, 'c']], false, false, 'v'],
  ['Center', 'Background', null],
  ['RightEdge', 'Right Side', [['TOPRIGHT', 0, 'c'], ['BOTTOMRIGHT', 0, 'c']], true, false, 'v'],
  ['BottomLeftCorner', 'Bottom Left Corner', [['BOTTOMLEFT', 0, 0]], false, true],
  ['BottomEdge', 'Bottom Edge', [['BOTTOMLEFT', 'c', 0], ['BOTTOMRIGHT', '-c', 0]], false, true, 'h'],
  ['BottomRightCorner', 'Bottom Right Corner', [['BOTTOMRIGHT', 0, 0]], true, true]];

function windowPartSpecs(name) {
  const L = S.data.nineSlice[name]; if (!L) return [];
  const out = [{ label: 'Whole Border', tag: 'Frame', inherits: 'NineSlicePanelTemplate', size: [300, 220], attrs: { setAllPoints: 'true' }, noAnchor: true, inner: '<KeyValues><KeyValue key="layoutType" value="' + name + '" type="string"/></KeyValues>', thumbAttrs: { setAllPoints: null } }];
  const atl = n => S.data.atlas[String(n || '').toLowerCase()];
  const tl = L.TopLeftCorner && atl(L.TopLeftCorner.atlas);
  const cw = tl ? Math.round(tl.w) : 0, chh = tl ? Math.round(tl.h) : 0;
  for (const [key, label, anchors, mh, mv, tile] of NS_PIECES) {
    const pl = L[key]; if (!pl || !pl.atlas || /%s/.test(pl.atlas) || !atl(pl.atlas)) continue;
    const mirror = pl.mirrorLayout != null ? pl.mirrorLayout : L.mirrorLayout;
    let inner = '';
    if (mirror && (mh || mv)) inner += '<TexCoords left="' + (mh ? 1 : 0) + '" right="' + (mh ? 0 : 1) + '" top="' + (mv ? 1 : 0) + '" bottom="' + (mv ? 0 : 1) + '"/>';
    const attrs = { atlas: pl.atlas, useAtlasSize: key === 'Center' ? null : 'true' };
    if (tile === 'h' || pl.atlas.startsWith('_')) attrs.horizTile = 'true';
    if (tile === 'v' || pl.atlas.startsWith('!')) attrs.vertTile = 'true';
    Object.keys(attrs).forEach(k => attrs[k] == null && delete attrs[k]);
    const anc = anchors ? anchors.map(([p, x, y]) => ({ point: p, x: x === 'c' ? cw : x === '-c' ? -cw : x, y: y === 'c' ? -chh : y === '-c' ? chh : y })) : null;
    if (anc && (key === 'LeftEdge' || key === 'RightEdge')) { anc[0].y = -chh; anc[1].y = chh; }
    out.push({ label, tag: 'Texture', layer: (pl.layer || 'BORDER').toUpperCase(), attrs, inner, anchors: key === 'Center' ? null : anc, fill: key === 'Center', size: key === 'Center' ? [120, 80] : null });
  }
  if (S.data.template('UIPanelCloseButton')) out.push({ label: 'Close Button', tag: 'Button', inherits: 'UIPanelCloseButton', anchors: [{ point: 'TOPRIGHT', x: 1, y: 0 }] });
  out.push({ label: 'Title Text', tag: 'FontString', inherits: 'GameFontNormal', attrs: { text: 'Title' }, layer: 'OVERLAY', anchors: [{ point: 'TOP', x: 0, y: -5 }] });
  return out;
}

function windowPartsGroup(list, s) {
  const g = 'Window parts';
  if (!S.data || !Object.keys(S.data.nineSlice || {}).length) return;
  const names = Object.keys(S.data.nineSlice).filter(n => S.data.nineSlice[n].TopLeftCorner).sort();
  if (!TB.ns || !names.includes(TB.ns)) TB.ns = names.includes('ButtonFrameTemplateNoPortrait') ? 'ButtonFrameTemplateNoPortrait' : names[0];
  const closed = TB.closed.has(g) && !s;
  list.append(h('div', { class: 'tgrp', onclick: () => { closed ? TB.closed.delete(g) : TB.closed.add(g); renderSide(); } }, h('b', {}, closed ? '▸' : '▾'), g, h('small', {}, String(names.length) + ' styles')));
  if (closed) return;
  const styleGal = h('div', { class: 'tstyles' });
  for (const n of names) {
    const spec = { label: n, tag: 'Frame', inherits: 'NineSlicePanelTemplate', size: [150, 100], inner: '<KeyValues><KeyValue key="layoutType" value="' + n + '" type="string"/></KeyValues>' };
    styleGal.append(h('div', { class: 'tstyle' + (n === TB.ns ? ' on' : ''), title: n, onclick: () => { TB.ns = n; renderSide(); } }, thumbCanvas(spec, 74, 50), h('small', {}, n.replace(/Template|Layout/g, ''))));
  }
  list.append(h('div', { class: 'note' }, 'Pick a border style, then click its pieces to add them to the selected frame. Each piece snaps to its place.'), styleGal);
  const parts = windowPartSpecs(TB.ns).filter(it => !s || it.label.toLowerCase().includes(s));
  list.append(h('div', { class: 'tgal' }, parts.map(toolTile)));
}

function atlasThumb(a, size = 64) {
  const sc = Math.min(size / a.w, size / a.h, 1);
  const w = Math.max(1, Math.round(a.w * sc)), hh = Math.max(1, Math.round(a.h * sc));
  const tw = a.tw || (a.r - a.l), th = a.th || (a.b - a.t);
  const el = h('div', { class: 'thumb', style: `width:${w}px;height:${hh}px;background-size:${tw * sc}px ${th * sc}px;background-position:${-a.l * sc}px ${-a.t * sc}px` });
  el._bg = `url("wowtex://tex/${a.file}")`;
  thumbBgObserver().observe(el);
  return el;
}
function thumbBgObserver() {
  if (TB.bio) return TB.bio;
  TB.bio = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { TB.bio.unobserve(e.target); e.target.style.backgroundImage = e.target._bg; } }, { root: null, rootMargin: '200px' });
  return TB.bio;
}

function pickTex(kind, value) {
  const el = S.designer.selected;
  if (el && !['FontString', 'ButtonText', 'Frame', 'Button', 'CheckButton'].includes(el.tagName) && /Texture$/.test(el.tagName) && designTarget()) {
    el.removeAttribute(kind === 'atlas' ? 'file' : 'atlas');
    el.setAttribute(kind, value);
    S.designer.commit();
    toast('Set ' + kind + ' to ' + value);
  } else { navigator.clipboard.writeText(value); toast('Copied ' + value + '. Select a texture in the designer to apply it directly.'); }
}

function texCell(p, nice) {
  return h('div', { class: 'texcell', title: nice, onclick: () => pickTex('file', nice) }, h('img', { class: 'thumb', loading: 'lazy', src: 'wowtex://tex/' + encodeURIComponent(p) }), h('small', {}, base(nice)));
}

function texFiles(box, prefix, files) {
  const grid = h('div', { class: 'texgrid' }); box.append(grid);
  let i = 0;
  const more = () => {
    const end = Math.min(files.length, i + 120);
    for (; i < end; i++) {
      const p = prefix + files[i];
      grid.append(texCell(p, p.replace(/\//g, '\\').replace(/(^|\\)(\w)/g, (m, a, b) => a + b.toUpperCase())));
    }
    if (i < files.length) { const sen = h('div', { class: 'texsen' }); grid.append(sen); const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); sen.remove(); more(); } }); io.observe(sen); }
  };
  more();
}

async function texTree(box, prefix, depth) {
  S.texOpen = S.texOpen || new Set();
  const d = await safe(() => wd.wow.textureDir(prefix)) || { dirs: [], files: [] };
  box.innerHTML = '';
  for (const { name, count } of d.dirs) {
    const key = prefix + name + '/';
    const kids = h('div', { class: 'texkids' });
    const open = S.texOpen.has(key);
    const row = h('div', { class: 'texdir' + (open ? ' open' : ''), style: 'padding-left:' + (16 + depth * 16) + 'px', onclick: () => {
      if (S.texOpen.has(key)) { S.texOpen.delete(key); row.classList.remove('open'); kids.innerHTML = ''; }
      else { S.texOpen.add(key); row.classList.add('open'); texTree(kids, key, depth + 1); }
    } }, h('i', { class: 'chev' }), h('span', { class: 'grow' }, name.trim().replace(/^\w/, c => c.toUpperCase())), h('em', {}, count.toLocaleString()));
    box.append(row, kids);
    if (open) texTree(kids, key, depth + 1);
  }
  if (d.files.length) texFiles(box, prefix, d.files);
  if (!d.dirs.length && !d.files.length && !prefix) box.append(h('div', { class: 'note' }, 'No texture files found in this game install.'));
}

function renderTextures(side) {
  side.append(h('div', { class: 'panel-title' }, h('span', { class: 'grow' }, 'Textures and atlases')));
  const body = h('div', { class: 'panel-body' }); side.append(body);
  if (!S.data) { body.append(h('div', { class: 'empty' }, 'Connect your game in Settings to browse its textures.')); return; }
  const mode = S.texMode || 'atlas';
  body.append(h('div', { class: 'seg' }, h('button', { class: mode === 'atlas' ? 'on' : '', onclick: () => { S.texMode = 'atlas'; renderSide(); } }, 'Atlases'), h('button', { class: mode === 'file' ? 'on' : '', onclick: () => { S.texMode = 'file'; renderSide(); } }, 'Texture files')));
  const q = h('input', { class: 'search', placeholder: mode === 'atlas' ? 'Search ' + Object.keys(S.data.atlas).length + ' atlases…' : 'Search texture files (optional)…', value: S.texQ || '' });
  const grid = h('div', { class: 'texgrid' });
  body.append(q, grid);
  let timer;
  const fill = async () => {
    S.texQ = q.value;
    const s = q.value.toLowerCase().trim();
    grid.innerHTML = '';
    if (mode === 'atlas') {
      let n = 0;
      for (const [k, a] of Object.entries(S.data.atlas)) {
        if (s && !k.includes(s)) continue;
        if (++n > 240) break;
        grid.append(h('div', { class: 'texcell', title: a.name + ' (' + a.w + '×' + a.h + ')', onclick: () => pickTex('atlas', a.name) }, atlasThumb(a), h('small', {}, a.name)));
      }
      if (!n) grid.append(h('div', { class: 'note' }, 'No atlases match.'));
    } else {
      if (s.length < 3) { grid.className = 'textree'; texTree(grid, 'interface/', 0); return; }
      grid.className = 'texgrid';
      const res = await safe(() => wd.wow.searchTextures(s.replace(/\\/g, '/'), 200)) || [];
      for (const p of res) {
        const nice = p.replace(/\//g, '\\').replace(/(^|\\)(\w)/g, (m, a, b) => a + b.toUpperCase());
        grid.append(texCell(p, nice));
      }
      if (!res.length) grid.append(h('div', { class: 'note' }, 'No textures match.'));
    }
  };
  q.oninput = () => { clearTimeout(timer); timer = setTimeout(fill, 200); };
  fill();
}

function renderApi(side) {
  side.append(h('div', { class: 'panel-title' }, h('span', { class: 'grow' }, 'WoW API')));
  const body = h('div', { class: 'panel-body' }); side.append(body);
  if (!S.api) { body.append(h('div', { class: 'empty' }, 'Connect your game in Settings to load the API documentation from it.')); return; }
  const tab = S.apiTab || 'functions';
  body.append(h('div', { class: 'seg' }, [['functions', 'Functions'], ['widgets', 'Widgets'], ['events', 'Events'], ['enums', 'Enums']].map(([k, l]) => h('button', { class: tab === k ? 'on' : '', onclick: () => { S.apiTab = k; renderSide(); } }, l))));
  const q = h('input', { class: 'search', placeholder: 'Search…', value: S.apiQ || '' });
  const list = h('div', { class: 'apilist' });
  const doc = h('div', { class: 'apidoc' });
  body.append(q, list, doc);
  const items = [];
  if (tab === 'functions') for (const [k, f] of Object.entries(S.api.functions)) items.push({ k, f, kind: 'fn' });
  if (tab === 'widgets') for (const [w, fs] of Object.entries(S.api.widgets)) for (const f of fs) items.push({ k: w.replace(/API$/, '') + ':' + f.name, f, kind: 'fn' });
  if (tab === 'events') for (const [k, e] of Object.entries(S.api.events)) items.push({ k, e, kind: 'ev' });
  if (tab === 'enums') for (const [k, e] of Object.entries(S.api.enums)) items.push({ k: 'Enum.' + k, e, kind: 'en' });
  items.sort((a, b) => a.k.localeCompare(b.k));
  const show = it => {
    doc.innerHTML = '';
    let md = '', ins = it.k;
    if (it.kind === 'fn') { md = describe(it.f); ins = it.k + '(' + it.f.args.map(a => a.name).join(', ') + ')'; }
    else if (it.kind === 'ev') { md = '**' + it.k + '**\n\n' + (it.e.doc || '') + (it.e.payload.length ? '\n\nPayload: ' + it.e.payload.map(p => '`' + p.name + '` ' + p.type + (p.nilable ? ' (may be nil)' : '')).join(', ') : '\n\nNo payload.'); ins = '"' + it.k + '"'; }
    else md = '**' + it.k + '**\n\n' + it.e.map(v => '- `' + v.name + '` = ' + v.value).join('\n');
    doc.append(h('div', { html: mdToHtml(md) }), h('div', { class: 'btnrow' },
      h('button', { onclick: () => insertText(ins) }, 'Insert'),
      h('button', { onclick: () => openLink('https://warcraft.wiki.gg/wiki/' + (it.kind === 'ev' ? it.k : 'API_' + it.k.replace(':', '_'))) }, 'Warcraft Wiki')));
  };
  let timer;
  const fill = () => {
    S.apiQ = q.value;
    const s = q.value.toLowerCase();
    list.innerHTML = '';
    let n = 0;
    for (const it of items) {
      if (s && !it.k.toLowerCase().includes(s)) continue;
      if (++n > 400) break;
      list.append(h('div', { class: 'row', title: apiTip(it), 'data-tt-icon': WF[it.kind === 'fn' ? 'lua' : it.kind === 'ev' ? 'toc' : 'json'], 'data-tt-sub': it.kind === 'fn' ? (tab === 'widgets' ? 'Widget method' : 'API function') : it.kind === 'ev' ? 'Event' : 'Enum', 'data-tt-color': it.kind === 'fn' ? 'rare' : it.kind === 'ev' ? 'uncommon' : 'epic', onclick: e => { list.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); e.currentTarget.classList.add('sel'); show(it); } }, h('span', { class: 'nm' }, it.k)));
    }
  };
  q.oninput = () => { clearTimeout(timer); timer = setTimeout(fill, 150); };
  fill();
}

function apiTip(it) {
  const L = [it.k];
  const t = x => x.name + (x.type ? ' (' + x.type + (x.nilable ? ', optional' : '') + ')' : '');
  if (it.kind === 'fn') {
    const f = it.f;
    if (f.doc) L.push('"' + String(f.doc).replace(/\s+/g, ' ').slice(0, 220) + '"');
    if (f.args && f.args.length) { L.push('Arguments'); for (const a of f.args) L.push(' - ' + t(a)); }
    if (f.returns && f.returns.length) { L.push('Returns'); for (const r of f.returns) L.push(' - ' + t(r)); }
  } else if (it.kind === 'ev') {
    if (it.e.doc) L.push('"' + String(it.e.doc).replace(/\s+/g, ' ').slice(0, 220) + '"');
    if (it.e.payload && it.e.payload.length) { L.push('Payload'); for (const p of it.e.payload) L.push(' - ' + t(p)); }
  } else {
    L.push(it.e.length + ' values');
    for (const v of it.e.slice(0, 8)) L.push(' - ' + v.name + ' = ' + v.value);
  }
  return L.join('\n');
}
function mdToHtml(md) {
  return md.split('```').map((part, i) => i % 2 ? '<pre>' + esc(part.replace(/^lua\n/, '').trim()) + '</pre>' :
    esc(part).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/_(.+?)_/g, '<i>$1</i>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/^- (.*)$/gm, '<li>$1</li>').replace(/\n\n/g, '<br><br>').replace(/\n/g, ' ')).join('');
}

function insertText(t) {
  const f = S.active && S.files.get(S.active);
  if (!f || !f.model) { navigator.clipboard.writeText(t); toast('Copied ' + t); return; }
  const sel = S.editor.getSelection();
  S.editor.executeEdits('api', [{ range: sel, text: t, forceMoveMarkers: true }]);
  S.editor.focus();
}

function renderSettings(side) {
  side.append(h('div', { class: 'panel-title' }, h('span', { class: 'grow' }, 'Settings')));
  const body = h('div', { class: 'panel-body' }); side.append(body);
  body.append(h('div', { class: 'pst' }, 'World of Warcraft'));
  body.append(h('div', { class: 'note' }, S.game ? 'Connected to ' + (S.game.folder || S.game.product) + (S.game.version ? ' (' + S.game.version + ')' : '') + ' in ' + S.game.root : 'Not connected. Textures, templates and the API come from your own game install.'));
  body.append(h('div', { class: 'btnrow' }, h('button', { class: 'primary', onclick: connectWizard }, S.game ? 'Change game…' : 'Connect game…')));
  body.append(h('div', { class: 'pst' }, 'Battle.net (optional)'));
  const bn = h('div', {}); body.append(bn); renderBnet(bn);
  body.append(h('div', { class: 'pst' }, 'Appearance'));
  const th = h('select', { onchange: e => { S.settings.theme = e.target.value; applyTheme(S.settings.theme); wd.settings.set({ theme: S.settings.theme }); } },
    [['wow', 'World of Warcraft'], ['dark', 'Dark'], ['light', 'Light'], ['blue', 'Blue']].map(([v, l]) => h('option', { value: v, selected: (S.settings.theme || 'wow') === v }, l)));
  body.append(h('div', { class: 'f row' }, h('label', {}, 'Color theme'), th));
  const tt = h('select', { onchange: e => { S.settings.tooltips = e.target.value; setTooltipMode(S.settings.tooltips); wd.settings.set({ tooltips: S.settings.tooltips }); } },
    [['game', 'Game tooltips'], ['regular', 'Regular tooltips']].map(([v, l]) => h('option', { value: v, selected: (S.settings.tooltips || 'game') === v }, l)));
  body.append(h('div', { class: 'f row', title: 'Tooltips\nGame tooltips look like World of Warcraft tooltips, with icons and coloured text.\nRegular tooltips use the plain system style.' }, h('label', {}, 'Tooltips'), tt));
  body.append(h('div', { class: 'pst' }, 'Editor'));
  const fs = h('input', { type: 'number', min: '9', max: '30', value: String(S.settings.fontSize || 14), style: 'width:70px', onchange: e => { S.settings.fontSize = +e.target.value; S.editor.updateOptions({ fontSize: S.settings.fontSize }); wd.settings.set({ fontSize: S.settings.fontSize }); } });
  body.append(h('div', { class: 'f row' }, h('label', {}, 'Font size'), fs));
  const mm = h('input', { type: 'checkbox', checked: S.settings.minimap !== false, onchange: e => { S.settings.minimap = e.target.checked; S.editor.updateOptions({ minimap: { enabled: e.target.checked } }); wd.settings.set({ minimap: e.target.checked }); } });
  body.append(h('label', { class: 'chk' }, mm, 'Show minimap'));
  body.append(h('div', { class: 'pst' }, 'Links'));
  const lt = h('select', { onchange: e => { S.settings.linkTarget = e.target.value || null; wd.settings.set({ linkTarget: S.settings.linkTarget }); } },
    [['', 'Ask every time'], ['app', 'Open in app tab'], ['browser', 'Open in browser']].map(([v, l]) => h('option', { value: v, selected: (S.settings.linkTarget || '') === v }, l)));
  body.append(h('div', { class: 'f row' }, h('label', {}, 'Open links'), lt));
  body.append(h('div', { class: 'pst' }, 'References'));
  for (const [l, u] of [['Warcraft Wiki: World of Warcraft API', 'https://warcraft.wiki.gg/wiki/World_of_Warcraft_API'], ['Warcraft Wiki: Widget API', 'https://warcraft.wiki.gg/wiki/Widget_API'], ['Warcraft Wiki: XML schema', 'https://warcraft.wiki.gg/wiki/XML_schema'], ['Wowhead', 'https://www.wowhead.com'], ['Blizzard UI source (Gethe)', 'https://github.com/Gethe/wow-ui-source']])
    body.append(h('div', { class: 'row link', onclick: () => openLink(u) }, h('span', { class: 'nm' }, l)));
}

async function connectWizard() {
  let roots = await safe(() => wd.wow.detect()) || [];
  if (S.settings.wowRoot && !roots.includes(S.settings.wowRoot)) roots.unshift(S.settings.wowRoot);
  const rootSel = h('select', {}, roots.map(r => h('option', { value: r, selected: r === S.settings.wowRoot }, r)));
  const flSel = h('select', {});
  const fillFl = async () => {
    flSel.innerHTML = '';
    const fl = await safe(() => wd.wow.flavors(rootSel.value)) || [];
    for (const f of fl) flSel.append(h('option', { value: f.product, selected: f.product === S.settings.product }, (f.folder || f.product) + ' (' + f.version + ')'));
  };
  rootSel.onchange = fillFl;
  const browse = h('button', { onclick: async () => { const p = await safe(() => wd.wow.pickFolder()); if (p) { if (![...rootSel.options].some(o => o.value === p)) rootSel.append(h('option', { value: p }, p)); rootSel.value = p; fillFl(); } } }, 'Browse…');
  if (roots.length) await fillFl();
  const r = await modal('Connect World of Warcraft', [
    h('div', { class: 'note' }, 'Pick your World of Warcraft folder (the one with .build.info) and the game version. Nothing in the game is changed; files are only read.'),
    fld('Game folder', h('div', { class: 'row' }, rootSel, browse)), fld('Version', flSel)],
    [{ label: 'Cancel', value: null }, { label: 'Connect', cls: 'primary', run: () => rootSel.value && flSel.value ? { root: rootSel.value, product: flSel.value } : false }]);
  if (r) await connect(r.root, r.product);
}

async function connect(root, product) {
  loading('Opening your game files');
  try {
    S.game = await wd.wow.connect(root, product);
    S.settings.wowRoot = root; S.settings.product = product;
    const { data, api } = await loadGame(loading);
    S.data = data; S.api = api; registerLib();
    data.localDir = S.project; data.addonName = S.project ? base(S.project) : null;
    mctx.api = api; mctx.data = data;
    S.designer.data = data;
    data.onAsset = () => { S.designer.queueDraw(); repaintThumbs(); };
    data.npcName = npcName;
    S.npcs = null; S.npcIndex = null; S.npcLoading = null;
    ensureNpcs();
    document.querySelectorAll('#dl-templates,#dl-fonts').forEach(x => x.remove());
    await indexProjectXml();
    S.iface = data.iface || S.iface;
    setGamePill(); fillFlavors();
    for (const [, f] of S.files) if (f.model) lint(f.model);
    if (designerTab()) layoutDesigner(true);
    renderSide();
    toast('Loaded ' + data.templates.size + ' templates, ' + Object.keys(data.atlas).length + ' atlases and ' + Object.keys(api.functions).length + ' API functions');
  } catch (e) { S.game = null; toast('Could not read the game: ' + e.message, true); setGamePill(); }
  loading(null);
}
function setGamePill() {
  const p = $('#gamepill');
  p.textContent = S.game ? (S.game.folder || S.game.product) + (S.game.version ? ' (' + S.game.version + ')' : '') : 'Game not connected';
  p.classList.toggle('ok', !!S.game);
  $('#st-game').textContent = S.game ? 'Game: ' + (S.game.folder || S.game.product) : '';
}

function luaName(n) { return n.replace(/[^\w]/g, '') || 'MyAddon'; }

async function newAddon() {
  const addonsDir = await safe(() => wd.wow.addonsDir());
  let where = S.settings.newParent || addonsDir || '';
  const name = h('input', { value: 'MyAddon' });
  const title = h('input', { value: 'My Addon' });
  const author = h('input', { value: S.settings.author || '' });
  const notes = h('input', { value: '' });
  const whereLbl = h('span', { class: 'note', style: 'flex:1;overflow:hidden;text-overflow:ellipsis' }, where || 'Choose a folder');
  const pick = h('button', { onclick: async () => { const p = await safe(() => wd.project.pickParent()); if (p) { where = p; whereLbl.textContent = p; } } }, 'Browse…');
  const kind = h('select', {}, h('option', { value: 'window' }, 'Window (movable frame with a title and close button)'), h('option', { value: 'blank' }, 'Blank layout'), h('option', { value: 'code' }, 'Code only (no XML)'));
  const installedFl = S.settings.wowRoot ? (await safe(() => wd.wow.flavors(S.settings.wowRoot)) || []) : [];
  const curGame = gameOfProduct(S.settings.product);
  const gameSel = h('select', {}, Object.entries(GAMES).map(([g, v]) => h('option', { value: g, selected: g === curGame }, v.label)));
  name.oninput = () => { title.value = name.value.replace(/([a-z])([A-Z])/g, '$1 $2'); };
  const r = await modal('New Addon', [
    fld('Game version', gameSel),
    fld('Folder name', name), fld('Title', title), fld('Author', author), fld('Notes', notes), fld('Start with', kind),
    fld('Create in', h('div', { class: 'row' }, whereLbl, pick)),
    addonsDir && where === addonsDir ? h('div', { class: 'note' }, 'This is your game\'s AddOns folder, so a /reload in game picks up your changes right away.') : null],
    [{ label: 'Cancel', value: null }, { label: 'Create', cls: 'primary', run: () => name.value.trim() && where ? true : (toast('Pick a name and a folder.', true), false) }]);
  if (!r) return;
  const N = luaName(name.value.trim());
  const files = {};
  const g = gameSel.value;
  const toc = ['## Interface: ' + (g === curGame && S.data ? (S.iface || GAMES[g].iface) : GAMES[g].iface), '## Title: ' + title.value, notes.value ? '## Notes: ' + notes.value : null, author.value ? '## Author: ' + author.value : null, '## Version: 1.0.0', '## SavedVariables: ' + N + 'DB', '', 'Core.lua'];
  if (kind.value !== 'code') toc.push('Layout.xml');
  files[name.value.trim() + '.toc'] = toc.filter(x => x != null).join('\r\n') + '\r\n';
  const core = [
    'local addonName, ns = ...', '',
    'local f = CreateFrame("Frame")', 'f:RegisterEvent("ADDON_LOADED")',
    'f:SetScript("OnEvent", function(self, event, name)', '\tif event == "ADDON_LOADED" and name == addonName then',
    '\t\t' + N + 'DB = ' + N + 'DB or {}', '\t\tself:UnregisterEvent("ADDON_LOADED")', '\tend', 'end)', '',
    'SLASH_' + N.toUpperCase() + '1 = "/' + N.toLowerCase() + '"',
    'SlashCmdList["' + N.toUpperCase() + '"] = function(msg)',
    kind.value === 'window' ? '\t' + N + 'Frame:SetShown(not ' + N + 'Frame:IsShown())' : '\tprint("' + title.value + ' loaded")', 'end', ''];
  if (kind.value === 'window') core.push('function ' + N + 'Frame_OnLoad(self)', '\tButtonFrameTemplate_HidePortrait(self)', '\tself:SetTitle("' + title.value.replace(/"/g, '\\"') + '")', '\tself:RegisterForDrag("LeftButton")', 'end', '',
    'function ' + N + 'Frame_OnDragStart(self)', '\tself:StartMoving()', 'end', '', 'function ' + N + 'Frame_OnDragStop(self)', '\tself:StopMovingOrSizing()', 'end', '');
  files['Core.lua'] = core.join('\r\n');
  if (kind.value === 'window') files['Layout.xml'] = ['<?xml version="1.0" encoding="UTF-8"?>', UI_HEADER,
    '\t<Frame name="' + N + 'Frame" parent="UIParent" inherits="ButtonFrameTemplate" movable="true" enableMouse="true" clampedToScreen="true" toplevel="true">',
    '\t\t<Size x="380" y="420"/>', '\t\t<Anchors>', '\t\t\t<Anchor point="CENTER"/>', '\t\t</Anchors>',
    '\t\t<Frames>', '\t\t\t<Frame parentKey="Parchment">', '\t\t\t\t<Anchors>', '\t\t\t\t\t<Anchor point="TOPLEFT" x="4" y="-24"/>', '\t\t\t\t\t<Anchor point="BOTTOMRIGHT" x="-6" y="26"/>', '\t\t\t\t</Anchors>',
    '\t\t\t\t<Layers>', '\t\t\t\t\t<Layer level="BACKGROUND">', '\t\t\t\t\t\t<Texture parentKey="Bg" atlas="QuestBG-Parchment" setAllPoints="true"/>', '\t\t\t\t\t</Layer>', '\t\t\t\t</Layers>', '\t\t\t</Frame>', '\t\t</Frames>',
    '\t\t<Scripts>', '\t\t\t<OnLoad function="' + N + 'Frame_OnLoad"/>', '\t\t\t<OnDragStart function="' + N + 'Frame_OnDragStart"/>', '\t\t\t<OnDragStop function="' + N + 'Frame_OnDragStop"/>', '\t\t</Scripts>',
    '\t</Frame>', '</Ui>', ''].join('\r\n');
  else if (kind.value === 'blank') files['Layout.xml'] = ['<?xml version="1.0" encoding="UTF-8"?>', UI_HEADER, '</Ui>', ''].join('\r\n');
  S.settings.author = author.value; S.settings.newParent = where;
  wd.settings.set({ author: author.value, newParent: where });
  const dir = await safe(() => wd.project.create(where, { name: name.value.trim(), files }), 'New Addon');
  if (dir) {
    const prod = g !== curGame && installedFl.find(x => gameOfProduct(x.product) === g);
    if (prod) await switchFlavor(prod.product);
    await openProject(dir); toast('Created ' + base(dir) + ' for ' + GAMES[g].label);
  }
}

async function installAddon() {
  if (!S.project) { toast('Open an addon first.'); return; }
  await saveAll();
  const ad = await safe(() => wd.wow.addonsDir());
  if (!ad) { toast('Connect your game in Settings first.', true); return; }
  if (S.project.replace(/[\\/]+$/, '').toLowerCase().startsWith(ad.toLowerCase())) { toast('This addon already lives in your AddOns folder. Type /reload in game to see changes.'); return; }
  const r = await safe(() => wd.project.install(S.project, ad), 'Install');
  if (r) toast('Copied ' + r.files + ' files to ' + r.dest + '. Type /reload in game.');
}

function renderWelcome() {
  return VSC.renderWatermark();
}
function renderWelcomeOld() {
  const w = $('#welcome'); w.innerHTML = '';
  w.append(h('div', { class: 'wel' },
    h('h1', {}, 'VS: ', h('span', { style: 'color:#ffd100' }, 'WoW'), ' Developer'),
    h('p', {}, 'Write and visually design World of Warcraft addons with your game\'s own textures, templates and API.'),
    h('div', { class: 'btnrow' }, h('button', { class: 'primary', onclick: newAddon }, 'New Addon'), h('button', { onclick: openAddon }, 'Open Addon'), !S.game ? h('button', { onclick: connectWizard }, 'Connect game') : null),
    (S.settings.recent || []).length ? h('div', {}, h('div', { class: 'pst' }, 'Recent'), S.settings.recent.map(p => h('div', { class: 'row link', onclick: () => openProject(p) }, h('span', { class: 'nm' }, base(p)), h('span', { class: 'ty' }, p)))) : null));
}

async function start() {
  S.settings = await safe(() => wd.settings.get()) || {};
  applyTheme(S.settings.theme || 'wow');
  initTooltips(S.settings.tooltips || 'game');
  if (wd.update && wd.update.onState) wd.update.onState(st => {
    if (st.status === 'downloading') toast('Downloading update ' + st.version + '...');
    if (st.status !== 'ready' || $('.toast.upd')) return;
    VSC.flushSession();
    $('#toasts').append(h('div', { class: 'toast upd' }, 'Version ' + st.version + ' is ready. ', h('button', { class: 'primary', onclick: async () => { await saveAll(); await VSC.flushSession(); wd.update.restart(); } }, 'Restart to update')));
  });
  buildShell();
  if (wd.app.onOpenLink) wd.app.onOpenLink(u => openLink(u));
  const CTX = { livePreview, S, h, $, wd, toast, modal, ask, safe, base, monaco, openProject, openFile, activate, closeTab, saveFile, saveAll, newAddon, openAddon, renderSide, showPanel, refreshTree, newFileIn, newFolderIn, renamePath, deletePath, findToc, offerTocAdd, installAddon, connectWizard, renderWelcome, switchFlavor, lintText, reloadOpen, addActivity, renderTabs, openLink, openGithub, openWeb, ctxMenu, fileKind, openDesigner, designTarget, closeDesignerCol, designerTab, runAddon: () => runAddonTab(CTX) };
  CTXREF.ctx = CTX;
  initGh(CTX);
  VS = await initVS(CTX);
  VSC.initVSCode(CTX);
  renderSide();
  renderWelcome();
  if (S.settings.res) S.designer.res = S.settings.res.split('x').map(Number);
  if (S.settings.uiScale) S.designer.uiScale = S.settings.uiScale;
  if (S.settings.minimap === false) S.editor.updateOptions({ minimap: { enabled: false } });
  setGamePill();
  if (S.settings.wowRoot && S.settings.product) await connect(S.settings.wowRoot, S.settings.product);
  else {
    const found = await safe(() => wd.wow.detect()) || [];
    if (found.length) connectWizard();
  }
  fillFlavors();
  if (!(await VSC.restoreSession())) { if (S.settings.lastProject && await safe(() => wd.project.exists(S.settings.lastProject))) await openProject(S.settings.lastProject); }
  window.addEventListener('beforeunload', () => { VSC.flushSession(); });
  if (!S.settings.tourDone) { const t = setInterval(() => { if (document.querySelector('.modal-bg')) return; clearInterval(t); startTour(CTX, () => { S.settings.tourDone = true; wd.settings.set({ tourDone: true }); }); }, 800); }
}
start();
