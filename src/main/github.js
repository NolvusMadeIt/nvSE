const { app, safeStorage, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const CLIENT_ID = process.env.VSWD_GITHUB_CLIENT_ID || '__CLIENT_ID__';
const SCOPES = 'repo gist read:user user:email read:org project workflow delete_repo';
const file = () => path.join(app.getPath('userData'), 'github.dat');
let session = null;

function load() {
  if (session) return session;
  try {
    const raw = fs.readFileSync(file());
    const txt = safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(raw) : raw.toString('utf8');
    session = JSON.parse(txt);
  } catch (e) { session = null; }
  return session;
}
function save(s) {
  session = s;
  if (!s) { fs.rmSync(file(), { force: true }); return; }
  const txt = JSON.stringify(s);
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(txt) : Buffer.from(txt));
}

const token = () => (load() || {}).token || null;
const account = () => { const s = load(); return s ? { login: s.login, name: s.name, email: s.email, avatar: s.avatar } : null; };

async function api(method, p, body) {
  const t = token();
  const r = await fetch(p.startsWith('http') ? p : 'https://api.github.com' + p, {
    method, headers: { 'User-Agent': 'VS-WoW-Developer', Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(t ? { Authorization: 'Bearer ' + t } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  if (r.status === 401) { save(null); throw new Error('Your GitHub sign-in expired. Sign in again.'); }
  const txt = await r.text();
  const data = txt ? JSON.parse(txt) : null;
  if (!r.ok) throw new Error((data && data.message) || ('GitHub ' + r.status));
  return data;
}

async function raw(p, accept) {
  const t = token();
  const r = await fetch(p.startsWith('http') ? p : 'https://api.github.com' + p, { headers: { 'User-Agent': 'VS-WoW-Developer', Accept: accept || 'application/vnd.github.raw', 'X-GitHub-Api-Version': '2022-11-28', ...(t ? { Authorization: 'Bearer ' + t } : {}) } });
  if (r.status === 401) { save(null); throw new Error('Your GitHub sign-in expired. Sign in again.'); }
  const txt = await r.text();
  if (!r.ok) { let m; try { m = JSON.parse(txt).message; } catch (e) { m = null; } throw new Error(m || ('GitHub ' + r.status)); }
  return txt;
}
async function count(p) {
  const t = token();
  const r = await fetch('https://api.github.com' + p + (p.includes('?') ? '&' : '?') + 'per_page=1', { headers: { 'User-Agent': 'VS-WoW-Developer', Accept: 'application/vnd.github+json', ...(t ? { Authorization: 'Bearer ' + t } : {}) } });
  if (!r.ok) return 0;
  const link = r.headers.get('link') || '';
  const m = /[?&]page=(\d+)[^>]*>;\s*rel="last"/.exec(link);
  if (m) return +m[1];
  const d = await r.json().catch(() => []);
  return Array.isArray(d) ? d.length : 0;
}
async function graphql(query, variables) {
  const d = await api('POST', '/graphql', { query, variables: variables || {} });
  if (d && d.errors && d.errors.length && !d.data) throw new Error(d.errors[0].message);
  return d.data;
}

let pending = null;
async function startSignIn() {
  const r = await fetch('https://github.com/login/device/code', { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: CLIENT_ID, scope: SCOPES }) });
  const d = await r.json();
  if (!d.device_code) throw new Error(d.error_description || 'GitHub sign-in could not start.');
  pending = { ...d, cancelled: false };
  shell.openExternal(d.verification_uri);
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
      const u = await api('GET', '/user');
      let email = u.email;
      if (!email) { const em = await api('GET', '/user/emails').catch(() => []); const pr = (em || []).find(e => e.primary) || (em || [])[0]; email = pr ? pr.email : u.id + '+' + u.login + '@users.noreply.github.com'; }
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

const repos = () => api('GET', '/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator,organization_member');
const createRepo = (name, priv, description) => api('POST', '/user/repos', { name, private: !!priv, description: description || '', auto_init: false });
const author = () => { const a = account(); return a ? { name: a.name || a.login, email: a.email } : { name: 'VS: WoW Developer', email: 'noreply@users.noreply.github.com' }; };

module.exports = { raw, count, graphql, token, account, api, startSignIn, finishSignIn, cancelSignIn, signOut, repos, createRepo, author };
