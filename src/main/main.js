const { app, BrowserWindow, ipcMain, dialog, protocol, shell, Menu } = require('electron');
const fs = require('fs');
const path = require('path');
const { Game } = require('./game');
const project = require('./project');
const updater = require('./updater');
const gitx = require('./git');
const github = require('./github');
const bnet = require('./bnet');
const ext = require('./ext');
const DATA = (() => {
  const env = process.env.NVSE_DATA_DIR;
  if (env) return env;
  if (app.isPackaged) { try { const d = JSON.parse(fs.readFileSync(path.join(path.dirname(process.execPath), 'nvse-data.json'), 'utf8')).dataDir; if (d) return d; } catch (e) { void e; } return path.join(path.dirname(path.dirname(process.execPath)), 'Data'); }
  return app.getPath('appData');
})();
process.env.NVSE_DATA_DIR = DATA;
if (DATA !== app.getPath('appData')) { const tmp = path.join(DATA, 'Temp'); try { fs.mkdirSync(tmp, { recursive: true }); } catch (e) { void e; } process.env.TEMP = tmp; process.env.TMP = tmp; app.setPath('temp', tmp); app.setPath('crashDumps', path.join(DATA, 'Crashpad')); }
const GH_HANDOFF = process.env.NVSE_GH_SESSION || null; delete process.env.NVSE_GH_SESSION;
const LAUNCHER_DIR = path.join(path.dirname(DATA), 'nvSE Launcher');

protocol.registerSchemesAsPrivileged([{ scheme: 'wowtex', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, bypassCSP: true } }, { scheme: 'wdext', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);

{ const o = path.join(app.getPath('appData'), 'VS WoW Developer'), n = path.join(app.getPath('appData'), 'nvSE'); try { if (fs.existsSync(o) && !fs.existsSync(n)) fs.renameSync(o, n); } catch {} }
if (!process.argv.some(a => a.startsWith('--user-data-dir'))) app.setPath('userData', path.join(DATA, 'nvSE'));
const userDir = () => app.getPath('userData');
const settingsFile = () => path.join(userDir(), 'settings.json');
let settings = {};
function loadSettings() { try { settings = JSON.parse(fs.readFileSync(settingsFile(), 'utf8')); } catch (e) { settings = {}; } }
function saveSettings() { fs.mkdirSync(userDir(), { recursive: true }); fs.writeFileSync(settingsFile(), JSON.stringify(settings, null, 2)); }

let game;
gitx.setAuth(() => github.token(), () => github.author());
let win;

function detectWoW() {
  const found = [];
  const drives = 'CDEFGHIJ'.split('');
  const rel = ['World of Warcraft', 'Program Files (x86)\\World of Warcraft', 'Program Files\\World of Warcraft', 'Games\\World of Warcraft', 'Blizzard Downloads\\World of Warcraft', 'Blizzard\\World of Warcraft', 'Battle.net\\World of Warcraft'];
  if (process.platform !== 'win32') return found;
  for (const d of drives) for (const r of rel) {
    const p = d + ':\\' + r;
    try { if (fs.existsSync(path.join(p, '.build.info'))) found.push(p); } catch (e) { void e; }
  }
  return found;
}

function openGame() {
  if (!settings.wowRoot) return null;
  try { return game.open(settings.wowRoot, settings.product); } catch (e) { return { error: e.message }; }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1600, height: 960, minWidth: 1000, minHeight: 640,
    backgroundColor: '#1e1e1e', title: 'nvSE', show: false, frame: false,
    icon: path.join(__dirname, '..', '..', 'assets', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: false, webviewTag: true }
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  if (process.argv.includes('--submit-extension')) win.webContents.once('did-finish-load', () => setTimeout(() => { if (!win.isDestroyed()) win.webContents.send('app:submitExt'); }, 2500));
  win.loadFile(path.join(__dirname, '..', '..', 'dist', 'index.html'));
  const ws = () => { if (win && !win.isDestroyed()) win.webContents.send('win:state', win.isMaximized()); };
  win.on('maximize', ws); win.on('unmaximize', ws);
  let flushed = false;
  win.on('close', e => { if (flushed) return; e.preventDefault(); win.webContents.send('app:flush'); setTimeout(() => { flushed = true; if (!win.isDestroyed()) win.close(); }, 2000); });
  ipcMain.removeAllListeners('app:flushed');
  ipcMain.on('app:flushed', () => { flushed = true; if (win && !win.isDestroyed()) win.close(); });
  win.webContents.setWindowOpenHandler(({ url }) => { win.webContents.send('app:openLink', url); return { action: 'deny' }; });
  win.webContents.on('did-attach-webview', (e, wc) => wc.setWindowOpenHandler(({ url }) => { win.webContents.send('app:openLink', url); return { action: 'deny' }; }));
  win.webContents.on('will-attach-webview', (e, wp, params) => { delete wp.preload; wp.nodeIntegration = false; wp.contextIsolation = true; if (!/^https:\/\//.test(params.src)) e.preventDefault(); });
}

function fromLauncher() {
  if (!app.isPackaged) return true;
  const f = path.join(DATA, 'nvSE', 'launch.token');
  let ok = false;
  try { const d = JSON.parse(fs.readFileSync(f, 'utf8')); ok = !!process.env.NVSE_LAUNCH_TOKEN && d.t === process.env.NVSE_LAUNCH_TOKEN && (d.exp ? Date.now() < d.exp : Date.now() - d.at < 120000); } catch (e) { void e; }
  try { fs.rmSync(f, { force: true }); } catch (e) { void e; }
  delete process.env.NVSE_LAUNCH_TOKEN;
  return ok;
}
function openLauncher() {
  const c = [path.join(path.dirname(process.execPath), '..', 'nvSE Launcher', 'nvSE Launcher.exe'), path.join(LAUNCHER_DIR, 'nvSE Launcher.exe')];
  const exe = c.find(x => { try { return fs.existsSync(x); } catch (e) { return false; } });
  if (exe) { require('child_process').spawn(exe, [], { detached: true, stdio: 'ignore' }).unref(); return true; }
  return false;
}

app.whenReady().then(() => {
  if (!fromLauncher()) {
    if (!openLauncher()) dialog.showMessageBoxSync({ type: 'info', title: 'nvSE', message: 'Open nvSE from the nvSE Launcher.' });
    app.exit(0);
    return;
  }
  if (GH_HANDOFF) { try { github.importSession(JSON.parse(Buffer.from(GH_HANDOFF, 'base64').toString('utf8'))); } catch (e) { void e; } }
  loadSettings();
  const lf = app.isPackaged ? path.join(process.resourcesPath, 'listfile.csv') : path.join(__dirname, '..', '..', 'assets', 'listfile.csv');
  game = new Game(path.join(userDir(), 'gamecache'), lf);
  openGame();
  protocol.handle('wdext', async req => {
    const u = new URL(req.url);
    const base = path.resolve(ext.dir());
    let host = decodeURIComponent(u.hostname); try { const m = fs.readdirSync(base).find(n => n.toLowerCase() === host.toLowerCase()); if (m) host = m; } catch (e) { void e; }
    const f = path.resolve(base, host, '.' + decodeURIComponent(u.pathname));
    if (!f.startsWith(base + path.sep) || !fs.existsSync(f)) return new Response('Not found', { status: 404 });
    const type = /\.m?js$/i.test(f) ? 'text/javascript' : /\.css$/i.test(f) ? 'text/css' : /\.png$/i.test(f) ? 'image/png' : /\.svg$/i.test(f) ? 'image/svg+xml' : /\.json$/i.test(f) ? 'application/json' : 'application/octet-stream';
    return new Response(fs.readFileSync(f), { headers: { 'content-type': type } });
  });
  protocol.handle('wowtex', async req => {
    const u = new URL(req.url);
    const kind = u.hostname;
    const p = decodeURIComponent(u.pathname.slice(1));
    let buf = null, type = 'image/png';
    if (kind === 'tex') buf = game.texturePNG(p);
    else if (kind === 'font') { buf = game.font(p); type = 'font/ttf'; }
    else if (kind === 'local') {
      try {
        let fp = p;
        if (!/\.(png|jpe?g|blp|tga)$/i.test(fp)) fp = ['.tga', '.blp', '.png', '.jpg'].map(x => fp + x).find(x => fs.existsSync(x)) || fp;
        if (/\.(png|jpg|jpeg)$/i.test(fp)) { buf = fs.readFileSync(fp); type = /png$/i.test(fp) ? 'image/png' : 'image/jpeg'; }
        else if (/\.blp$/i.test(fp)) { const { decodeBLP, encodePNG } = require('./blp'); buf = encodePNG(decodeBLP(fs.readFileSync(fp))); }
        else if (/\.tga$/i.test(fp)) { buf = require('./tga').tgaToPNG(fs.readFileSync(fp)); }
      } catch (e) { buf = null; }
    }
    if (!buf) return new Response('', { status: 404 });
    return new Response(buf, { headers: { 'content-type': type, 'cache-control': 'max-age=31536000' } });
  });
  createWindow();
  updater.init(st => { if (win && !win.isDestroyed()) win.webContents.send('update:state', { status: st.status, version: st.version }); });
});

app.on('window-all-closed', () => app.quit());

const h = (name, fn) => ipcMain.handle(name, async (e, ...a) => {
  try { return { ok: true, value: await fn(...a) }; } catch (err) { return { ok: false, error: err.message || String(err) }; }
});

h('settings:get', () => settings);
h('settings:set', patch => { Object.assign(settings, patch); saveSettings(); return settings; });
h('wow:detect', () => detectWoW());
h('wow:flavors', root => Game.flavors(root));
h('wow:pickFolder', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Select your World of Warcraft folder', properties: ['openDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});
h('wow:connect', (root, product) => {
  settings.wowRoot = root; settings.product = product; saveSettings();
  const r = openGame();
  if (r && r.error) throw new Error(r.error);
  return gameStatus();
});
function gameStatus() {
  if (!game.casc) return null;
  const fl = Game.flavors(settings.wowRoot).find(f => f.product === game.casc.product) || {};
  return { product: game.casc.product, build: game.key, root: settings.wowRoot, folder: fl.folder || null, version: fl.version || null };
}
h('wow:status', () => gameStatus());
h('wow:atlas', () => game.atlasTable());
h('wow:npcs', () => game.npcTable());
h('wow:spells', () => game.spellTable());
h('wow:readText', p => game.readText(p));
h('wow:bundle', () => {
  const cached = game.cacheGet('uibundle.json');
  if (cached) return JSON.parse(cached);
  const files = game.uiFiles(['.xml', '.lua', '.toc']);
  const xml = [], api = [];
  let nineslice = null;
  const ifc = new Map();
  for (const p of files) {
    if (p.endsWith('.xml')) {
      if (/\/(glue|glues)[^/]*\//.test(p) || /blizzard_glue/.test(p)) continue;
      const t = game.readText(p); if (t) xml.push({ path: p, text: t });
    } else if (p.includes('/blizzard_apidocumentationgenerated/')) {
      const t = game.readText(p); if (t) api.push({ path: p, text: t });
    } else if (p.endsWith('/nineslicelayouts.lua') && (!nineslice || p.includes('/mainline/'))) {
      const t = game.readText(p); if (t) nineslice = t;
    } else if (p.endsWith('.toc')) {
      const t = game.readText(p); const m = t && /^##\s*Interface:\s*([\d, ]+)/mi.exec(t);
      if (m) for (const v of m[1].split(',').map(x => +x.trim()).filter(x => x >= 10000)) ifc.set(v, (ifc.get(v) || 0) + 1);
    }
  }
  const iface = ifc.size ? String([...ifc.keys()].sort((a, b) => b - a)[0]) : null;
  const out = { xml, api, nineslice, iface };
  game.cachePut('uibundle.json', JSON.stringify(out));
  return out;
});
h('wow:uiFiles', exts => game.uiFiles(exts));
h('wow:cacheGet', n => game.cacheGet(n));
h('wow:cachePut', (n, t) => game.cachePut(n, t));
h('wow:searchTextures', (q, n) => game.searchTextures(q, n));
h('wow:textureDir', p => game.textureDir(p));
h('wow:addonsDir', () => {
  if (!settings.wowRoot) return null;
  const fl = Game.flavors(settings.wowRoot).find(f => f.product === (game.casc && game.casc.product));
  if (!fl || !fl.folder) return null;
  return path.join(settings.wowRoot, fl.folder, 'Interface', 'AddOns');
});

h('wow:worldShot', () => {
  if (!settings.wowRoot) return null;
  const fl = Game.flavors(settings.wowRoot).find(f => f.product === (game.casc && game.casc.product));
  if (!fl || !fl.folder) return null;
  const dir = path.join(settings.wowRoot, fl.folder, 'Screenshots');
  let best = null;
  try { for (const f of fs.readdirSync(dir)) { if (!/\.(jpe?g|png)$/i.test(f)) continue; const st = fs.statSync(path.join(dir, f)); if (!best || st.mtimeMs > best.t) best = { f, t: st.mtimeMs }; } } catch (e) { return null; }
  if (!best) return null;
  const b = fs.readFileSync(path.join(dir, best.f));
  return 'data:image/' + (/png$/i.test(best.f) ? 'png' : 'jpeg') + ';base64,' + b.toString('base64');
});

h('project:pickFolder', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Open addon folder', properties: ['openDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});
h('project:pickParent', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Choose where to create the addon', properties: ['openDirectory', 'createDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});
h('project:tree', (dir, all) => project.tree(dir, all));
h('project:move', (f, d) => project.move(f, d));
h('ext:listDir', d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).map(e => { let st = null; try { st = fs.statSync(path.join(d, e.name)); } catch (er) { void er; } return { name: e.name, path: path.join(d, e.name), dir: e.isDirectory(), size: st ? st.size : 0, mtime: st ? st.mtimeMs : 0 }; }) : []);
h('project:read', f => project.read(f));
h('project:write', (f, t) => project.write(f, t));
h('project:create', (parent, opts) => project.create(parent, opts));
h('project:newFile', (dir, name, text) => project.newFile(dir, name, text));
h('project:newFolder', (dir, name) => project.newFolder(dir, name));
h('project:rename', (f, n) => project.rename(f, n));
h('project:delete', f => project.remove(f));
h('project:install', (dir, addonsDir) => project.install(dir, addonsDir));
h('project:reveal', f => shell.showItemInFolder(f));
h('project:exists', f => fs.existsSync(f));
h('project:pickFile', async () => { const r = await dialog.showOpenDialog(win, { title: 'Open File', properties: ['openFile'], filters: [{ name: 'Addon files', extensions: ['lua', 'xml', 'toc', 'tga', 'blp', 'png', 'jpg'] }, { name: 'All files', extensions: ['*'] }] }); return r.canceled ? null : r.filePaths[0]; });
h('win:minimize', () => win.minimize());
h('win:maximize', () => { if (win.isMaximized()) win.unmaximize(); else win.maximize(); return win.isMaximized(); });
h('win:close', () => win.close());
h('win:isMaximized', () => win.isMaximized());
h('app:version', () => app.getVersion());
h('app:openExternal', u => shell.openExternal(u));

h('update:check', () => updater.check().then(st => ({ status: st.status, version: st.version, error: st.error })));
h('update:restart', () => { if (updater.apply(true)) setTimeout(() => app.quit(), 200); return true; });

h('git:status', d => gitx.status(d));
h('git:init', d => { gitx.ignore(d); return gitx.init(d); });
h('git:stage', (d, f) => gitx.stage(d, f));
h('git:stageAll', d => gitx.stageAll(d));
h('git:unstage', (d, f) => gitx.unstage(d, f));
h('git:unstageAll', d => gitx.unstageAll(d));
h('git:discard', (d, f) => gitx.discard(d, f));
h('git:commit', (d, m, all) => gitx.commit(d, m, all));
h('git:fetch', d => gitx.fetch(d));
h('git:pull', d => gitx.pull(d));
h('git:push', d => gitx.push(d));
h('git:sync', d => gitx.sync(d));
h('git:checkout', (d, r, c) => gitx.checkout(d, r, c));
h('git:deleteBranch', (d, r) => gitx.deleteBranch(d, r));
h('git:log', (d, r, n, f) => gitx.log(d, r, n, f));
h('git:incoming', d => gitx.incoming(d));
h('git:outgoing', d => gitx.outgoing(d));
h('git:headText', (d, f) => gitx.headText(d, f));
h('git:clone', (u, d) => gitx.clone(u, d));
h('git:pickCloneFolder', async () => { const r = await dialog.showOpenDialog(win, { title: 'Choose where to clone', properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? null : r.filePaths[0]; });
h('git:publish', async (d, name, priv, desc) => {
  if (!github.token()) throw new Error('Sign in to GitHub first.');
  let st = await gitx.status(d);
  if (!st.repo) { gitx.ignore(d); st = await gitx.init(d); }
  if (!st.branch || !(await gitx.log(d)).length) { await gitx.stageAll(d); await gitx.commit(d, 'Add project files.'); }
  else if (st.files.length) { await gitx.stageAll(d); await gitx.commit(d, 'Add project files.'); }
  const repo = await github.createRepo(name, priv, desc);
  await gitx.addRemote(d, repo.clone_url);
  await gitx.push(d);
  return repo.html_url;
});
h('bnet:account', () => bnet.account());
h('bnet:configured', () => bnet.configured());
h('bnet:signIn', r => bnet.startSignIn(r));
h('bnet:cancel', () => bnet.cancelSignIn());
h('bnet:refresh', () => bnet.refresh());
h('bnet:character', (r, n) => bnet.character(r, n));
h('bnet:signOut', () => bnet.signOut());
h('github:account', () => github.account());
h('github:startSignIn', () => github.startSignIn());
h('github:finishSignIn', () => github.finishSignIn());
h('github:cancelSignIn', () => github.cancelSignIn());
h('github:signOut', () => github.signOut());
h('github:repos', () => github.repos());
h('github:api', (m, p, b) => github.api(m, p, b));
h('github:raw', (p, a) => github.raw(p, a));
h('github:count', p => github.count(p));
h('github:graphql', (q, v) => github.graphql(q, v));
h('github:checkSubmission', d => { const r = github.checkSubmission(d); return { errs: r.errs, manifest: r.m, files: r.files.length }; });
h('github:submitExtension', d => github.submitExtension(d));
h('ext:list', () => ext.list());
h('ext:dir', () => ext.dir());
h('ext:storeGet', id => ext.storeGet(id));
h('ext:storeSet', (id, d) => ext.storeSet(id, d));
h('ext:openDir', () => { fs.mkdirSync(ext.dir(), { recursive: true }); return shell.openPath(ext.dir()); });
h('project:copyIn', async dir => {
  const r = await dialog.showOpenDialog(win, { title: 'Add Existing Item', properties: ['openFile', 'multiSelections'], filters: [{ name: 'Addon files', extensions: ['lua', 'xml', 'toc', 'tga', 'blp', 'png', 'jpg', 'ttf', 'otf', 'ogg', 'mp3'] }] });
  if (r.canceled) return [];
  return r.filePaths.map(f => { const to = path.join(dir, path.basename(f)); fs.copyFileSync(f, to); return to; });
});
h('project:copyPath', p => { require('electron').clipboard.writeText(p); return true; });
h('project:openTerminal', d => { require('child_process').spawn('cmd.exe', ['/c', 'start', 'cmd.exe', '/k', 'cd /d "' + d + '"'], { detached: true, stdio: 'ignore' }).unref(); return true; });
h('app:openLauncher', async arg => {
  const exe = path.join(path.dirname(process.execPath), '..', 'nvSE Launcher', 'nvSE Launcher.exe');
  const f = [exe, path.join(LAUNCHER_DIR, 'nvSE Launcher.exe')].find(x => fs.existsSync(x));
  if (!f) throw new Error('The nvSE Launcher is not installed.');
  const a = typeof arg === 'string' && /^--(report=(problem|suggestion)|tab=[a-z]+)$/.test(arg) ? [arg] : [];
  if (a.length && a[0].startsWith('--report=') && win) { try { const sp = path.join(app.getPath('temp'), 'nvse-report-shot.png'); fs.writeFileSync(sp, (await win.webContents.capturePage()).toPNG()); a.push('--shot=' + sp); } catch (e) { void e; } }
  require('child_process').spawn(f, a, { detached: true, stdio: 'ignore' }).unref(); return true;
});
