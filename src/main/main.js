const { app, BrowserWindow, ipcMain, dialog, protocol, shell, Menu } = require('electron');
const fs = require('fs');
const path = require('path');
const { Game } = require('./game');
const project = require('./project');
const updater = require('./updater');

protocol.registerSchemesAsPrivileged([{ scheme: 'wowtex', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, bypassCSP: true } }]);

const userDir = () => app.getPath('userData');
const settingsFile = () => path.join(userDir(), 'settings.json');
let settings = {};
function loadSettings() { try { settings = JSON.parse(fs.readFileSync(settingsFile(), 'utf8')); } catch (e) { settings = {}; } }
function saveSettings() { fs.mkdirSync(userDir(), { recursive: true }); fs.writeFileSync(settingsFile(), JSON.stringify(settings, null, 2)); }

let game;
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
    backgroundColor: '#1e1e1e', title: 'VS: WoW Developer', show: false,
    icon: path.join(__dirname, '..', '..', 'assets', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: false }
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadFile(path.join(__dirname, '..', '..', 'dist', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
}

app.whenReady().then(() => {
  loadSettings();
  const lf = app.isPackaged ? path.join(process.resourcesPath, 'listfile.csv') : path.join(__dirname, '..', '..', 'assets', 'listfile.csv');
  game = new Game(path.join(userDir(), 'gamecache'), lf);
  openGame();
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
  return r;
});
h('wow:status', () => game.casc ? { product: game.casc.product, build: game.key, root: settings.wowRoot } : null);
h('wow:atlas', () => game.atlasTable());
h('wow:npcs', () => game.npcTable());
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
h('wow:addonsDir', () => {
  if (!settings.wowRoot) return null;
  const fl = Game.flavors(settings.wowRoot).find(f => f.product === (game.casc && game.casc.product));
  if (!fl || !fl.folder) return null;
  return path.join(settings.wowRoot, fl.folder, 'Interface', 'AddOns');
});

h('project:pickFolder', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Open addon folder', properties: ['openDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});
h('project:pickParent', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Choose where to create the addon', properties: ['openDirectory', 'createDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});
h('project:tree', dir => project.tree(dir));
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
h('app:version', () => app.getVersion());
h('app:openExternal', u => shell.openExternal(u));

h('update:check', () => updater.check().then(st => ({ status: st.status, version: st.version, error: st.error })));
h('update:restart', () => { if (updater.apply(true)) setTimeout(() => app.quit(), 200); return true; });
