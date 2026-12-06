const crypto = require('crypto');
const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const fs = require('original-fs');
const os = require('os');
const path = require('path');
const { execFile, spawn } = require('child_process');
const STUDIO = (() => { if (process.platform !== 'win32') return null; try { if (fs.existsSync('E:\\')) return 'E:\\Nolvus Studio Editor'; } catch (e) { void e; } return null; })();
const DATA = STUDIO ? path.join(STUDIO, 'Data') : app.getPath('appData');
if (STUDIO) { const tmp = path.join(STUDIO, 'Temp'); try { fs.mkdirSync(tmp, { recursive: true }); } catch (e) { void e; } process.env.TEMP = tmp; process.env.TMP = tmp; app.setPath('temp', tmp); app.setPath('crashDumps', path.join(DATA, 'Crashpad')); }

{ const o = path.join(app.getPath('appData'), 'VS WoW Developer Launcher'), n = path.join(app.getPath('appData'), 'nvSE Launcher'); try { if (fs.existsSync(o) && !fs.existsSync(n)) fs.renameSync(o, n); } catch {} }
app.setPath('userData', path.join(DATA, 'nvSE Launcher'));
{ const o = path.join(app.getPath('appData'), 'VS WoW Developer'), n = path.join(app.getPath('appData'), 'nvSE'); try { if (fs.existsSync(o) && !fs.existsSync(n)) fs.renameSync(o, n); } catch {} }
const REPO = 'NolvusMadeIt/nvSE-Installer';
const APP_EXE = 'nvSE.exe';
const EXT_DIR = () => path.join(DATA, 'nvSE', 'extensions');
const CFG = () => path.join(app.getPath('userData'), 'launcher.json');
const UA = { 'User-Agent': 'nvSE-Launcher', Accept: 'application/vnd.github+json' };
let win, cfg = {}, cache = { release: null, registry: null, self: null, checked: 0 }, busy = null;

function loadCfg() { try { cfg = JSON.parse(fs.readFileSync(CFG(), 'utf8')); } catch (e) { cfg = {}; } }
function saveCfg() { fs.mkdirSync(path.dirname(CFG()), { recursive: true }); fs.writeFileSync(CFG(), JSON.stringify(cfg, null, 2)); }
function defaultDir() {
  const sib = path.join(path.dirname(process.execPath), '..', 'nvSE');
  if (app.isPackaged && fs.existsSync(path.join(sib, APP_EXE))) return path.resolve(sib);
  return STUDIO ? path.join(STUDIO, 'nvSE') : path.join(process.env.LOCALAPPDATA || app.getPath('home'), 'Programs', 'nvSE');
}
const installDir = () => cfg.installDir || defaultDir();
function newer(a, b) {
  const pa = String(a).replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0), pb = String(b || '0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d > 0; }
  return false;
}
function installedVersion() {
  const d = installDir();
  if (!fs.existsSync(path.join(d, APP_EXE))) return null;
  try { return JSON.parse(fs.readFileSync(path.join(d, 'version.json'), 'utf8')).version; } catch (e) { void e; }
  return '1.0.0';
}
function send(ch, v) { if (win && !win.isDestroyed()) win.webContents.send(ch, v); }
function progress(id, text, pct) { send('progress', { id, text, pct }); }

async function getJson(u) { const r = await fetch(u, { headers: UA }); if (!r.ok) throw new Error('GitHub ' + r.status); return r.json(); }
async function download(url, file, id, label) {
  const r = await fetch(url, { headers: { 'User-Agent': UA['User-Agent'] } });
  if (!r.ok) throw new Error('Download ' + r.status);
  const total = +r.headers.get('content-length') || 0; let got = 0;
  const out = fs.createWriteStream(file);
  const reader = r.body.getReader();
  for (;;) { const { done, value } = await reader.read(); if (done) break; got += value.length; out.write(Buffer.from(value)); if (total) progress(id, label + ' ' + Math.round(got / 1048576) + ' of ' + Math.round(total / 1048576) + ' MB', got / total); }
  await new Promise(res => out.end(res));
}
function expand(zip, dest) {
  fs.mkdirSync(dest, { recursive: true });
  if (process.platform !== 'win32') return new Promise((res, rej) => execFile('unzip', ['-oq', zip, '-d', dest], e => e ? rej(e) : res()));
  return new Promise((res, rej) => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `Expand-Archive -LiteralPath '${zip.replace(/'/g, "''")}' -DestinationPath '${dest.replace(/'/g, "''")}' -Force`], { windowsHide: true }, e => e ? rej(e) : res()));
}
function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}
function appRunning() {
  if (process.platform !== 'win32') return Promise.resolve(false);
  return new Promise(res => execFile('tasklist', ['/FI', 'IMAGENAME eq ' + APP_EXE, '/NH'], { windowsHide: true }, (e, out) => res(!e && out.toLowerCase().includes(APP_EXE.toLowerCase()))));
}

async function check(force) {
  if (!force && cache.release && Date.now() - cache.checked < 60000) return status();
  const out = { error: null };
  try {
    const rels = await getJson(`https://api.github.com/repos/${REPO}/releases?per_page=30`);
    const pub = rels.filter(r => !r.draft && !r.prerelease);
    const appRel = pub.find(r => (r.assets || []).some(a => /-win\.zip$/i.test(a.name) && !/launcher/i.test(a.name)));
    const selfRel = pub.find(r => (r.assets || []).some(a => /launcher.*\.zip$/i.test(a.name)));
    cache.release = appRel ? { version: String(appRel.tag_name).replace(/^v/i, ''), notes: appRel.body || '', date: appRel.published_at, url: appRel.assets.find(a => /-win\.zip$/i.test(a.name) && !/launcher/i.test(a.name)).browser_download_url, page: appRel.html_url } : null;
    cache.self = selfRel ? { version: String(selfRel.tag_name).replace(/^v/i, '').replace(/^launcher-/i, ''), url: selfRel.assets.find(a => /launcher.*\.zip$/i.test(a.name)).browser_download_url } : null;
    const reg = await fetch(`https://raw.githubusercontent.com/${REPO}/main/registry.json`, { headers: { 'User-Agent': UA['User-Agent'] }, cache: 'no-store' });
    cache.registry = reg.ok ? (await reg.json()).items || [] : [];
    cache.checked = Date.now();
    cfg.checks = cfg.checks || {}; for (const k of ['app', 'self', ...cache.registry.map(r => r.id)]) cfg.checks[k] = cache.checked; saveCfg();
  } catch (e) { out.error = e.message; }
  return { ...status(), ...out };
}
function installedExts() {
  const out = {};
  try { for (const e of fs.readdirSync(EXT_DIR(), { withFileTypes: true })) { if (!e.isDirectory()) continue; try { const m = JSON.parse(fs.readFileSync(path.join(EXT_DIR(), e.name, 'manifest.json'), 'utf8')); out[m.id || e.name] = { version: m.version, disabled: !!m.disabled, name: m.name, type: m.type, description: m.description, folder: e.name }; } catch (er) { void er; } } } catch (e) { void e; }
  return out;
}
function status() {
  return { installDir: installDir(), installed: installedVersion(), latest: cache.release, registry: cache.registry || [], exts: installedExts(), self: { version: app.getVersion(), latest: cache.self && newer(cache.self.version, app.getVersion()) ? cache.self.version : null }, busy, checked: cache.checked, checks: cfg.checks || {}, autoLaunch: !!cfg.closeOnLaunch };
}

async function installApp() {
  if (busy) throw new Error('Already working on ' + busy + '.');
  if (!cache.release) await check(true);
  if (!cache.release) throw new Error('No release found.');
  if (await appRunning()) throw new Error('Close nvSE first, then try again.');
  busy = 'app';
  try {
    const tmp = path.join(os.tmpdir(), 'vswd-launcher'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
    const zip = path.join(tmp, 'app.zip');
    await download(cache.release.url, zip, 'app', 'Downloading');
    progress('app', 'Extracting', 1);
    await expand(zip, path.join(tmp, 'files'));
    if (!fs.existsSync(path.join(tmp, 'files', APP_EXE))) throw new Error('The package is missing ' + APP_EXE + '.');
    progress('app', 'Installing', 1);
    copyDir(path.join(tmp, 'files'), installDir());
    fs.writeFileSync(path.join(installDir(), 'version.json'), JSON.stringify({ version: cache.release.version }));
    fs.rmSync(tmp, { recursive: true, force: true });
    progress('app', '', null);
    return status();
  } finally { busy = null; }
}
async function uninstallApp() {
  if (await appRunning()) throw new Error('Close nvSE first.');
  fs.rmSync(installDir(), { recursive: true, force: true });
  return status();
}
function launchToken() {
  const t = crypto.randomBytes(24).toString('hex');
  const f = path.join(DATA, 'nvSE', 'launch.token');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify({ t, at: Date.now() }));
  return { ...process.env, NVSE_LAUNCH_TOKEN: t };
}
function launch() {
  const exe = path.join(installDir(), APP_EXE);
  if (!fs.existsSync(exe)) throw new Error('nvSE is not installed.');
  spawn(exe, [], { detached: true, stdio: 'ignore', cwd: installDir(), env: launchToken() }).unref();
  if (cfg.closeOnLaunch) setTimeout(() => app.quit(), 800);
  return true;
}
async function installExt(id) {
  const it = (cache.registry || []).find(x => x.id === id); if (!it) throw new Error('Unknown item ' + id + '.');
  if (busy) throw new Error('Already working on ' + busy + '.');
  busy = id;
  try {
    const tmp = path.join(os.tmpdir(), 'vswd-ext-' + id); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
    await download(it.url, path.join(tmp, 'x.zip'), id, 'Downloading');
    if (it.sha256 && crypto.createHash('sha256').update(fs.readFileSync(path.join(tmp, 'x.zip'))).digest('hex') !== it.sha256) throw new Error('The download for ' + (it.name || id) + ' is damaged. Try again.');
    await expand(path.join(tmp, 'x.zip'), path.join(tmp, 'f'));
    let src = path.join(tmp, 'f');
    if (!fs.existsSync(path.join(src, 'manifest.json'))) { const sub = fs.readdirSync(src).find(n => fs.existsSync(path.join(src, n, 'manifest.json'))); if (!sub) throw new Error('Package has no manifest.json.'); src = path.join(src, sub); }
    const dst = path.join(EXT_DIR(), id);
    const keep = path.join(dst, 'storage.json'); const saved = fs.existsSync(keep) ? fs.readFileSync(keep) : null;
    fs.rmSync(dst, { recursive: true, force: true });
    copyDir(src, dst);
    if (saved) fs.writeFileSync(keep, saved);
    fs.rmSync(tmp, { recursive: true, force: true });
    progress(id, '', null);
    return status();
  } finally { busy = null; }
}
function removeExt(id) { const e = installedExts()[id]; if (e) fs.rmSync(path.join(EXT_DIR(), e.folder), { recursive: true, force: true }); return status(); }
function toggleExt(id) {
  const e = installedExts()[id]; if (!e) return status();
  const f = path.join(EXT_DIR(), e.folder, 'manifest.json'); const m = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (m.disabled) delete m.disabled; else m.disabled = true;
  fs.writeFileSync(f, JSON.stringify(m, null, 2)); return status();
}
async function selfUpdate() {
  if (!cache.self || !newer(cache.self.version, app.getVersion())) return false;
  const tmp = path.join(os.tmpdir(), 'vswd-launcher-self'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  await download(cache.self.url, path.join(tmp, 'l.zip'), 'self', 'Updating launcher');
  await expand(path.join(tmp, 'l.zip'), path.join(tmp, 'f'));
  const target = path.dirname(process.execPath), exe = process.execPath;
  const script = path.join(tmp, 'apply.cmd');
  fs.writeFileSync(script, ['@echo off', ':wait', `tasklist /FI "PID eq ${process.pid}" | find "${process.pid}" >nul && (timeout /t 1 /nobreak >nul & goto wait)`, `robocopy "${path.join(tmp, 'f')}" "${target}" /E /R:5 /W:1 /NFL /NDL /NJH /NJS /NP >nul`, `start "" "${exe}"`, `(goto) 2>nul & rmdir /s /q "${tmp}"`, ''].join('\r\n'));
  spawn('cmd.exe', ['/c', script], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  app.quit();
  return true;
}

async function checkItem(id) {
  if (id === 'app' || id === 'self') { cache.checked = 0; await check(true); }
  else {
    const r = await fetch(`https://raw.githubusercontent.com/${REPO}/main/registry.json`, { headers: { 'User-Agent': UA['User-Agent'] }, cache: 'no-store' });
    if (!r.ok) throw new Error('GitHub ' + r.status);
    const items = (await r.json()).items || [];
    const it = items.find(x => x.id === id), i = (cache.registry || []).findIndex(x => x.id === id);
    if (it) { if (i >= 0) cache.registry[i] = it; else (cache.registry = cache.registry || []).push(it); }
  }
  cfg.checks = cfg.checks || {}; cfg.checks[id] = Date.now(); saveCfg();
  return status();
}
async function updateAll() {
  await check(true);
  const ins = installedExts(), done = [];
  for (const r of cache.registry || []) if (ins[r.id] && newer(r.version, ins[r.id].version)) { await installExt(r.id); done.push(r.name || r.id); }
  const v = installedVersion();
  if (v && cache.release && newer(cache.release.version, v) && !(await appRunning())) { await installApp(); done.push('nvSE'); }
  return { ...status(), updated: done };
}
function submit() {
  const exe = path.join(installDir(), APP_EXE);
  if (!fs.existsSync(exe)) throw new Error('Install nvSE first, then submit from it.');
  spawn(exe, ['--submit-extension'], { detached: true, stdio: 'ignore', cwd: installDir(), env: launchToken() }).unref();
  return true;
}

const handlers = {
  status: () => status(), check: () => check(true), installApp, uninstallApp, launch, installExt, removeExt, toggleExt, selfUpdate, checkItem, updateAll, submit,
  repair: () => installApp(),
  pickDir: async () => { const r = await dialog.showOpenDialog(win, { title: 'Install location', properties: ['openDirectory', 'createDirectory'], defaultPath: installDir() }); if (r.canceled) return status(); cfg.installDir = path.join(r.filePaths[0], path.basename(r.filePaths[0]).toLowerCase() === 'nvse' ? '' : 'nvSE'); saveCfg(); return status(); },
  openDir: () => shell.openPath(fs.existsSync(installDir()) ? installDir() : path.dirname(installDir())),
  openExtDir: () => { fs.mkdirSync(EXT_DIR(), { recursive: true }); return shell.openPath(EXT_DIR()); },
  openUrl: u => /^https:\/\//.test(u) && shell.openExternal(u),
  setCloseOnLaunch: v => { cfg.closeOnLaunch = !!v; saveCfg(); return status(); },
  winCtl: a => { if (a === 'min') win.minimize(); else if (a === 'close') win.close(); }
};
for (const [k, fn] of Object.entries(handlers)) ipcMain.handle('l:' + k, async (e, ...a) => { try { return { ok: true, v: await fn(...a) }; } catch (er) { return { ok: false, e: er.message || String(er) }; } });

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    loadCfg();
    win = new BrowserWindow({ width: 1040, height: 680, minWidth: 820, minHeight: 520, frame: false, backgroundColor: '#1f1f1f', title: 'nvSE Launcher', show: !process.env.VSWD_HIDDEN, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false } });
    win.setMenu(null);
    win.loadFile(path.join(__dirname, 'index.html'));
    const tick = async () => { const s = await check(true); send('state', s); };
    setTimeout(tick, 1500);
    setInterval(tick, 30 * 60 * 1000);
  });
  app.on('window-all-closed', () => app.quit());
}
