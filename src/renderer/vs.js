import { startTour } from './tour.js';
import { WI } from './wowicons.js';
let X;
const I = {
  back: '<path d="M15 6l-6 6 6 6"/>', fwd: '<path d="M9 6l6 6-6 6"/>',
  newi: '<path d="M13 3H6v18h12V8z"/><path d="M13 3v5h5"/><path d="M12 12v6M9 15h6" stroke="#89d185"/>',
  open: '<path d="M3 7h6l2 2h10v10H3z"/>', save: '<path d="M5 4h12l3 3v13H5z"/><path d="M8 4v5h8V4M8 20v-6h8v6"/>',
  saveall: '<path d="M7 7h10l3 3v11H7z"/><path d="M4 4h10M4 4v13"/><path d="M10 7v4h6V7"/>',
  undo: '<path d="M9 7L4 12l5 5"/><path d="M4 12h11a5 5 0 010 10h-3"/>', redo: '<path d="M15 7l5 5-5 5"/><path d="M20 12H9a5 5 0 000 10h3"/>',
  play: '<path d="M7 5l12 7-12 7z" fill="#89d185" stroke="#89d185"/>', search: '<circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/>',
  refresh: '<path d="M20 11a8 8 0 10-2 6"/><path d="M20 4v7h-7"/>', collapse: '<rect x="4" y="4" width="16" height="16"/><path d="M8 12h8"/>',
  showall: '<path d="M4 4h7v7H4zM13 13h7v7h-7z"/><path d="M13 4h7v7h-7zM4 13h7v7H4z" stroke-dasharray="2 2"/>',
  sync: '<path d="M4 12a8 8 0 0114-5l2 2M20 12a8 8 0 01-14 5l-2-2"/><path d="M20 4v5h-5M4 20v-5h5"/>',
  home: '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>', props: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  fetch: '<path d="M12 4v12M7 11l5 5 5-5" stroke-dasharray="3 2"/><path d="M5 20h14"/>', pull: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M5 20h14"/>',
  push: '<path d="M12 20V8M7 13l5-5 5 5"/><path d="M5 4h14"/>', branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7v10M18 10c0 5-12 3-12 7"/>',
  git: '<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 8v8M8 6c6 0 8 2 8 6"/>',
  gitrepo: '<path d="M4 4h12l4 4v12H4z"/><circle cx="9" cy="11" r="1.5"/><circle cx="9" cy="17" r="1.5"/><circle cx="15" cy="14" r="1.5"/><path d="M9 12.5v3M10.5 11c3 0 4.5 1 4.5 1.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', discard: '<path d="M9 7L4 12l5 5"/><path d="M4 12h11a5 5 0 010 10"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>', ext: '<path d="M4 4h7v7H4zM13 13h7v7h-7zM4 13h7v7H4z"/><path d="M16.5 3v7M13 6.5h7"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', github: '<path d="M12 2a10 10 0 00-3 19.5c.5 0 .7-.2.7-.5v-2c-3 .7-3.5-1.3-3.5-1.3-.5-1.2-1.2-1.5-1.2-1.5-1-.7 0-.7 0-.7 1 0 1.6 1.1 1.6 1.1 1 1.6 2.5 1.1 3.1.9 0-.7.4-1.1.7-1.4-2.4-.3-4.9-1.2-4.9-5.3 0-1.2.4-2.1 1.1-2.9-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 015.3 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.8 1.1 1.7 1.1 2.9 0 4.1-2.5 5-4.9 5.3.4.3.7 1 .7 2v3c0 .3.2.6.7.5A10 10 0 0012 2z"/>'
};
const ic = (n, cls) => X.h('span', { class: 'vi' + (cls ? ' ' + cls : '') + (WI[n] ? ' wi' : ''), html: WI[n] ? '<img src="' + WI[n] + '">' : '<svg viewBox="0 0 24 24">' + (I[n] || '') + '</svg>' });
export { I as VSICONS };

export const CMD = new Map();
function cmd(id, label, run, key, when) { CMD.set(id, { id, label, run, key, when }); }
function runCmd(id) { const c = CMD.get(id); if (!c) return; if (c.when && !c.when()) return; Promise.resolve(c.run()).catch(e => X.toast(e.message, true)); }

const MENUS = [
  ['File', ['file.newAddon', 'file.openAddon', 'git.clone', 'file.close', '-', ['Add', ['proj.newItem', 'proj.existingItem', 'proj.newFolder']], '-', 'file.save', 'file.saveAll', '-', 'acct.settings', 'recent', '-', 'file.exit']],
  ['Edit', ['edit.undo', 'edit.redo', '-', 'edit.cut', 'edit.copy', 'edit.paste', '-', 'edit.find', 'edit.replace', 'edit.findFiles', 'edit.goto', '-', 'edit.format', 'edit.comment']],
  ['View', ['view.explorer', 'view.gitChanges', 'view.gitRepo', 'view.toolbox', 'view.textures', 'view.api', 'view.props', '-', 'view.code', 'view.design']],
  ['Git', ['git.clone', 'git.create', '-', 'git.commit', 'git.fetch', 'git.pull', 'git.push', 'git.sync', '-', 'git.newBranch', 'git.branches', 'git.history', '-', 'git.openGithub', 'git.settings']],
  ['Project', ['proj.newItem', 'proj.existingItem', 'proj.newFolder', '-', 'proj.reveal', 'proj.terminal', '-', 'proj.props']],
  ['Build', ['build.install', 'build.check']],
  ['Tools', ['tools.connect', 'tools.options', '-', 'tools.extDir']],
  ['Extensions', ['ext.manage', 'ext.submit', 'extlist']],
  ['Window', ['win.closeAll', 'win.closeOthers', '-', 'winlist']],
  ['Help', ['help.tour', '-', 'help.problem', 'help.suggest', '-', 'help.updates', 'help.wiki', '-', 'help.about']]
];

function closeMenus() { document.querySelectorAll('.vsmenu-drop').forEach(x => x.remove()); document.querySelectorAll('#menubar .mi.open').forEach(x => x.classList.remove('open')); X.S.menuOpen = false; }
function dropItems(items) {
  const { h, S, base } = X;
  const box = h('div', { class: 'vsmenu-drop' });
  for (const it of items) {
    if (it === '-') { box.append(h('div', { class: 'sep' })); continue; }
    if (Array.isArray(it)) {
      const row = h('div', { class: 'it sub' }, h('span', { class: 'l' }, it[0]), h('span', { class: 'k' }, '›'));
      row.addEventListener('mouseenter', () => { box.querySelectorAll(':scope > .vsmenu-drop').forEach(x => x.remove()); const d = dropItems(it[1]); d.style.left = '100%'; d.style.top = row.offsetTop + 'px'; box.append(d); });
      box.append(row); continue;
    }
    if (it === 'recent') { const rs = (S.settings.recent || []); box.append(h('div', { class: 'it sub' }, h('span', { class: 'l' }, 'Recent Addons'), h('span', { class: 'k' }, '›'))); const row = box.lastChild; row.addEventListener('mouseenter', () => { box.querySelectorAll(':scope > .vsmenu-drop').forEach(x => x.remove()); const d = h('div', { class: 'vsmenu-drop' }, rs.length ? rs.map((p, i) => h('div', { class: 'it', onclick: () => { closeMenus(); X.openProject(p); } }, h('span', { class: 'l' }, (i + 1) + ' ' + p))) : h('div', { class: 'it dis' }, h('span', { class: 'l' }, '(none)'))); d.style.left = '100%'; d.style.top = row.offsetTop + 'px'; box.append(d); }); continue; }
    if (it === 'winlist') { S.tabs.forEach((p, i) => box.append(h('div', { class: 'it' + (p === S.active ? ' chk' : ''), onclick: () => { closeMenus(); X.activate(p); } }, h('span', { class: 'l' }, (i + 1) + ' ' + base(p))))); continue; }
    if (it === 'extlist') { const ex = X.EXT.list(); if (ex.length) box.append(h('div', { class: 'sep' })); for (const e of ex) box.append(h('div', { class: 'it dis' }, h('span', { class: 'l' }, e.name + ' ' + e.version), h('span', { class: 'k' }, e.type === 'module' ? 'Module' : 'Plugin'))); for (const [, c] of CMD) if (c.ext) box.append(h('div', { class: 'it', onclick: () => { closeMenus(); runCmd(c.id); } }, h('span', { class: 'l' }, c.label))); continue; }
    const c = CMD.get(it); if (!c) continue;
    const off = c.when && !c.when();
    box.append(h('div', { class: 'it' + (off ? ' dis' : ''), onclick: () => { if (off) return; closeMenus(); runCmd(it); } }, h('span', { class: 'l' }, c.label), h('span', { class: 'k' }, c.key || '')));
  }
  return box;
}
function openMenu(mi, items) {
  closeMenus();
  mi.classList.add('open'); X.S.menuOpen = true;
  const d = dropItems(items);
  d.style.left = mi.offsetLeft + 'px'; d.style.top = '100%';
  document.getElementById('menubar').append(d);
}

export function buildBars() {
  const { h } = X;
  const mb = document.getElementById('menubar');
  mb.append(h('span', { class: 'logo', html: '<img src="data:image/png;base64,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" width="18" height="18" alt="">' }));
  for (const [name, items] of MENUS) {
    const mi = h('span', { class: 'mi' }, name);
    mi.addEventListener('mousedown', e => { e.stopPropagation(); if (mi.classList.contains('open')) closeMenus(); else openMenu(mi, items); });
    mi.addEventListener('mouseenter', () => { if (X.S.menuOpen && !mi.classList.contains('open')) openMenu(mi, items); });
    mb.append(mi);
  }
  const srch = h('div', { class: 'vssearch' }, ic('search'), h('input', { placeholder: 'Search (Ctrl+Q)', id: 'vsq', onkeydown: e => { if (e.key === 'Enter') quickSearch(e.target.value); if (e.key === 'Escape') e.target.blur(); } }));
  mb.append(srch, h('span', { class: 'title', id: 'vstitle' }, 'nvSE'), h('span', { class: 'grow' }), h('button', { class: 'fbk', title: 'Provide feedback', onclick: e => fbkMenu(e) }, h('span', { class: 'fi fi-fb' })), h('span', { id: 'acct', class: 'acct', onclick: e => accountMenu(e) }));
  function fbkMenu(e) {
    document.querySelectorAll('.fbm').forEach(m => m.remove());
    const r = e.currentTarget.getBoundingClientRect();
    const m = h('div', { class: 'ctx fbm' }, h('div', { onclick: () => { m.remove(); runCmd('help.problem'); } }, h('span', { class: 'fi fi-bug' }), 'Report a problem'), h('div', { onclick: () => { m.remove(); runCmd('help.suggest'); } }, h('span', { class: 'fi fi-sug' }), 'Provide a suggestion'));
    document.body.append(m); m.style.left = Math.min(r.left, innerWidth - m.offsetWidth - 6) + 'px'; m.style.top = r.bottom + 4 + 'px';
    setTimeout(() => window.addEventListener('mousedown', function off(ev) { if (!m.contains(ev.target)) { m.remove(); window.removeEventListener('mousedown', off); } }), 0);
  }
  window.addEventListener('mousedown', e => { if (!e.target.closest('.vsmenu-drop')) closeMenus(); });
  const tb = document.getElementById('toolbar');
  const b = (icon, title, id, cls) => h('button', { class: 'tbb' + (cls ? ' ' + cls : ''), title, onclick: () => runCmd(id) }, ic(icon));
  tb.append(b('back', 'Navigate Backward (Ctrl+-)', 'nav.back'), b('fwd', 'Navigate Forward (Ctrl+Shift+-)', 'nav.fwd'), h('span', { class: 'tsep' }),
    b('newi', 'Add New Item (Ctrl+Shift+A)', 'proj.newItem'), b('open', 'Open Addon (Ctrl+Shift+O)', 'file.openAddon'), b('save', 'Save (Ctrl+S)', 'file.save'), b('saveall', 'Save All (Ctrl+Shift+S)', 'file.saveAll'), h('span', { class: 'tsep' }),
    b('undo', 'Undo (Ctrl+Z)', 'edit.undo'), b('redo', 'Redo (Ctrl+Y)', 'edit.redo'), h('span', { class: 'tsep' }),
    h('select', { id: 'flavorSel', title: 'Game version', onchange: e => X.switchFlavor(e.target.value) }),
    h('button', { class: 'tbb start', title: 'Install to WoW (F5)', onclick: () => runCmd('build.install') }, ic('play'), h('span', {}, 'Install to WoW')),
    h('button', { class: 'tbb start lp', id: 'lpbtn', title: 'Live Preview (Ctrl+Alt+B): runs the whole addon from its .toc', onclick: () => runCmd('view.togglePreview') }, ic('play'), h('span', {}, 'Live Preview')),
    h('span', { class: 'tsep' }), b('gitrepo', 'Git Repository', 'view.gitRepo'), b('git', 'Git Changes', 'view.gitChanges'), b('github', 'Open in GitHub', 'git.openGithub'),
    h('span', { class: 'grow' }), h('span', { class: 'pill', id: 'gamepill', onclick: () => X.showPanel('settings') }, 'Game not connected'));
  renderAccount();
}

function quickSearch(q) {
  q = q.trim().toLowerCase(); if (!q) return;
  const hit = [...CMD.values()].find(c => c.label.toLowerCase().replace(/…/g, '').includes(q));
  if (hit) return runCmd(hit.id);
  const files = []; const walk = ns => { for (const n of ns || []) { if (n.dir) walk(n.children); else if (n.name.toLowerCase().includes(q)) files.push(n); } };
  walk(X.S.tree && X.S.tree.children);
  if (files.length) return X.openFile(files[0].path);
  X.toast('Nothing found for "' + q + '".');
}

export async function renderAccount() {
  const { h, wd, S } = X;
  S.account = await wd.github.account().catch(() => null);
  const a = document.getElementById('acct'); if (!a) return;
  a.innerHTML = '';
  if (S.account) a.append(S.account.avatar ? h('img', { src: S.account.avatar }) : ic('person'), h('span', {}, S.account.login));
  else a.append(ic('person'), h('span', {}, 'Sign in'));
}
function accountMenu(e) {
  const { S } = X;
  if (!S.account) return signIn();
  ctx({ preventDefault() {}, clientX: e.clientX - 120, clientY: e.clientY + 14 }, [['Account settings…', accountSettings], ['Open GitHub profile', () => X.openGithub('https://github.com/' + S.account.login)], '-', ['Sign out', signOut]]);
}
async function signOut() { await X.wd.github.signOut(); await renderAccount(); X.toast('Signed out of GitHub.'); X.renderSide(); }
export async function signIn() {
  const { h, wd, modal, toast } = X;
  const ok = await confirmBox('nvSE', 'nvSE wants to sign in using GitHub.', 'Allow');
  if (!ok) return false;
  let info;
  try { info = await wd.github.startSignIn(); } catch (e) { toast('GitHub sign-in: ' + e.message, true); return false; }
  const status = h('div', { class: 'note' }, 'Waiting for you to approve in your browser…');
  const p = modal('Sign in to GitHub', [
    h('div', { class: 'devcode' }, info.code),
    h('div', { class: 'note' }, 'To finish authenticating, navigate to GitHub and paste in the above one-time code.'),
    h('div', { class: 'btnrow' }, h('button', { class: 'primary', onclick: () => { navigator.clipboard.writeText(info.code); wd.app.openExternal(info.url); } }, 'Copy & Continue to GitHub')),
    status], [{ label: 'Cancel', value: false, run: () => { wd.github.cancelSignIn(); } }]);
  wd.github.finishSignIn().then(async acc => {
    closeModals();
    await renderAccount(); X.renderSide();
    toast('Signed in to GitHub as ' + acc.login + '.');
  }).catch(e => { status.textContent = e.message; });
  await p;
  return !!X.S.account;
}
async function accountSettings() {
  const { h, S, modal } = X;
  await renderAccount();
  await modal('Account Settings', [
    S.account ? h('div', { class: 'acctcard' }, S.account.avatar ? h('img', { src: S.account.avatar }) : ic('person'), h('div', {}, h('b', {}, S.account.name || S.account.login), h('div', { class: 'note' }, S.account.login + ' · GitHub'), h('div', { class: 'note' }, S.account.email || ''))) : h('div', { class: 'note' }, 'You are not signed in.'),
    h('div', { class: 'pst' }, 'All Accounts'),
    h('div', { class: 'btnrow' }, S.account ? h('button', { onclick: async () => { await signOut(); closeModals(); } }, 'Sign out') : h('button', { class: 'primary', onclick: () => { closeModals(); signIn(); } }, '+ Add a GitHub account'))
  ], [{ label: 'Close', value: null }]);
}

const NAV = { back: [], fwd: [], lock: false };
export function navPush(p, prev) { if (NAV.lock || !prev || prev === p) return; NAV.back.push(prev); NAV.fwd = []; }
function navGo(dir) {
  const from = dir === 'back' ? NAV.back : NAV.fwd, to = dir === 'back' ? NAV.fwd : NAV.back;
  while (from.length) { const p = from.pop(); if (X.S.tabs.includes(p)) { to.push(X.S.active); NAV.lock = true; X.activate(p); NAV.lock = false; return; } }
}

function ed(action) { const e = X.S.editor; if (!e || !e.getModel()) return; e.focus(); const a = e.getAction(action); if (a) a.run(); else e.trigger('menu', action, null); }
const hasProj = () => !!X.S.project;
const hasFile = () => !!(X.S.active && X.S.files.get(X.S.active) && X.S.files.get(X.S.active).model);

function registerCommands() {
  const { S, wd } = X;
  cmd('file.newAddon', 'New Addon…', () => X.newAddon(), 'Ctrl+Shift+N');
  cmd('file.openAddon', 'Open Addon…', () => X.openAddon(), 'Ctrl+Shift+O');
  cmd('file.close', 'Close Addon', async () => { for (const p of S.tabs.slice()) await X.closeTab(p); S.project = null; S.tree = null; S.git = null; X.renderSide(); X.renderWelcome(); updateTitle(); }, '', hasProj);
  cmd('file.save', 'Save', () => X.saveFile(S.active), 'Ctrl+S', hasFile);
  cmd('file.saveAll', 'Save All', () => X.saveAll(), 'Ctrl+Shift+S');
  cmd('file.exit', 'Exit', () => window.close(), 'Alt+F4');
  cmd('edit.undo', 'Undo', () => ed('undo'), 'Ctrl+Z', hasFile);
  cmd('edit.redo', 'Redo', () => ed('redo'), 'Ctrl+Y', hasFile);
  cmd('edit.cut', 'Cut', () => ed('editor.action.clipboardCutAction'), 'Ctrl+X', hasFile);
  cmd('edit.copy', 'Copy', () => ed('editor.action.clipboardCopyAction'), 'Ctrl+C', hasFile);
  cmd('edit.paste', 'Paste', async () => { const t = await navigator.clipboard.readText(); const e = S.editor; e.focus(); e.executeEdits('paste', [{ range: e.getSelection(), text: t, forceMoveMarkers: true }]); }, 'Ctrl+V', hasFile);
  cmd('edit.find', 'Find…', () => ed('actions.find'), 'Ctrl+F', hasFile);
  cmd('edit.replace', 'Replace…', () => ed('editor.action.startFindReplaceAction'), 'Ctrl+H', hasFile);
  cmd('edit.findFiles', 'Find in Files…', () => findInFiles(), 'Ctrl+Shift+F', hasProj);
  cmd('edit.goto', 'Go To Line…', () => ed('editor.action.gotoLine'), 'Ctrl+G', hasFile);
  cmd('edit.format', 'Format Document', () => ed('editor.action.formatDocument'), 'Ctrl+K, Ctrl+D', hasFile);
  cmd('edit.comment', 'Toggle Line Comment', () => ed('editor.action.commentLine'), 'Ctrl+K, Ctrl+C', hasFile);
  cmd('view.explorer', 'Solution Explorer', () => X.showPanel('files', true), 'Ctrl+Alt+L');
  cmd('view.gitChanges', 'Git Changes', () => X.showPanel('git', true), 'Ctrl+0, Ctrl+G');
  cmd('view.gitRepo', 'Git Repository', () => X.showPanel('gitrepo', true), 'Ctrl+0, Ctrl+R');
  cmd('view.toolbox', 'Toolbox', () => X.showPanel('tools', true), 'Ctrl+Alt+X');
  cmd('view.textures', 'Textures and Atlases', () => X.showPanel('tex', true));
  cmd('view.api', 'WoW API Browser', () => X.showPanel('api', true));
  cmd('view.props', 'Properties Window', () => X.openDesigner(/\.xml$/i.test(S.active || '') ? S.active : undefined), 'F4', () => !!S.project);
  cmd('view.design', 'Designer', () => { if (X.designerTab() && !/\.xml$/i.test(S.active || '')) X.closeDesignerCol(); else X.openDesigner(/\.xml$/i.test(S.active || '') ? S.active : undefined); }, 'Shift+F7', () => !!S.project);
  cmd('view.code', 'Code', () => { const t = X.designTarget(); if (t) X.openFile(t); }, 'F7', () => !!X.designTarget());
  cmd('git.clone', 'Clone Repository…', () => cloneDialog());
  cmd('git.create', 'Create Git Repository…', () => createRepoDialog(), '', () => hasProj() && !(S.git && S.git.repo));
  cmd('git.commit', 'Commit or Stash…', () => X.showPanel('git', true), 'Ctrl+0, Ctrl+G', () => !!(S.git && S.git.repo));
  for (const [id, l] of [['fetch', 'Fetch'], ['pull', 'Pull'], ['push', 'Push'], ['sync', 'Sync (Pull then Push)']]) cmd('git.' + id, l, () => gitOp(id), '', () => !!(S.git && S.git.repo));
  cmd('git.newBranch', 'New Branch…', () => newBranch(), '', () => !!(S.git && S.git.repo));
  cmd('git.branches', 'Manage Branches', () => X.showPanel('gitrepo', true), '', () => !!(S.git && S.git.repo));
  cmd('git.history', 'View Branch History', () => X.showPanel('gitrepo', true), '', () => !!(S.git && S.git.repo));
  cmd('git.openGithub', 'Open in GitHub', () => X.openGithub(ghUrl() || undefined));
  cmd('git.settings', 'Account Settings…', () => accountSettings());
  cmd('acct.settings', 'Account Settings…', () => accountSettings());
  cmd('proj.newItem', 'Add New Item…', () => X.newFileIn(selDir()), 'Ctrl+Shift+A', hasProj);
  cmd('proj.existingItem', 'Add Existing Item…', () => addExisting(selDir()), 'Shift+Alt+A', hasProj);
  cmd('proj.newFolder', 'New Folder', () => X.newFolderIn(selDir()), '', hasProj);
  cmd('proj.reveal', 'Open Folder in File Explorer', () => wd.project.reveal(S.project), '', hasProj);
  cmd('proj.terminal', 'Open in Terminal', () => wd.project.openTerminal(S.project), '', hasProj);
  cmd('proj.props', 'Addon Properties (.toc)', () => { const t = X.findToc(); if (t) X.openFile(t); }, 'Alt+Enter', hasProj);
  cmd('build.install', 'Install to WoW', () => X.installAddon(), 'F5', hasProj);
  cmd('build.check', 'Check All Files', () => checkAll(), 'Ctrl+Shift+B', hasProj);
  cmd('tools.connect', 'Connect Game…', () => X.connectWizard());
  cmd('tools.options', 'Options…', () => X.showPanel('settings', true));
  cmd('tools.extDir', 'Open Extensions Folder', () => wd.ext.openDir());
  cmd('ext.manage', 'Manage Extensions…', () => wd.app.openLauncher('--tab=components').catch(() => wd.ext.openDir().then(() => X.toast('Launcher not found, so I opened the extensions folder instead.'))));
  cmd('win.closeAll', 'Close All Tabs', async () => { for (const p of S.tabs.slice()) await X.closeTab(p); });
  cmd('win.closeOthers', 'Close All But This', async () => { for (const p of S.tabs.slice()) if (p !== S.active) await X.closeTab(p); }, '', hasFile);
  cmd('ext.submit', 'Submit Module or Plugin…', () => submitExtension());
  cmd('help.updates', 'Check for Updates', async () => { const r = await wd.update.check(); X.toast(r.status === 'current' ? 'You have the latest version.' : r.status === 'error' ? 'Update check failed: ' + r.error : r.status === 'idle' ? 'Updates are checked in the installed app.' : 'Update ' + (r.version || '') + ': ' + r.status); });
  const fb = k => wd.app.openLauncher('--report=' + k).catch(er => X.toast(er.message, true));
  cmd('help.tour', 'Guided Tour', () => startTour(X));
  cmd('help.problem', 'Report a Problem…', () => fb('problem'));
  cmd('help.suggest', 'Provide a Suggestion…', () => fb('suggestion'));
  cmd('help.wiki', 'Warcraft Wiki API Reference', () => X.openLink('https://warcraft.wiki.gg/wiki/World_of_Warcraft_API'));
  cmd('help.about', 'About nvSE', async () => { const v = await wd.app.version(); X.modal('About nvSE', [X.h('div', {}, 'nvSE - Nolvus Visual Studio Editor ' + v), X.h('div', { class: 'note' }, '© 2026 Nolvus. All rights reserved.')], [{ label: 'OK', value: null }]); });
  cmd('nav.back', 'Navigate Backward', () => navGo('back'), 'Ctrl+-');
  cmd('nav.fwd', 'Navigate Forward', () => navGo('fwd'), 'Ctrl+Shift+-');
  const keys = { 'ctrl+shift+n': 'file.newAddon', 'ctrl+shift+o': 'file.openAddon', 'ctrl+shift+a': 'proj.newItem', 'shift+alt+a': 'proj.existingItem', 'ctrl+alt+l': 'view.explorer', 'ctrl+alt+x': 'view.toolbox', 'ctrl+shift+f': 'edit.findFiles', 'f5': 'build.install', 'f4': 'view.props', 'f7': 'view.code', 'shift+f7': 'view.design', 'ctrl+-': 'nav.back', 'ctrl+shift+-': 'nav.fwd', 'ctrl+shift+_': 'nav.fwd', 'ctrl+q': 'search', 'ctrl+;': 'explorerSearch', 'alt+enter': 'proj.props', 'ctrl+shift+b': 'build.check' };
  let chord = null;
  window.addEventListener('keydown', e => {
    const k = (e.ctrlKey ? 'ctrl+' : '') + (e.shiftKey ? 'shift+' : '') + (e.altKey ? 'alt+' : '') + e.key.toLowerCase();
    if (chord === 'ctrl+0') { chord = null; if (k === 'ctrl+g') { e.preventDefault(); return runCmd('view.gitChanges'); } if (k === 'ctrl+r') { e.preventDefault(); return runCmd('view.gitRepo'); } }
    if (k === 'ctrl+0') { chord = 'ctrl+0'; e.preventDefault(); return; }
    const id = keys[k]; if (!id) return;
    e.preventDefault(); e.stopPropagation();
    if (id === 'search') return document.getElementById('vsq').focus();
    if (id === 'explorerSearch') { X.showPanel('files', true); setTimeout(() => { const s = document.getElementById('sesearch'); if (s) s.focus(); }, 0); return; }
    runCmd(id);
  }, true);
}
function selDir() { const n = X.S.seSel; if (!n) return X.S.project; return n.dir ? n.path : n.path.replace(/[\\/][^\\/]+$/, ''); }
async function addExisting(dir) { const r = await X.safe(() => X.wd.project.copyIn(dir)) || []; if (r.length) { await X.refreshTree(); for (const f of r) X.offerTocAdd(f); X.toast('Added ' + r.length + ' item' + (r.length > 1 ? 's' : '') + '.'); } }
function ghUrl() { const g = X.S.git; const o = g && (g.remotes || []).find(x => x.remote === 'origin'); const r = o && o.url; if (!r) return null; const m = /github\.com[/:]([^/]+)\/(.+?)(\.git)?$/.exec(r); return m ? 'https://github.com/' + m[1] + '/' + m[2] : null; }
export function updateTitle() { const t = document.getElementById('vstitle'); if (t) t.textContent = X.S.project ? X.base(X.S.project) : 'nvSE'; document.title = (X.S.project ? X.base(X.S.project) + ' - ' : '') + 'nvSE'; }

const GLYPH = { toc: ['#c586c0', 'TOC'], lua: ['#4fc1ff', 'LUA'], xml: ['#e2a33a', 'XML'], media: ['#89d185', 'IMG'], other: ['#9d9d9d', '···'] };
function fileGlyph(n) {
  const { h } = X;
  if (n.dir) return h('span', { class: 'fg dir', html: '<svg viewBox="0 0 16 16"><path d="M1 3h5l1.5 1.5H15V13H1z" fill="#dcb67a"/></svg>' });
  const ext = (n.name.split('.').pop() || '').toLowerCase();
  const g = GLYPH[ext] || (n.kind === 'media' ? GLYPH.media : GLYPH.other);
  return h('span', { class: 'fg', style: 'color:' + g[0] }, g[1]);
}
function gitMark(path) {
  const g = X.S.git; if (!g || !g.repo) return null;
  const rel = path.slice(g.root.length + 1).replace(/\\/g, '/');
  const f = g.files.find(x => x.path === rel);
  if (f) return f.staged === 'A' || f.unstaged === 'A' ? ['+', '#89d185', 'Added'] : f.staged === 'D' || f.unstaged === 'D' ? ['✕', '#f48771', 'Deleted'] : ['✓', '#e2c08d', 'Modified'];
  return ['🔒', '#4fc1ff', 'Checked in'];
}
function dirDirty(path) { const g = X.S.git; if (!g || !g.repo) return false; if (path === g.root) return g.files.length > 0; const rel = path.slice(g.root.length + 1).replace(/\\/g, '/') + '/'; return g.files.some(x => x.path.startsWith(rel)); }

export function renderSolutionExplorer(side) {
  const { h, S, wd } = X;
  S.seOpen = S.seOpen || new Set();
  side.innerHTML = '';
  side.append(h('div', { class: 'ph' }, h('span', {}, 'Solution Explorer'), h('span', { class: 'grow' }), h('span', { class: 'phx', title: 'Auto Hide', html: '&#x1F4CC;' })));
  const tb = h('div', { class: 'setb' });
  const b = (icon, title, fn, on) => h('button', { class: 'tbb sm' + (on ? ' on' : ''), title, onclick: fn }, ic(icon));
  tb.append(b('back', 'Back', () => navGo('back')), b('fwd', 'Forward', () => navGo('fwd')), b('home', 'Home', () => { S.seOpen.clear(); S.seFilter = ''; renderSolutionExplorer(side); }),
    h('span', { class: 'tsep' }), b('sync', 'Sync with Active Document', () => { if (S.active) { revealInTree(S.active); renderSolutionExplorer(side); } }),
    b('refresh', 'Refresh', async () => { await X.refreshTree(); }), b('collapse', 'Collapse All', () => { S.seOpen.clear(); renderSolutionExplorer(side); }),
    b('showall', 'Show All Files', async () => { S.seShowAll = !S.seShowAll; await X.refreshTree(); }, S.seShowAll), b('props', 'Properties', () => runCmd('proj.props')));
  side.append(tb);
  const sb = h('div', { class: 'sesearchbox' }, h('input', { id: 'sesearch', placeholder: 'Search Solution Explorer (Ctrl+;)', value: S.seFilter || '', oninput: e => { S.seFilter = e.target.value; drawTree(); } }), ic('search'));
  side.append(sb);
  const body = h('div', { class: 'setree', tabindex: 0 });
  side.append(body);
  if (!S.project) {
    body.append(h('div', { class: 'empty' }, h('div', {}, 'No addon open.'), h('button', { class: 'linkbtn', onclick: () => runCmd('file.openAddon') }, 'Open Addon…'), h('button', { class: 'linkbtn', onclick: () => runCmd('file.newAddon') }, 'New Addon…'), h('button', { class: 'linkbtn', onclick: () => runCmd('git.clone') }, 'Clone Repository…')));
    return;
  }
  const rows = [];
  function drawTree() {
    body.innerHTML = ''; rows.length = 0;
    const q = (S.seFilter || '').toLowerCase();
    const match = n => !q || n.name.toLowerCase().includes(q) || (n.dir && (n.children || []).some(match));
    const sol = h('div', { class: 'row sol' }, h('span', { class: 'tw' }), h('span', { class: 'fg', html: '<svg viewBox="0 0 16 16"><path d="M8 1l6 3.5v7L8 15l-6-3.5v-7z" fill="#68217a"/></svg>' }), h('span', { class: 'nm' }, "Solution '" + X.base(S.project) + "' (1 of 1 project)"));
    body.append(sol);
    const add = (n, depth) => {
      if (!match(n)) return;
      const open = q ? true : (depth === 0 || S.seOpen.has(n.path));
      const mk = n.dir ? (dirDirty(n.path) ? ['✓', '#e2c08d', 'Contains changes'] : (S.git && S.git.repo ? ['🔒', '#4fc1ff', 'Checked in'] : null)) : gitMark(n.path);
      const row = h('div', { class: 'row' + (S.seSel && S.seSel.path === n.path ? ' sel' : '') + (n.path === S.active ? ' act' : ''), style: 'padding-left:' + (6 + (depth + 1) * 14) + 'px', draggable: depth > 0 ? 'true' : 'false' },
        h('span', { class: 'tw' + (n.dir ? (open ? ' o' : ' c') : '') }),
        mk ? h('span', { class: 'gm', style: 'color:' + mk[1], title: mk[2] }, mk[0]) : h('span', { class: 'gm' }),
        depth === 0 ? h('span', { class: 'fg', html: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" rx="2" fill="#2b5797"/><path d="M5 5h6M5 8h6M5 11h4" stroke="#fff"/></svg>' }) : fileGlyph(n),
        h('span', { class: 'nm' + (depth === 0 ? ' b' : '') }, n.name + (depth === 0 && S.toc ? '' : '')));
      row._n = n; rows.push(row);
      row.addEventListener('click', e => { S.seSel = n; selectRow(row); if (n.dir && depth > 0 && e.target.classList.contains('tw')) toggle(n); else if (!n.dir) X.openFile(n.path, { preview: true }); });
      row.addEventListener('dblclick', () => { if (n.dir && depth > 0) toggle(n); else if (!n.dir) X.openFile(n.path); });
      row.addEventListener('contextmenu', e => { S.seSel = n; selectRow(row); seMenu(e, n, depth === 0); });
      row.addEventListener('dragstart', e => { e.dataTransfer.setData('text/se-path', n.path); });
      if (n.dir) {
        row.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/se-path')) { e.preventDefault(); row.classList.add('drop'); } });
        row.addEventListener('dragleave', () => row.classList.remove('drop'));
        row.addEventListener('drop', async e => { e.preventDefault(); row.classList.remove('drop'); const src = e.dataTransfer.getData('text/se-path'); if (!src || src === n.path || n.path.startsWith(src + '\\') || n.path.startsWith(src + '/')) return; await X.safe(() => wd.project.move(src, n.path)); await X.refreshTree(); });
      }
      body.append(row);
      if (n.dir && open) for (const c of n.children || []) add(c, depth + 1);
    };
    if (S.tree) add(S.tree, 0);
  }
  function toggle(n) { if (S.seOpen.has(n.path)) S.seOpen.delete(n.path); else S.seOpen.add(n.path); drawTree(); }
  function selectRow(r) { body.querySelectorAll('.row.sel').forEach(x => x.classList.remove('sel')); r.classList.add('sel'); }
  body.addEventListener('keydown', e => {
    const i = rows.findIndex(r => r.classList.contains('sel'));
    const cur = rows[i] && rows[i]._n;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const r = rows[Math.max(0, Math.min(rows.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]; if (r) { S.seSel = r._n; selectRow(r); r.scrollIntoView({ block: 'nearest' }); } }
    else if (!cur) return;
    else if (e.key === 'ArrowRight' && cur.dir && !S.seOpen.has(cur.path)) toggle(cur);
    else if (e.key === 'ArrowLeft' && cur.dir && S.seOpen.has(cur.path)) toggle(cur);
    else if (e.key === 'Enter') { if (cur.dir) toggle(cur); else X.openFile(cur.path); }
    else if (e.key === 'F2' && cur.path !== S.project) X.renamePath(cur);
    else if (e.key === 'Delete' && cur.path !== S.project) X.deletePath(cur);
  });
  drawTree();
  if (S.seSel) { const r = rows.find(x => x._n.path === S.seSel.path); if (r) r.scrollIntoView({ block: 'nearest' }); }
}
function revealInTree(p) { const S = X.S; let d = p.replace(/[\\/][^\\/]+$/, ''); while (d.length >= S.project.length) { S.seOpen.add(d); const nd = d.replace(/[\\/][^\\/]+$/, ''); if (nd === d) break; d = nd; } S.seSel = { path: p }; }
function seMenu(e, n, isRoot) {
  const { S, wd } = X;
  const dir = n.dir ? n.path : n.path.replace(/[\\/][^\\/]+$/, '');
  const add = [['New Item…', () => X.newFileIn(dir)], ['Existing Item…', () => addExisting(dir)], ['New Folder', () => X.newFolderIn(dir)]];
  const gitItems = S.git && S.git.repo ? [['Git: Commit or Stash…', () => X.showPanel('git', true)], ['Git: Undo Changes', async () => { const rel = n.path.slice(S.git.root.length + 1).replace(/\\/g, '/'); const fs = S.git.files.filter(f => n.dir ? f.path.startsWith(rel + '/') || isRoot : f.path === rel).map(f => f.path); if (!fs.length) return X.toast('No changes to undo.'); if (await confirmBox('Undo changes', 'Undo all changes to ' + fs.length + ' file(s)? This cannot be undone.', 'Undo Changes')) { await wd.git.discard(S.project, fs); await refreshGit(); await X.refreshTree(); X.reloadOpen && X.reloadOpen(); } }]] : [];
  let items;
  if (isRoot) items = [['Add', add], '-', ...gitItems, ...(gitItems.length ? ['-'] : []), ['Install to WoW', () => runCmd('build.install')], '-', ['Open Folder in File Explorer', () => wd.project.reveal(S.project)], ['Open in Terminal', () => wd.project.openTerminal(S.project)], '-', ['Copy Full Path', () => wd.project.copyPath(S.project)], ['Properties', () => runCmd('proj.props')]];
  else if (n.dir) items = [['Add', add], '-', ...gitItems, ...(gitItems.length ? ['-'] : []), ['Rename', () => X.renamePath(n), 'F2'], ['Delete', () => X.deletePath(n), 'Del'], '-', ['Copy Full Path', () => wd.project.copyPath(n.path)], ['Open Folder in File Explorer', () => wd.project.reveal(n.path)], ['Open in Terminal', () => wd.project.openTerminal(n.path)]];
  else items = [['Open', () => X.openFile(n.path)], ...(/\.xml$/i.test(n.name) ? [['View Designer', () => X.openDesigner(n.path), 'Shift+F7'], ['View Code', () => X.openFile(n.path), 'F7']] : []), '-', ...gitItems, ...(gitItems.length ? ['-'] : []), ['Rename', () => X.renamePath(n), 'F2'], ['Delete', () => X.deletePath(n), 'Del'], '-', ['Copy Full Path', () => wd.project.copyPath(n.path)], ['Open Containing Folder', () => wd.project.reveal(n.path)]];
  ctx(e, items);
}

export function ctx(e, items) {
  e.preventDefault && e.preventDefault();
  document.querySelectorAll('.ctx').forEach(x => x.remove());
  const build = list => {
    const m = X.h('div', { class: 'ctx vsctx' });
    for (const it of list) {
      if (it === '-') { m.append(X.h('hr')); continue; }
      const sub = Array.isArray(it[1]);
      const row = X.h('div', { class: 'ci' + (sub ? ' sub' : '') + (it[3] ? ' dis' : '') }, X.h('span', { class: 'l' }, it[0]), X.h('span', { class: 'k' }, sub ? '›' : (it[2] || '')));
      if (sub) row.addEventListener('mouseenter', () => { m.querySelectorAll(':scope > .ctx').forEach(x => x.remove()); const s2 = build(it[1]); s2.style.left = '100%'; s2.style.top = row.offsetTop + 'px'; m.append(s2); });
      else { row.addEventListener('mouseenter', () => m.querySelectorAll(':scope > .ctx').forEach(x => x.remove())); row.addEventListener('click', ev => { ev.stopPropagation(); if (it[3]) return; document.querySelectorAll('.ctx').forEach(x => x.remove()); Promise.resolve(it[1]()).catch(er => X.toast(er.message, true)); }); }
      m.append(row);
    }
    return m;
  };
  const m = build(items);
  m.style.left = e.clientX + 'px'; m.style.top = e.clientY + 'px';
  document.body.append(m);
  const r = m.getBoundingClientRect();
  if (r.bottom > innerHeight) m.style.top = Math.max(0, innerHeight - r.height - 4) + 'px';
  if (r.right > innerWidth) m.style.left = Math.max(0, innerWidth - r.width - 4) + 'px';
  setTimeout(() => window.addEventListener('mousedown', function f(ev) { if (!ev.target.closest('.ctx')) { document.querySelectorAll('.ctx').forEach(x => x.remove()); window.removeEventListener('mousedown', f); } }), 0);
}
export function confirmBox(title, text, ok, danger) { return X.modal(title, [X.h('div', {}, text)], [{ label: 'Cancel', value: false }, { label: ok || 'OK', cls: danger ? 'danger' : 'primary', value: true }]); }
export function closeModals() { document.querySelectorAll('.modal-bg').forEach(b => b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))); }

export async function refreshGit() {
  const S = X.S;
  if (!S.project) { S.git = null; renderStatusGit(); return null; }
  S.git = await X.wd.git.status(S.project).catch(() => ({ repo: false }));
  renderStatusGit();
  if (S.panel === 'git' || S.panel === 'gitrepo' || S.panel === 'files') X.renderSide();
  return S.git;
}
async function gitOp(op) {
  const { S, wd, toast } = X;
  if (op === 'push' || op === 'sync') { const r = (S.git.remotes || []).find(x => x.remote === 'origin'); if (!r) return publishDialog(); }
  const label = { fetch: 'Fetching', pull: 'Pulling', push: 'Pushing', sync: 'Syncing' }[op];
  setBusy(label + '…');
  try {
    if (/github\.com/.test(((S.git.remotes || []).find(x => x.remote === 'origin') || {}).url || '') && op !== 'fetch' && !S.account) { if (!(await signIn())) throw new Error('Sign in to GitHub to ' + op + '.'); }
    await wd.git[op](S.project);
    await refreshGit(); if (op === 'pull' || op === 'sync') { await X.refreshTree(); X.reloadOpen && X.reloadOpen(); }
    toast({ fetch: 'Fetched.', pull: 'Pulled.', push: 'Pushed.', sync: 'Synced.' }[op]);
  } catch (e) { toast(op[0].toUpperCase() + op.slice(1) + ' failed: ' + e.message, true); }
  finally { setBusy(''); }
}
function setBusy(t) { const b = document.getElementById('sbbusy'); if (b) b.textContent = t; }

export function renderGitChanges(side) {
  const { h, S, wd, toast } = X;
  side.innerHTML = '';
  side.append(h('div', { class: 'ph' }, h('span', {}, 'Git Changes' + (S.project ? ' - ' + X.base(S.project) : ''))));
  if (!S.project) { side.append(h('div', { class: 'empty' }, 'Open an addon to see its changes.')); return; }
  const g = S.git;
  if (!g) { side.append(h('div', { class: 'empty' }, 'Loading…')); refreshGit(); return; }
  if (!g.repo) {
    side.append(h('div', { class: 'gitempty' }, h('div', { class: 'big' }, ic('git')), h('div', {}, 'This addon is not under source control yet.'), h('button', { class: 'primary', onclick: () => createRepoDialog() }, 'Create Git Repository…'), h('div', { class: 'note' }, 'Or clone an existing repository from File > Clone Repository.')));
    return;
  }
  const bar = h('div', { class: 'gitbar' },
    h('span', { class: 'branchsel', title: 'Branches', onclick: e => branchMenu(e) }, ic('branch'), h('span', {}, g.branch || '(detached)'), h('span', { class: 'dd' }, '▾')),
    h('span', { class: 'grow' }),
    h('button', { class: 'tbb sm', title: 'Fetch', onclick: () => gitOp('fetch') }, ic('fetch')),
    h('button', { class: 'tbb sm', title: 'Pull', onclick: () => gitOp('pull') }, ic('pull'), g.behind ? h('sub', {}, g.behind) : ''),
    h('button', { class: 'tbb sm', title: 'Push', onclick: () => gitOp('push') }, ic('push'), g.ahead ? h('sub', {}, g.ahead) : ''),
    h('button', { class: 'tbb sm', title: 'Sync (Pull then Push)', onclick: () => gitOp('sync') }, ic('sync')),
    h('button', { class: 'tbb sm', title: 'More actions', onclick: e => ctx(e, [['Fetch', () => gitOp('fetch')], ['Pull', () => gitOp('pull')], ['Push', () => gitOp('push')], ['Sync', () => gitOp('sync')], '-', ['New Branch…', newBranch], ['Manage Branches', () => X.showPanel('gitrepo', true)], '-', ['Open in GitHub', () => runCmd('git.openGithub')], ['Refresh', refreshGit]]) }, ic('more')));
  side.append(bar);
  if (g.remote && (g.ahead || g.behind)) side.append(h('div', { class: 'gitinfo' }, (g.behind ? g.behind + ' incoming' : '') + (g.ahead && g.behind ? ' / ' : '') + (g.ahead ? g.ahead + ' outgoing' : '') + ' · ', h('a', { onclick: () => X.showPanel('gitrepo', true) }, 'View all in Git Repository')));
  if (!g.remote) side.append(h('div', { class: 'gitinfo' }, 'This branch is not on GitHub yet. ', h('a', { onclick: () => publishDialog() }, 'Push to GitHub…')));
  const msg = h('textarea', { class: 'commitmsg', placeholder: 'Enter a message <Required>', rows: 3, value: S.commitMsg || '', oninput: e => { S.commitMsg = e.target.value; } });
  const staged = g.files.filter(f => f.staged), unstaged = g.files.filter(f => f.unstaged);
  const doCommit = async (mode) => {
    const m = msg.value.trim(); if (!m) { msg.focus(); return toast('Enter a commit message first.', true); }
    if (!S.account && !(await wd.github.account().catch(() => null))) { const ok = await confirmBox('Commit author', 'You are not signed in to GitHub, so commits will use the name "nvSE user". Sign in now so commits carry your GitHub name?', 'Sign in'); if (ok) await signIn(); }
    await X.saveAll();
    setBusy('Committing…');
    try {
      await wd.git.commit(S.project, m, !staged.length);
      S.commitMsg = '';
      await refreshGit();
      toast('Committed to ' + S.git.branch + '.');
      if (mode === 'push') await gitOp('push'); else if (mode === 'sync') await gitOp('sync');
    } catch (e) { toast('Commit failed: ' + e.message, true); } finally { setBusy(''); }
  };
  const label = staged.length ? 'Commit Staged' : 'Commit All';
  side.append(h('div', { class: 'commitbox' }, msg,
    h('div', { class: 'splitbtn' }, h('button', { class: 'primary', disabled: !g.files.length, onclick: () => doCommit() }, label),
      h('button', { class: 'primary dd', disabled: !g.files.length, onclick: e => ctx(e, [[label + ' and Push', () => doCommit('push')], [label + ' and Sync', () => doCommit('sync')]]) }, '▾'))));
  const list = h('div', { class: 'gitfiles' });
  const section = (title, files, isStaged) => {
    if (!files.length) return;
    const key = isStaged ? 'gStagedOpen' : 'gChangesOpen'; if (S[key] === undefined) S[key] = true;
    list.append(h('div', { class: 'gsec' }, h('span', { class: 'tw ' + (S[key] ? 'o' : 'c'), onclick: () => { S[key] = !S[key]; renderGitChanges(side); } }), h('b', {}, title + ' (' + files.length + ')'), h('span', { class: 'grow' }),
      isStaged ? h('button', { class: 'tbb sm', title: 'Unstage All', onclick: async () => { await wd.git.unstageAll(S.project); refreshGit(); } }, ic('minus'))
        : [h('button', { class: 'tbb sm', title: 'Undo All Changes', onclick: async () => { if (await confirmBox('Undo all changes', 'Undo all ' + files.length + ' changes? This cannot be undone.', 'Undo Changes', true)) { await wd.git.discard(S.project, files.map(f => f.path)); await refreshGit(); await X.refreshTree(); X.reloadOpen && X.reloadOpen(); } } }, ic('discard')),
          h('button', { class: 'tbb sm', title: 'Stage All', onclick: async () => { await wd.git.stageAll(S.project); refreshGit(); } }, ic('plus'))]));
    if (!S[key]) return;
    for (const f of files) {
      const st = isStaged ? f.staged : f.unstaged;
      const nm = f.path.split('/').pop(), dir = f.path.slice(0, -nm.length - 1);
      const row = h('div', { class: 'grow2 row', title: f.path },
        fileGlyph({ name: nm }), h('span', { class: 'nm' }, nm), h('span', { class: 'dir' }, dir), h('span', { class: 'grow' }),
        h('span', { class: 'acts' }, isStaged ? h('button', { class: 'tbb sm', title: 'Unstage', onclick: async ev => { ev.stopPropagation(); await wd.git.unstage(S.project, [f.path]); refreshGit(); } }, ic('minus'))
          : [h('button', { class: 'tbb sm', title: 'Undo Changes', onclick: async ev => { ev.stopPropagation(); if (await confirmBox('Undo changes', 'Undo changes to ' + nm + '?', 'Undo Changes', true)) { await wd.git.discard(S.project, [f.path]); await refreshGit(); await X.refreshTree(); X.reloadOpen && X.reloadOpen(); } } }, ic('discard')),
            h('button', { class: 'tbb sm', title: 'Stage', onclick: async ev => { ev.stopPropagation(); await wd.git.stage(S.project, [f.path]); refreshGit(); } }, ic('plus'))]),
        h('span', { class: 'gst gst-' + st, title: { A: 'Added', M: 'Modified', D: 'Deleted' }[st] }, st));
      row.addEventListener('click', () => { if (st !== 'D') openDiff(f); });
      row.addEventListener('dblclick', () => { if (st !== 'D') X.openFile(f.abs); });
      row.addEventListener('contextmenu', e => ctx(e, [['Open', () => X.openFile(f.abs), '', st === 'D'], ['Compare with Unmodified…', () => openDiff(f), '', st === 'D'], '-', isStaged ? ['Unstage', async () => { await wd.git.unstage(S.project, [f.path]); refreshGit(); }] : ['Stage', async () => { await wd.git.stage(S.project, [f.path]); refreshGit(); }], ['Undo Changes', async () => { if (await confirmBox('Undo changes', 'Undo changes to ' + nm + '?', 'Undo Changes', true)) { await wd.git.discard(S.project, [f.path]); await refreshGit(); await X.refreshTree(); } }], '-', ['Open Containing Folder', () => wd.project.reveal(f.abs)], ['Copy Full Path', () => wd.project.copyPath(f.abs)]]));
      list.append(row);
    }
  };
  section('Staged Changes', staged, true);
  section('Changes', unstaged, false);
  if (!g.files.length) list.append(h('div', { class: 'empty' }, 'No changes. Your work is committed.'));
  side.append(list);
}

async function openDiff(f) {
  const { S, wd, h } = X;
  const monaco = X.monaco;
  const orig = await wd.git.headText(S.project, f.abs);
  const mod = await wd.project.read(f.abs).catch(() => '');
  const lang = /\.lua$/i.test(f.path) ? 'lua' : /\.xml$/i.test(f.path) ? 'xml' : 'plaintext';
  const bg = h('div', { class: 'diffwin' });
  const host = h('div', { class: 'diffhost' });
  bg.append(h('div', { class: 'diffhead' }, h('span', {}, f.path + ' (HEAD vs working copy)'), h('span', { class: 'grow' }), h('button', { onclick: () => X.openFile(f.abs) }, 'Open file'), h('button', { onclick: () => { de.dispose(); bg.remove(); } }, 'Close')), host);
  document.getElementById('main').append(bg);
  const de = monaco.editor.createDiffEditor(host, { readOnly: true, automaticLayout: true, renderSideBySide: true, minimap: { enabled: false } });
  de.setModel({ original: monaco.editor.createModel(orig, lang), modified: monaco.editor.createModel(mod, lang) });
}

function branchMenu(e) {
  const { S, wd, toast } = X; const g = S.git;
  const local = g.branches.map(b => [(b === g.branch ? '● ' : '') + b, async () => { if (b === g.branch) return; await checkoutBranch(b); }]);
  const remote = g.remoteBranches.filter(b => b !== 'HEAD' && !g.branches.includes(b)).map(b => ['origin/' + b, () => checkoutBranch(b, true)]);
  ctx(e, [['New Branch…', newBranch], '-', ...local, ...(remote.length ? ['-', ['Remote branches', remote]] : []), '-', ['Manage Branches', () => X.showPanel('gitrepo', true)]]);
  void wd; void toast;
}
async function checkoutBranch(b, track) {
  const { S, wd, toast } = X;
  if (S.git.files.length && !(await confirmBox('Switch branch', 'You have uncommitted changes. Switching to ' + b + ' may overwrite them. Continue?', 'Switch'))) return;
  await X.saveAll();
  try { await wd.git.checkout(S.project, b, false); await refreshGit(); await X.refreshTree(); X.reloadOpen && X.reloadOpen(); toast('Switched to ' + b + (track ? ' (tracking origin/' + b + ')' : '') + '.'); } catch (er) { toast('Checkout failed: ' + er.message, true); }
}
async function newBranch() {
  const { S, wd, h, modal, toast } = X; const g = S.git;
  const name = h('input', { placeholder: 'Branch name' });
  const base = h('select', {}, g.branches.map(b => h('option', { value: b, selected: b === g.branch }, b)));
  const co = h('input', { type: 'checkbox', checked: true });
  const r = await modal('Create a New Branch', [h('div', { class: 'f' }, h('label', {}, 'Branch name'), name), h('div', { class: 'f' }, h('label', {}, 'Based on'), base), h('label', { class: 'chk' }, co, ' Checkout branch')], [{ label: 'Cancel', value: null }, { label: 'Create', cls: 'primary', run: () => { const n = name.value.trim().replace(/\s+/g, '-'); if (!n) return false; return { n, base: base.value, co: co.checked }; } }]);
  if (!r) return;
  try {
    if (r.base !== g.branch) await wd.git.checkout(S.project, r.base, false);
    await wd.git.checkout(S.project, r.n, true);
    if (!r.co) await wd.git.checkout(S.project, g.branch, false);
    await refreshGit(); toast('Created branch ' + r.n + '.');
  } catch (er) { toast('Create branch failed: ' + er.message, true); }
}

export async function renderGitRepo(side) {
  const { h, S, wd } = X;
  side.innerHTML = '';
  side.append(h('div', { class: 'ph' }, h('span', {}, 'Git Repository' + (S.project ? ' - ' + X.base(S.project) : ''))));
  const g = S.git;
  if (!S.project || !g || !g.repo) { side.append(h('div', { class: 'gitempty' }, h('div', {}, S.project ? 'This addon is not a Git repository.' : 'Open an addon first.'), S.project ? h('button', { class: 'primary', onclick: () => createRepoDialog() }, 'Create Git Repository…') : h('button', { class: 'primary', onclick: () => cloneDialog() }, 'Clone Repository…'))); return; }
  const sel = S.repoSel || g.branch;
  const tree = h('div', { class: 'repobranches' });
  const brow = (label, ref, cur, remote) => {
    const r = h('div', { class: 'row' + (ref === sel ? ' sel' : '') }, ic('branch'), h('span', { class: 'nm' + (cur ? ' b' : '') }, label));
    r.addEventListener('click', () => { S.repoSel = ref; renderGitRepo(side); });
    r.addEventListener('dblclick', () => { if (!cur) checkoutBranch(remote ? ref.replace(/^origin\//, '') : ref, remote); });
    r.addEventListener('contextmenu', e => ctx(e, [['Checkout', () => checkoutBranch(remote ? ref.replace(/^origin\//, '') : ref, remote), '', cur], ['New Local Branch From…', newBranch], '-', ['Delete', async () => { if (await confirmBox('Delete branch', 'Delete local branch ' + ref + '?', 'Delete', true)) { try { await wd.git.deleteBranch(S.project, ref); S.repoSel = null; await refreshGit(); } catch (er) { X.toast(er.message, true); } } }, '', cur || remote]]));
    return r;
  };
  tree.append(h('div', { class: 'gsec' }, h('b', {}, 'Branches')));
  for (const b of g.branches) tree.append(brow(b, b, b === g.branch));
  if (g.remoteBranches.length) { tree.append(h('div', { class: 'gsec' }, h('b', {}, 'remotes/origin'))); for (const b of g.remoteBranches.filter(x => x !== 'HEAD')) tree.append(brow(b, 'origin/' + b, false, true)); }
  const hist = h('div', { class: 'repohist' });
  const wrap = h('div', { class: 'reposplit' }, tree, hist);
  side.append(wrap);
  hist.append(h('div', { class: 'empty' }, 'Loading history…'));
  const isCur = sel === g.branch;
  const [inc, out, log] = await Promise.all([isCur ? wd.git.incoming(S.project).catch(() => []) : [], isCur ? wd.git.outgoing(S.project).catch(() => []) : [], wd.git.log(S.project, sel.startsWith('origin/') ? 'refs/remotes/' + sel : sel, 150).catch(() => [])]);
  hist.innerHTML = '';
  const when = t => { const d = (Date.now() - t) / 1000; return d < 3600 ? Math.max(1, Math.round(d / 60)) + 'm ago' : d < 86400 ? Math.round(d / 3600) + 'h ago' : new Date(t).toLocaleDateString(); };
  const crow = (c, cls) => { const r = h('div', { class: 'crow ' + (cls || '') }, h('span', { class: 'dot' }), h('span', { class: 'cm' }, c.message.split('\n')[0]), h('span', { class: 'ca' }, c.author), h('span', { class: 'ct' }, when(c.time)), h('span', { class: 'co' }, c.oid.slice(0, 7))); r.addEventListener('click', () => commitDetails(c)); r.addEventListener('contextmenu', e => ctx(e, [['View Commit Details', () => commitDetails(c)], ['Copy Commit ID', () => navigator.clipboard.writeText(c.oid)], ['New Branch from Commit…', newBranch]])); return r; };
  if (isCur && inc.length) { hist.append(h('div', { class: 'gsec' }, h('b', {}, 'Incoming (' + inc.length + ')'), h('span', { class: 'grow' }), h('a', { onclick: () => gitOp('pull') }, 'Pull'))); for (const c of inc) hist.append(crow(c, 'in')); }
  if (isCur && out.length && g.remote) { hist.append(h('div', { class: 'gsec' }, h('b', {}, 'Outgoing (' + out.length + ')'), h('span', { class: 'grow' }), h('a', { onclick: () => gitOp('push') }, 'Push'))); for (const c of out) hist.append(crow(c, 'out')); }
  hist.append(h('div', { class: 'gsec' }, h('b', {}, 'Local History - ' + sel)));
  for (const c of log) hist.append(crow(c));
  if (!log.length) hist.append(h('div', { class: 'empty' }, 'No commits yet.'));
}
function commitDetails(c) {
  const { h, modal } = X;
  modal('Commit ' + c.oid.slice(0, 7), [h('div', {}, h('b', {}, c.message.split('\n')[0])), h('pre', { class: 'cmsg' }, c.message.split('\n').slice(1).join('\n').trim()), h('div', { class: 'note' }, c.author + ' <' + c.email + '>'), h('div', { class: 'note' }, new Date(c.time).toLocaleString()), h('div', { class: 'note mono' }, c.oid), c.parents && c.parents.length ? h('div', { class: 'note mono' }, 'Parent: ' + c.parents.map(p => p.slice(0, 7)).join(', ')) : ''], [{ label: 'Copy ID', value: null, run: () => { navigator.clipboard.writeText(c.oid); } }, { label: 'Close', value: null }]);
}

async function cloneDialog() {
  const { h, S, wd, modal, toast } = X;
  const url = h('input', { placeholder: 'https://github.com/owner/repo.git' });
  const def = (S.settings.projectsDir || '') ;
  const dest = h('input', { value: def });
  const repos = h('div', { class: 'repolist' });
  const fillDest = () => { const m = /([^/]+?)(\.git)?$/.exec(url.value.trim()); if (m && def) dest.value = def.replace(/[\\/]$/, '') + '\\' + m[1]; };
  url.addEventListener('input', fillDest);
  const browse = h('button', { onclick: async () => { const d = await wd.git.pickCloneFolder(); if (d) { const m = /([^/]+?)(\.git)?$/.exec(url.value.trim()); dest.value = d + (m ? '\\' + m[1] : ''); } } }, '…');
  const ghBtn = h('button', { onclick: async () => { if (!S.account && !(await signIn())) return; repos.innerHTML = 'Loading your repositories…'; const rs = await wd.github.repos().catch(er => { repos.textContent = er.message; return []; }); repos.innerHTML = ''; for (const r of rs) repos.append(h('div', { class: 'row', onclick: () => { url.value = r.clone_url; fillDest(); repos.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); repos.lastChild; } }, ic('github'), h('span', { class: 'nm' }, r.full_name), r.private ? h('span', { class: 'tag' }, 'Private') : '')); } }, 'Browse a repository: GitHub');
  const r = await modal('Clone a repository', [h('div', { class: 'f' }, h('label', {}, 'Repository location'), url), h('div', { class: 'f' }, h('label', {}, 'Path'), h('div', { class: 'row2' }, dest, browse)), h('div', { class: 'btnrow' }, ghBtn), repos], [{ label: 'Cancel', value: null }, { label: 'Clone', cls: 'primary', run: () => (url.value.trim() && dest.value.trim()) ? { u: url.value.trim(), d: dest.value.trim() } : false }]);
  if (!r) return;
  setBusy('Cloning…');
  try { const d = await wd.git.clone(r.u, r.d); toast('Cloned to ' + d + '.'); await X.openProject(d); } catch (er) { toast('Clone failed: ' + er.message, true); } finally { setBusy(''); }
}
async function createRepoDialog() {
  const { h, S, wd, modal, toast } = X;
  let tab = 'github';
  const name = h('input', { value: X.base(S.project) });
  const desc = h('input', { placeholder: 'Description (optional)' });
  const priv = h('input', { type: 'checkbox', checked: true });
  const acct = h('div', { class: 'note' });
  const body = h('div', {});
  const tabs = h('div', { class: 'ctabs' });
  const draw = () => {
    tabs.innerHTML = ''; body.innerHTML = '';
    for (const [k, l] of [['github', 'GitHub'], ['local', 'Local only']]) tabs.append(h('div', { class: 'ctab' + (tab === k ? ' on' : ''), onclick: () => { tab = k; draw(); } }, l));
    if (tab === 'github') { acct.textContent = S.account ? 'Account: ' + S.account.login : 'Not signed in. You will be asked to sign in to GitHub.'; body.append(acct, h('div', { class: 'f' }, h('label', {}, 'Repository name'), name), h('div', { class: 'f' }, h('label', {}, 'Description'), desc), h('label', { class: 'chk' }, priv, ' Private repository')); }
    else body.append(h('div', { class: 'note' }, 'Creates a Git repository in ' + S.project + ' with an initial commit. You can push it to GitHub later.'));
  };
  draw();
  const r = await modal('Create a Git repository', [tabs, h('div', { class: 'f' }, h('label', {}, 'Local path'), h('input', { value: S.project, disabled: true })), body], [{ label: 'Cancel', value: null }, { label: 'Create and Push', cls: 'primary', run: () => ({ tab, n: name.value.trim(), d: desc.value.trim(), p: priv.checked }) }]);
  if (!r) return;
  await X.saveAll();
  try {
    if (r.tab === 'local') { setBusy('Creating repository…'); await wd.git.init(S.project); await wd.git.stageAll(S.project); await wd.git.commit(S.project, 'Add project files.'); await refreshGit(); toast('Created a local Git repository.'); }
    else { if (!S.account && !(await signIn())) return; setBusy('Creating GitHub repository…'); const u = await wd.git.publish(S.project, r.n, r.p, r.d); await refreshGit(); toast('Pushed to ' + u); }
  } catch (er) { toast('Create repository failed: ' + er.message, true); } finally { setBusy(''); }
}
async function publishDialog() { return createRepoDialog(); }

export function buildStatus() {
  const { h } = X;
  const st = document.getElementById('status');
  st.append(h('span', { id: 'sbbusy', class: 'busy' }), h('span', { id: 'sbgit', class: 'sbgit' }), h('span', { id: 'sbext' }));
}
export function renderStatusGit() {
  const { h, S } = X;
  const el = document.getElementById('sbgit'); if (!el) return;
  el.innerHTML = '';
  if (!S.project) return;
  const g = S.git;
  if (!g || !g.repo) { el.append(h('span', { class: 'sbi', title: 'Add this addon to source control', onclick: () => createRepoDialog() }, ic('push'), ' Add to Source Control')); return; }
  el.append(
    h('span', { class: 'sbi', title: (g.ahead || 0) + ' outgoing / ' + (g.behind || 0) + ' incoming', onclick: () => X.showPanel('gitrepo', true) }, ic('pull'), ' ' + (g.behind || 0), ' ', ic('push'), ' ' + (g.ahead || 0)),
    h('span', { class: 'sbi', title: g.files.length + ' pending changes', onclick: () => X.showPanel('git', true) }, ic('props'), ' ' + g.files.length),
    h('span', { class: 'sbi', title: 'Branches', onclick: e => branchMenu(e) }, ic('branch'), ' ' + (g.branch || '(detached)')),
    h('span', { class: 'sbi', title: 'Repository', onclick: () => X.showPanel('gitrepo', true) }, ic('gitrepo'), ' ' + X.base(g.root)));
}

async function findInFiles() {
  const { h, S, wd, modal } = X;
  const q = h('input', { placeholder: 'Find what' });
  const cs = h('input', { type: 'checkbox' });
  const r = await modal('Find in Files', [h('div', { class: 'f' }, h('label', {}, 'Find what'), q), h('label', { class: 'chk' }, cs, ' Match case'), h('div', { class: 'note' }, 'Look in: ' + S.project)], [{ label: 'Cancel', value: null }, { label: 'Find All', cls: 'primary', run: () => q.value ? { q: q.value, cs: cs.checked } : false }]);
  if (!r) return;
  const hits = [];
  const walk = ns => { for (const n of ns || []) { if (n.dir) walk(n.children); else if (n.kind === 'code') hits.push(n.path); } };
  walk(S.tree && S.tree.children);
  const res = [];
  for (const p of hits) {
    const open = S.files.get(p);
    const text = open && open.model ? open.model.getValue() : await wd.project.read(p).catch(() => '');
    text.split(/\r?\n/).forEach((line, i) => { if ((r.cs ? line : line.toLowerCase()).includes(r.cs ? r.q : r.q.toLowerCase())) res.push({ p, line: i + 1, text: line.trim() }); });
  }
  showFindResults(r.q, res);
}
function showFindResults(q, res) {
  const { h, S } = X;
  document.querySelectorAll('.findres').forEach(x => x.remove());
  const box = h('div', { class: 'findres' }, h('div', { class: 'diffhead' }, h('span', {}, 'Find All "' + q + '": ' + res.length + ' match' + (res.length === 1 ? '' : 'es') + ' in ' + new Set(res.map(r => r.p)).size + ' file(s)'), h('span', { class: 'grow' }), h('button', { onclick: () => box.remove() }, 'Close')));
  const list = h('div', { class: 'frl' });
  for (const r of res) list.append(h('div', { class: 'row', onclick: async () => { await X.openFile(r.p); const e = S.editor; e.revealLineInCenter(r.line); e.setPosition({ lineNumber: r.line, column: 1 }); e.focus(); } }, h('span', { class: 'dir' }, r.p.slice(S.project.length + 1) + '(' + r.line + '):'), h('span', { class: 'nm' }, r.text.slice(0, 200))));
  box.append(list);
  document.getElementById('main').append(box);
}
async function checkAll() {
  const { S, wd } = X;
  const ps = []; const walk = ns => { for (const n of ns || []) { if (n.dir) walk(n.children); else if (/\.(lua|xml)$/i.test(n.name)) ps.push(n.path); } };
  walk(S.tree && S.tree.children);
  const res = [];
  for (const p of ps) {
    const open = S.files.get(p);
    const text = open && open.model ? open.model.getValue() : await wd.project.read(p).catch(() => '');
    const errs = X.lintText ? X.lintText(p, text) : [];
    for (const e of errs) res.push({ p, line: e.line, text: e.message });
  }
  if (!res.length) return X.toast('Checked ' + ps.length + ' files. No problems found.');
  showFindResults('problems', res);
}

const EXT = { loaded: new Map(), list: () => [...EXT.loaded.values()].map(x => x.info) };
function extApi(info) {
  const { h, S, wd, toast, modal } = X;
  const store = { data: null };
  return {
    id: info.id, version: info.version, h, toast, modal, ask: X.ask, confirm: confirmBox, contextMenu: ctx,
    icon: (svgInner) => X.h('span', { class: 'vi', html: '<svg viewBox="0 0 24 24">' + svgInner + '</svg>' }),
    addPanel: (id, p) => { S.panels.set(info.id + '.' + id, { ...p, owner: info.id }); X.addActivity(info.id + '.' + id, p); },
    showPanel: id => X.showPanel(info.id + '.' + id, true),
    addCommand: (id, label, run, menu) => { CMD.set(info.id + '.' + id, { id: info.id + '.' + id, label, run, ext: true, menu }); },
    runCommand: runCmd,
    addStatusItem: (text, onclick) => { const el = h('span', { class: 'sbi', onclick }, text); document.getElementById('sbext').append(el); return el; },
    addToolbarButton: (svgInner, title, onclick) => { const b = h('button', { class: 'tbb', title, onclick }, h('span', { class: 'vi', html: '<svg viewBox="0 0 24 24">' + svgInner + '</svg>' })); document.getElementById('toolbar').insertBefore(b, document.querySelector('#toolbar .grow')); return b; },
    editor: { active: () => S.active, text: () => { const f = S.files.get(S.active); return f && f.model ? f.model.getValue() : null; }, selection: () => { const e = S.editor; const sel = e && e.getSelection(); return sel && e.getModel() ? e.getModel().getValueInRange(sel) : ''; }, insert: t => { const e = S.editor; if (!e || !e.getModel()) return false; e.executeEdits(info.id, [{ range: e.getSelection(), text: t, forceMoveMarkers: true }]); e.focus(); return true; }, open: p => X.openFile(p), save: () => X.saveFile(S.active), goto: line => { const e = S.editor; if (!e || !e.getModel()) return; e.revealLineInCenter(line); e.setPosition({ lineNumber: line, column: 1 }); e.focus(); } },
    project: { dir: () => S.project, tree: () => S.tree, read: p => wd.project.read(p), write: (p, t) => wd.project.write(p, t), refresh: () => X.refreshTree(), newFile: (d, n, t) => wd.project.newFile(d, n, t) },
    github: { account: () => S.account, signIn, api: (m, p, b) => wd.github.api(m, p, b) },
    wow: { status: () => S.game, gameDir: async () => { const a = await wd.wow.addonsDir(); return a ? a.replace(/[\\/]Interface[\\/]AddOns[\\/]?$/i, '') : null; }, texture: p => 'wowtex://tex/' + encodeURIComponent(p), searchTextures: (q, n) => wd.wow.searchTextures(q, n), addonsDir: () => wd.wow.addonsDir() },
    storage: { get: async (k, d) => { if (!store.data) store.data = await wd.ext.storeGet(info.id); return k in store.data ? store.data[k] : d; }, set: async (k, v) => { if (!store.data) store.data = await wd.ext.storeGet(info.id); store.data[k] = v; await wd.ext.storeSet(info.id, store.data); } },
    fs: { read: f => wd.project.read(f), write: (f, t) => wd.project.write(f, t), list: d => wd.ext.listDir(d), exists: f => wd.project.exists(f), reveal: f => wd.project.reveal(f) },
    on: (ev, cb) => { const fn = e => cb(e.detail); window.addEventListener('wd:' + ev, fn); return () => window.removeEventListener('wd:' + ev, fn); },
    install: (dir, addonsDir) => wd.project.install(dir, addonsDir),
    openExternal: u => X.openLink(u)
  };
}
async function loadExtensions() {
  const list = await X.wd.ext.list().catch(() => []);
  for (const info of list) {
    if (info.error) { console.warn('Extension ' + info.id + ': ' + info.error); continue; }
    try {
      if (info.css) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'wdext://' + encodeURIComponent(info.dir.split(/[\\/]/).pop().toLowerCase()) + '/' + (info.style || 'style.css'); document.head.append(l); }
      const mod = await import(/* @vite-ignore */ 'wdext://' + encodeURIComponent(info.dir.split(/[\\/]/).pop().toLowerCase()) + '/' + (info.mainFile || 'main.js'));
      const act = mod.activate || mod.default;
      if (typeof act === 'function') await act(extApi(info));
      EXT.loaded.set(info.id, { info: { id: info.id, name: info.name, version: info.version, type: info.type }, mod });
    } catch (e) { X.toast('Could not load ' + (info.name || info.id) + ': ' + e.message, true); }
  }
}

export async function initVS(ctxObj) {
  X = ctxObj; X.EXT = EXT; X.S.panels = X.S.panels || new Map();
  if (X.wd && X.wd.app && X.wd.app.onSubmitExt) X.wd.app.onSubmitExt(() => submitExtension());
  registerCommands();
  buildBars();
  buildStatus();
  await loadExtensions();
  return { refreshGit, renderSolutionExplorer, renderGitChanges, renderGitRepo, updateTitle, navPush, renderAccount, ctx };
}
export { runCmd, cmd, gitMark, fileGlyph, seMenu };

async function submitExtension() {
  const { wd, h, toast, modal, S } = X;
  let dir = S.project && (await wd.project.exists(S.project + '/manifest.json').catch(() => false)) ? S.project : null;
  if (!dir) { dir = await wd.project.pickFolder(); if (!dir) return; }
  let r; try { r = await wd.github.checkSubmission(dir); } catch (e) { toast(e.message, true); return; }
  if (r.errs.length) { modal('Not ready to submit', [h('div', {}, 'Fix these first, then submit again:'), h('ul', {}, r.errs.map(e => h('li', {}, e)))], [{ label: 'OK', value: null, cls: 'primary' }]); return; }
  const m = r.manifest;
  if (!S.account && !(await signIn())) return;
  if (!S.account) return;
  const ok = await confirmBox('Submit ' + m.name, `Submit ${m.name} ${m.version} (${m.type}, ${r.files} files) to the nvSE marketplace as ${S.account.login}? It's tested automatically, and once it's accepted everyone can download it from the launcher.`, 'Submit');
  if (!ok) return;
  toast('Submitting ' + m.name + '…');
  try {
    const pr = await wd.github.submitExtension(dir);
    modal('Submitted', [h('div', {}, `${pr.name} ${pr.version} is submitted. The tests run now, and the results show on the submission page.`)], [{ label: 'Open submission', cls: 'primary', run: () => { wd.app.openExternal(pr.url); } }, { label: 'Close', value: null }]);
  } catch (e) { toast('Submit failed: ' + e.message.split('\n')[0], true); }
}
