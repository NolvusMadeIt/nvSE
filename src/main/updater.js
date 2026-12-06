const { app, shell } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, spawn } = require('child_process');

const REPO = 'NolvusMadeIt/nvSE';
const state = { status: 'idle', version: null, dir: null, error: null, applied: false };
let notify = () => {};

function newer(a, b) {
  const pa = String(a).replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const pb = String(b).replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d > 0; }
  return false;
}

function expand(zip, dest) {
  return new Promise((res, rej) => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `Expand-Archive -LiteralPath '${zip.replace(/'/g, "''")}' -DestinationPath '${dest.replace(/'/g, "''")}' -Force`], { windowsHide: true }, e => e ? rej(e) : res()));
}

async function check() {
  if (!app.isPackaged || process.platform !== 'win32' || state.status === 'checking' || state.status === 'downloading' || state.status === 'ready') return state;
  state.status = 'checking'; state.error = null;
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { 'User-Agent': 'nvSE', Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error('GitHub ' + r.status);
    const rel = await r.json();
    const ver = String(rel.tag_name || '').replace(/^v/i, '');
    const asset = (rel.assets || []).find(a => /-win\.zip$/i.test(a.name) && !/launcher/i.test(a.name));
    if (!ver || !asset || !newer(ver, app.getVersion())) { state.status = 'current'; return state; }
    state.status = 'downloading'; state.version = ver; notify(state);
    const base = path.join(os.tmpdir(), 'vswowdev-update');
    fs.rmSync(base, { recursive: true, force: true });
    fs.mkdirSync(base, { recursive: true });
    const zip = path.join(base, 'update.zip');
    const d = await fetch(asset.browser_download_url, { headers: { 'User-Agent': 'nvSE' } });
    if (!d.ok) throw new Error('Download ' + d.status);
    fs.writeFileSync(zip, Buffer.from(await d.arrayBuffer()));
    const dir = path.join(base, 'files');
    await expand(zip, dir);
    if (!fs.existsSync(path.join(dir, path.basename(process.execPath)))) throw new Error('Update package is missing the program file.');
    state.dir = dir; state.status = 'ready'; notify(state);
  } catch (e) { state.status = 'error'; state.error = e.message || String(e); }
  return state;
}

function apply(relaunch) {
  if (state.status !== 'ready' || state.applied) return false;
  state.applied = true;
  const target = path.dirname(process.execPath);
  const exe = process.execPath;
  const script = path.join(os.tmpdir(), 'vswowdev-update', 'apply.cmd');
  const tok = require('crypto').randomBytes(24).toString('hex');
  if (relaunch) { const tf = path.join(path.dirname(require('electron').app.getPath('userData')), 'nvSE', 'launch.token'); fs.mkdirSync(path.dirname(tf), { recursive: true }); fs.writeFileSync(tf, JSON.stringify({ t: tok, at: Date.now(), exp: Date.now() + 900000 })); }
  fs.writeFileSync(script, [
    '@echo off',
    ':wait',
    `tasklist /FI "PID eq ${process.pid}" | find "${process.pid}" >nul && (ping -n 2 127.0.0.1 >nul & goto wait)`,
    `robocopy "${state.dir}" "${target}" /E /R:5 /W:1 /NFL /NDL /NJH /NJS /NP >nul`,
    relaunch ? `set NVSE_LAUNCH_TOKEN=${tok}&& start "" "${exe}"` : '',
    `rmdir /S /Q "${path.dirname(state.dir)}"`,
    ''].join('\r\n'));
  const vbs = script.replace(/\.cmd$/, '.vbs'); fs.writeFileSync(vbs, '\ufeffCreateObject("WScript.Shell").Run "cmd.exe /c ""' + script + '""", 0, False\r\n', 'utf16le'); spawn('wscript.exe', ['//B', '//Nologo', vbs], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  return true;
}

function init(onState) {
  notify = onState || notify;
  app.on('before-quit', () => apply(false));
  setTimeout(check, 5000);
  setInterval(check, 30 * 60 * 1000);
}

module.exports = { init, check, apply, state };
