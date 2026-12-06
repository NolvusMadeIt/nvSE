const { app, safeStorage } = require('electron');
const fs = require('original-fs');
const path = require('path');

const CLIENT_ID = process.env.VSWD_GITHUB_CLIENT_ID || 'Ov23liU6JwKZ2L1V3Pdk';
const SCOPES = 'repo gist read:user user:email read:org project workflow delete_repo';
const file = () => path.join(app.getPath('userData'), 'github.dat');
let cur = null, pending = null;

function load() {
  if (cur) return cur;
  try { const raw = fs.readFileSync(file()); cur = JSON.parse(safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(raw) : raw.toString('utf8')); } catch (e) { cur = null; }
  return cur;
}
function save(s) {
  cur = s;
  if (!s) { fs.rmSync(file(), { force: true }); return; }
  const txt = JSON.stringify(s);
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(txt) : Buffer.from(txt));
}
const session = () => load();
const account = () => { const s = load(); return s && s.login ? { login: s.login, name: s.name, avatar: s.avatar } : null; };
async function api(p) {
  const s = load();
  const r = await fetch('https://api.github.com' + p, { headers: { 'User-Agent': 'nvSE-Launcher', Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + s.token } });
  if (r.status === 401) { save(null); throw new Error('Your GitHub sign-in expired. Sign in again.'); }
  if (!r.ok) throw new Error('GitHub ' + r.status);
  return r.json();
}
async function startSignIn() {
  const r = await fetch('https://github.com/login/device/code', { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: CLIENT_ID, scope: SCOPES }) });
  const d = await r.json();
  if (!d.device_code) throw new Error(d.error_description || 'GitHub sign-in could not start.');
  pending = { ...d, cancelled: false };
  return { code: d.user_code, url: d.verification_uri, expires: d.expires_in };
}
async function finishSignIn() {
  const p = pending; if (!p) throw new Error('Sign-in was not started.');
  let wait = (p.interval || 5) * 1000;
  const until = Date.now() + p.expires_in * 1000;
  while (Date.now() < until && !p.cancelled) {
    await new Promise(r => setTimeout(r, wait));
    if (p.cancelled) break;
    const r = await fetch('https://github.com/login/oauth/access_token', { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: CLIENT_ID, device_code: p.device_code, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' }) });
    const d = await r.json();
    if (d.access_token) {
      save({ token: d.access_token });
      const u = await api('/user');
      let email = u.email;
      if (!email) { const em = await api('/user/emails').catch(() => []); const pr = (em || []).find(e => e.primary) || (em || [])[0]; email = pr ? pr.email : u.id + '+' + u.login + '@users.noreply.github.com'; }
      save({ token: d.access_token, login: u.login, name: u.name || u.login, email, avatar: u.avatar_url });
      pending = null;
      return account();
    }
    if (d.error === 'slow_down') wait += 5000;
    else if (d.error && d.error !== 'authorization_pending') { pending = null; throw new Error(d.error_description || d.error); }
  }
  pending = null;
  throw new Error('Sign-in was cancelled or timed out.');
}
function cancelSignIn() { if (pending) pending.cancelled = true; return true; }
function signOut() { save(null); return true; }
async function req(method, p, body) {
  const s = load(); if (!s || !s.token) throw new Error('Sign in with GitHub first.');
  const r = await fetch('https://api.github.com' + p, { method, headers: { 'User-Agent': 'nvSE-Launcher', Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + s.token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401) { save(null); throw new Error('Your GitHub sign-in expired. Sign in again.'); }
  const t = await r.text(); const j = t ? JSON.parse(t) : {};
  if (!r.ok) throw new Error((j && j.message) || ('GitHub ' + r.status));
  return j;
}
module.exports = { req, session, account, startSignIn, finishSignIn, cancelSignIn, signOut };
