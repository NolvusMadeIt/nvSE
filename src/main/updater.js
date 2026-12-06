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
function apply(relaunch) {
  if (state.status !== 'ready' || state.applied) return false;
  state.applied = true;
  const target = path.dirname(process.execPath);
  const exe = process.execPath;
  const script = path.join(os.tmpdir(), 'vswowdev-update', 'apply.cmd');
  const tok = require('crypto').randomBytes(24).toString('hex');
  if (relaunch) { const tf = path.join(path.dirname(require('electron').app.getPath('userData')), 'nvSE', 'launch.token'); fs.mkdirSync(path.dirname(tf), { recursive: true }); fs.writeFileSync(tf, JSON.stringify({ t: tok, at: Date.now(), exp: Date.now() + 900000 })); }
  hiddenApply(script.replace(/\.cmd$/, '.vbs'), { pid: process.pid, src: state.dir, target, exe: relaunch ? exe : null, env: relaunch ? { NVSE_LAUNCH_TOKEN: tok } : null, cleanup: path.dirname(state.dir) });
  return true;
}

function init(onState) {
  notify = onState || notify;
  app.on('before-quit', () => apply(false));
  setTimeout(check, 5000);
  setInterval(check, 30 * 60 * 1000);
}

module.exports = { init, check, apply, state };
