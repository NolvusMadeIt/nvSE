const crypto = require('crypto');
const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const fs = require('original-fs');
const os = require('os');
const path = require('path');
const { execFile, spawn } = require('child_process');
const gh = require('./gh');
const report = require('./report');
const EXE_DIR = path.dirname(process.execPath);
const ROOT = app.isPackaged ? (path.basename(EXE_DIR).toLowerCase() === 'nvse launcher' ? path.dirname(EXE_DIR) : EXE_DIR) : null;
let extShot = null;
const DATA = ROOT ? path.join(ROOT, 'Data') : app.getPath('appData');
if (ROOT) {
  const tmp = path.join(ROOT, 'Temp'); try { fs.mkdirSync(tmp, { recursive: true }); } catch (e) { void e; }
  process.env.TEMP = tmp; process.env.TMP = tmp; app.setPath('temp', tmp); app.setPath('crashDumps', path.join(DATA, 'Crashpad'));
  for (const n of ['nvSE', 'nvSE Launcher']) { const o = path.join(app.getPath('appData'), n), d = path.join(DATA, n); try { if (fs.existsSync(o) && !fs.existsSync(d)) { fs.cpSync(o, d, { recursive: true }); fs.rmSync(o, { recursive: true, force: true }); } } catch (e) { void e; } }
}
app.setPath('userData', path.join(DATA, 'nvSE Launcher'));
const REPO = 'NolvusMadeIt/nvSE-Installer'; // launcher only
const APP_REPO = 'NolvusMadeIt/nvSE'; // app releases and its channel manifest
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
  return ROOT ? path.join(ROOT, 'nvSE') : path.join(process.env.LOCALAPPDATA || app.getPath('home'), 'Programs', 'Nolvus Studio Editor', 'nvSE');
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
  const total = +r.headers.get('content-length') || 0; let got = 0; const t0 = Date.now();
  const out = fs.createWriteStream(file);
  const reader = r.body.getReader();
  for (;;) { const { done, value } = await reader.read(); if (done) break; got += value.length; out.write(Buffer.from(value)); if (total) { const sp = got / Math.max(0.2, (Date.now() - t0) / 1000); progress(id, label + ': ' + (got / 1048576).toFixed(1) + ' MB of ' + (total / 1048576).toFixed(1) + ' MB  (' + (sp / 1048576).toFixed(1) + ' MB/sec)', got / total); } }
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
    const selfRels = (await getJson(`https://api.github.com/repos/${REPO}/releases?per_page=30`)).filter(r => !r.draft && !r.prerelease);
    const pub = (await getJson(`https://api.github.com/repos/${APP_REPO}/releases?per_page=30`)).filter(r => !r.draft && !r.prerelease);
    cache.news = pub.slice(0, 12).map(r => ({ title: r.name || r.tag_name, date: r.published_at, body: (r.body || '').slice(0, 600), url: r.html_url }));
    const appRel = pub.find(r => (r.assets || []).some(a => /-win\.zip$/i.test(a.name) && !/launcher/i.test(a.name)));
    const selfRel = selfRels.find(r => (r.assets || []).some(a => /launcher.*\.zip$/i.test(a.name)));
    cache.release = appRel ? { version: String(appRel.tag_name).replace(/^v/i, ''), notes: appRel.body || '', date: appRel.published_at, url: appRel.assets.find(a => /-win\.zip$/i.test(a.name) && !/launcher/i.test(a.name)).browser_download_url, size: appRel.assets.find(a => /-win\.zip$/i.test(a.name) && !/launcher/i.test(a.name)).size, page: appRel.html_url } : null;
    const appAsset = r => (r.assets || []).find(a => /-win\.zip$/i.test(a.name) && !/launcher/i.test(a.name));
    cache.releases = pub.filter(appAsset).map(r => ({ version: String(r.tag_name).replace(/^v/i, ''), name: r.name || r.tag_name, date: r.published_at, url: appAsset(r).browser_download_url, size: appAsset(r).size, page: r.html_url, notes: r.body || '' }));
    if (cache.release) { cache.release.name = appRel.name || appRel.tag_name; }
    cache.self = selfRel ? { version: String(selfRel.tag_name).replace(/^v/i, '').replace(/^launcher-/i, ''), url: selfRel.assets.find(a => /launcher.*\.zip$/i.test(a.name)).browser_download_url } : null;
    const reg = await fetch(`https://raw.githubusercontent.com/${APP_REPO}/main/registry.json`, { headers: { 'User-Agent': UA['User-Agent'] }, cache: 'no-store' });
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
function dirSize(d) {
  let n = 0;
  try { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) n += dirSize(f); else n += fs.statSync(f).size; } } catch (e) { void e; }
  return n;
}
async function modify(sel) {
  const want = new Set(sel || []), ins = installedExts(), done = [];
  if (!fs.existsSync(path.join(installDir(), APP_EXE)) || (cache.release && newer(cache.release.version, installedVersion()))) { await installApp(); done.push('nvSE'); }
  for (const id of Object.keys(ins)) if (!want.has(id)) { removeExt(id); done.push('-' + id); }
  const list = [...want].filter(id => !ins[id] || (((cache.registry || []).find(r => r.id === id) || {}).version && newer(cache.registry.find(r => r.id === id).version, ins[id].version)));
  let i = 0;
  for (const id of list) { i++; progress('modify', 'Installing: package ' + i + ' of ' + list.length, i / list.length); await installExt(id); done.push(id); }
  progress('modify', '', null);
  return { ...status(), done };
}
function status() {
  return { installDir: installDir(), installed: installedVersion(), latest: cache.release, registry: cache.registry || [], exts: installedExts(), self: { version: app.getVersion(), latest: cache.self && newer(cache.self.version, app.getVersion()) ? cache.self.version : null }, busy, checked: cache.checked, checks: cfg.checks || {}, autoLaunch: !!cfg.closeOnLaunch, news: cache.news || [], account: gh.account(), dataDir: DATA, size: dirSize(installDir()), releases: cache.releases || [], pending: pendingInfo(), update: updCfg() };
}

const updCfg = () => ({ mode: 'auto', ...(cfg.update || {}) });
function pendingInfo() { const p = cfg.pending; return p && fs.existsSync(p.file) && (!installedVersion() || newer(p.version, installedVersion())) ? { version: p.version } : null; }
function releaseFor(v) { return v ? (cache.releases || []).find(r => r.version === v) : cache.release; }
async function downloadUpdate() {
  if (busy) throw new Error('Already working on ' + busy + '.');
  await check(true);
  if (!cache.release) throw new Error('No release found.');
  const dir = path.join(DATA, 'Downloads'); fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'nvSE-' + cache.release.version + '-win.zip');
  busy = 'app';
  try {
    if (!(cfg.pending && cfg.pending.file === file && fs.existsSync(file))) await download(cache.release.url, file, 'app', 'Downloading');
    for (const f of fs.readdirSync(dir)) if (f !== path.basename(file) && /^nvSE-.*-win\.zip$/.test(f)) fs.rmSync(path.join(dir, f), { force: true });
    cfg.pending = { version: cache.release.version, file }; saveCfg();
    progress('app', '', null);
  } finally { busy = null; }
  return status();
}
async function installApp(version) {
  if (busy) throw new Error('Already working on ' + busy + '.');
  if (!cache.release) await check(true);
  const rel = releaseFor(typeof version === 'string' ? version : null);
  if (!rel) throw new Error(version ? 'nvSE ' + version + ' was not found.' : 'No release found.');
  if (await appRunning()) throw new Error('Close nvSE first, then try again.');
  busy = 'app';
  try {
    const tmp = path.join(os.tmpdir(), 'vswd-launcher'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
    let zip = path.join(tmp, 'app.zip');
    if (cfg.pending && cfg.pending.version === rel.version && fs.existsSync(cfg.pending.file)) zip = cfg.pending.file;
    else await download(rel.url, zip, 'app', 'Downloading');
    progress('app', 'Extracting', 1);
    await expand(zip, path.join(tmp, 'files'));
    if (!fs.existsSync(path.join(tmp, 'files', APP_EXE))) throw new Error('The package is missing ' + APP_EXE + '.');
    progress('app', 'Installing', 1);
    const prev = installedVersion();
    if (prev && newer(prev, rel.version)) for (const e of fs.readdirSync(installDir())) if (e !== 'nvse-data.json') fs.rmSync(path.join(installDir(), e), { recursive: true, force: true });
    copyDir(path.join(tmp, 'files'), installDir());
    fs.writeFileSync(path.join(installDir(), 'version.json'), JSON.stringify({ version: rel.version }));
    fs.writeFileSync(path.join(installDir(), 'nvse-data.json'), JSON.stringify({ dataDir: DATA }));
    if (cfg.pending && cfg.pending.version === rel.version) { fs.rmSync(cfg.pending.file, { force: true }); delete cfg.pending; saveCfg(); }
    fs.rmSync(tmp, { recursive: true, force: true });
    progress('app', '', null);
    return status();
  } finally { busy = null; }
}
async function rollback() {
  if (!cache.releases) await check(true);
  const cur = installedVersion(); if (!cur) throw new Error('nvSE is not installed.');
  const prev = (cache.releases || []).filter(r => newer(cur, r.version)).sort((a, b) => newer(a.version, b.version) ? -1 : 1)[0];
  if (!prev) throw new Error('There is no earlier version to roll back to.');
  cfg.update = { ...updCfg(), skip: cache.release && cache.release.version }; saveCfg();
  return installApp(prev.version);
}
async function exportConfig() {
  const r = await dialog.showSaveDialog(win, { title: 'Export configuration', defaultPath: path.join(app.getPath('documents'), 'nvSE.nvseconfig'), filters: [{ name: 'nvSE configuration', extensions: ['nvseconfig'] }] });
  if (r.canceled) return false;
  const ins = installedExts();
  fs.writeFileSync(r.filePath, JSON.stringify({ product: 'nvSE', version: installedVersion(), extensions: Object.keys(ins), disabled: Object.keys(ins).filter(k => ins[k].disabled), closeOnLaunch: !!cfg.closeOnLaunch, update: updCfg() }, null, 2));
  return r.filePath;
}
async function importConfig() {
  const r = await dialog.showOpenDialog(win, { title: 'Import configuration', properties: ['openFile'], filters: [{ name: 'nvSE configuration', extensions: ['nvseconfig', 'json'] }] });
  if (r.canceled) return null;
  let c; try { c = JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8')); } catch (e) { throw new Error('That file is not an nvSE configuration.'); }
  if (c.product !== 'nvSE' || !Array.isArray(c.extensions)) throw new Error('That file is not an nvSE configuration.');
  if ('closeOnLaunch' in c) cfg.closeOnLaunch = !!c.closeOnLaunch;
  if (c.update && c.update.mode) cfg.update = { mode: c.update.mode };
  saveCfg();
  return { sel: c.extensions, disabled: c.disabled || [] };
}
function setUpdate(u) { cfg.update = { ...updCfg(), ...u }; saveCfg(); return status(); }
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
  const env = { ...process.env, NVSE_LAUNCH_TOKEN: t, NVSE_DATA_DIR: DATA };
  const gs = gh.session(); if (gs) env.NVSE_GH_SESSION = Buffer.from(JSON.stringify(gs)).toString('base64');
  return env;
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
function hiddenApply(vbs, o) {
  const q = s => String(s).replace(/"/g, '""');
  const L = [
    'Set sh = CreateObject("WScript.Shell")', 'Set wmi = GetObject("winmgmts:\\\\.\\root\\cimv2")', 'Set fso = CreateObject("Scripting.FileSystemObject")',
    `Do While wmi.ExecQuery("Select ProcessId From Win32_Process Where ProcessId=${Number(o.pid)}").Count > 0`, '  WScript.Sleep 500', 'Loop',
    `sh.Run "robocopy ""${q(o.src)}"" ""${q(o.target)}"" /E /R:5 /W:1 /NFL /NDL /NJH /NJS /NP", 0, True`];
  if (o.env) for (const [k, v] of Object.entries(o.env)) L.push(`sh.Environment("Process")("${k}") = "${q(v)}"`);
  if (o.exe) L.push(`sh.Run """${q(o.exe)}""", 1, False`);
  L.push('On Error Resume Next', `fso.DeleteFolder "${q(o.cleanup)}", True`, '');
  fs.writeFileSync(vbs, '\ufeff' + L.join('\r\n'), 'utf16le');
  spawn('wscript.exe', ['//B', '//Nologo', vbs], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
}
async function selfUpdate() {
  if (!cache.self || !newer(cache.self.version, app.getVersion())) return false;
  const tmp = path.join(os.tmpdir(), 'vswd-launcher-self'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  await download(cache.self.url, path.join(tmp, 'l.zip'), 'self', 'Updating launcher');
  await expand(path.join(tmp, 'l.zip'), path.join(tmp, 'f'));
  const target = path.dirname(process.execPath), exe = process.execPath;
  hiddenApply(path.join(tmp, 'apply.vbs'), { pid: process.pid, src: path.join(tmp, 'f'), target, exe, cleanup: tmp });
  app.quit();
  return true;
}

async function checkItem(id) {
  if (id === 'app' || id === 'self') { cache.checked = 0; await check(true); }
  else {
    const r = await fetch(`https://raw.githubusercontent.com/${APP_REPO}/main/registry.json`, { headers: { 'User-Agent': UA['User-Agent'] }, cache: 'no-store' });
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
  const u = updCfg();
  if (v && cache.release && newer(cache.release.version, v) && u.skip !== cache.release.version) {
    if (u.mode === 'auto' && !(await appRunning())) { await installApp(); done.push('nvSE'); }
    else if (u.mode === 'download' && !pendingInfo()) { await downloadUpdate(); }
  }
  return { ...status(), updated: done };
}
function submit() {
  const exe = path.join(installDir(), APP_EXE);
  if (!fs.existsSync(exe)) throw new Error('Install nvSE first, then submit from it.');
  spawn(exe, ['--submit-extension'], { detached: true, stdio: 'ignore', cwd: installDir(), env: launchToken() }).unref();
  return true;
}

const handlers = {
  status: () => status(), check: () => check(true), installApp, uninstallApp, launch, installExt, removeExt, toggleExt, selfUpdate, checkItem, updateAll, submit, modify,
  signIn: () => gh.startSignIn(), signInWait: () => gh.finishSignIn(), signInCancel: () => gh.cancelSignIn(), signOut: () => { gh.signOut(); return status(); },
  repair: () => installApp(installedVersion()), downloadUpdate, rollback, exportConfig, importConfig, setUpdate,
  releaseNotes: () => { const r = cache.release; if (r && r.page) shell.openExternal(r.page); return true; },
  pickDir: async () => { const r = await dialog.showOpenDialog(win, { title: 'Install location', properties: ['openDirectory', 'createDirectory'], defaultPath: installDir() }); if (r.canceled) return status(); cfg.installDir = path.join(r.filePaths[0], path.basename(r.filePaths[0]).toLowerCase() === 'nvse' ? '' : 'nvSE'); saveCfg(); return status(); },
  openDir: () => shell.openPath(fs.existsSync(installDir()) ? installDir() : path.dirname(installDir())),
  openData: () => { fs.mkdirSync(DATA, { recursive: true }); return shell.openPath(DATA); },
  openExtDir: () => { fs.mkdirSync(EXT_DIR(), { recursive: true }); return shell.openPath(EXT_DIR()); },
  openUrl: u => /^https:\/\//.test(u) && shell.openExternal(u),
  rpSearch: (t, k) => report.search(t, k), rpVote: (repo, n) => report.vote(repo, n), rpFiles: () => report.pickFiles(win),
  rpShot: async () => { if (extShot) { const f = extShot; extShot = null; try { const d = 'data:image/png;base64,' + fs.readFileSync(f).toString('base64'); fs.rmSync(f, { force: true }); return d; } catch (e) { void e; } } return (await win.webContents.capturePage()).toDataURL(); },
  rpLogs: () => report.systemLogs(DATA, status()).map(f => ({ name: f.name, size: Buffer.byteLength(f.text) })),
  rpSubmit: r => report.submit(r, DATA, status()),
  setCloseOnLaunch: v => { cfg.closeOnLaunch = !!v; saveCfg(); return status(); },
  winCtl: a => { if (a === 'min') win.minimize(); else if (a === 'close') win.close(); }
};
for (const [k, fn] of Object.entries(handlers)) ipcMain.handle('l:' + k, async (e, ...a) => { try { return { ok: true, v: await fn(...a) }; } catch (er) { return { ok: false, e: er.message || String(er) }; } });

if (!app.requestSingleInstanceLock()) app.quit();
else {
  const argCmd = argv => { const sh = (argv || []).find(x => x.startsWith('--shot=')); extShot = sh ? sh.slice(7) : null; if ((argv || []).includes('--launch-app')) return { launch: '1' }; const a = (argv || []).find(x => /^--(report|tab)=/.test(x)); if (!a) return null; const [k, v] = a.slice(2).split('='); return { [k]: v }; };
  let pendingCmd = argCmd(process.argv);
  app.on('second-instance', (e, argv) => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); const c = argCmd(argv); if (c) send('cmd', c); } });
  app.whenReady().then(() => {
    loadCfg();
    win = new BrowserWindow({ width: 1180, height: 760, minWidth: 940, minHeight: 600, frame: false, backgroundColor: '#0b0906', title: 'nvSE Launcher', show: !process.env.VSWD_HIDDEN, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false } });
    win.setMenu(null);
    win.loadFile(path.join(__dirname, 'index.html'));
    win.webContents.on('did-finish-load', () => { if (pendingCmd) { const c = pendingCmd; pendingCmd = null; setTimeout(() => send('cmd', c), 400); } });
    const tick = async () => { const s = await check(true); send('state', s); };
    setTimeout(tick, 1500);
    setInterval(tick, 30 * 60 * 1000);
  });
  app.on('window-all-closed', () => app.quit());
}
