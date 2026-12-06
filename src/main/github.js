const { app, safeStorage, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const CLIENT_ID = process.env.VSWD_GITHUB_CLIENT_ID || 'Ov23liU6JwKZ2L1V3Pdk';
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
    method, headers: { 'User-Agent': 'nvSE', Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(t ? { Authorization: 'Bearer ' + t } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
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
  const r = await fetch(p.startsWith('http') ? p : 'https://api.github.com' + p, { headers: { 'User-Agent': 'nvSE', Accept: accept || 'application/vnd.github.raw', 'X-GitHub-Api-Version': '2022-11-28', ...(t ? { Authorization: 'Bearer ' + t } : {}) } });
  if (r.status === 401) { save(null); throw new Error('Your GitHub sign-in expired. Sign in again.'); }
  const txt = await r.text();
  if (!r.ok) { let m; try { m = JSON.parse(txt).message; } catch (e) { m = null; } throw new Error(m || ('GitHub ' + r.status)); }
  return txt;
}
async function count(p) {
  const t = token();
  const r = await fetch('https://api.github.com' + p + (p.includes('?') ? '&' : '?') + 'per_page=1', { headers: { 'User-Agent': 'nvSE', Accept: 'application/vnd.github+json', ...(t ? { Authorization: 'Bearer ' + t } : {}) } });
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
function importSession(s) { if (s && s.token && !load()) save(s); }

const repos = () => api('GET', '/user/repos?per_page=100&sort=updated&affiliation=owner,collaborator,organization_member');
const createRepo = (name, priv, description) => api('POST', '/user/repos', { name, private: !!priv, description: description || '', auto_init: false });
const author = () => { const a = account(); return a ? { name: a.name || a.login, email: a.email } : { name: 'nvSE', email: 'noreply@users.noreply.github.com' }; };


const MARKET = 'NolvusMadeIt/nvSE-Installer';
const SUB_OK = new Set(['.js', '.mjs', '.css', '.json', '.png', '.svg', '.jpg', '.webp', '.md', '.lua', '.xml', '.toc', '.txt']);
const SUB_BAN = [[/\brequire\s*\(/, 'require() is not available to extensions'], [/child_process|node:|\bprocess\s*\.\s*(env|exit|kill|binding)/, 'Node APIs are not available to extensions'], [/\beval\s*\(/, 'eval() is not allowed'], [/new\s+Function\s*\(/, 'new Function() is not allowed'], [/import\s*\(\s*['"`]https?:/, 'loading code from the internet is not allowed'], [/^\s*import\s[^;]*from\s*['"`]https?:/m, 'loading code from the internet is not allowed'], [/document\s*\.\s*cookie/, 'reading cookies is not allowed']];
function subFiles(dir, base = dir) {
  const fsx = require('fs'), px = require('path'); const out = [];
  for (const e of fsx.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'storage.json' || e.name === '.git' || e.name === 'node_modules') continue;
    const p = px.join(dir, e.name);
    if (e.isDirectory()) out.push(...subFiles(p, base)); else out.push({ abs: p, rel: px.relative(base, p).replace(/\\/g, '/'), size: fsx.statSync(p).size });
  }
  return out;
}
function checkSubmission(dir) {
  const fsx = require('fs'), px = require('path'); const errs = [];
  let m = null; try { m = JSON.parse(fsx.readFileSync(px.join(dir, 'manifest.json'), 'utf8')); } catch (e) { return { errs: ['manifest.json is missing or not valid JSON.'], m: null, files: [] }; }
  if (!/^[a-z0-9][a-z0-9-]{1,40}$/.test(m.id || '')) errs.push('"id" must be lowercase letters, numbers and dashes.');
  for (const k of ['name', 'version', 'author', 'description']) if (!m[k]) errs.push(`manifest needs "${k}".`);
  if (!['module', 'plugin'].includes(m.type)) errs.push('"type" must be "module" or "plugin".');
  if (m.version && !/^\d+\.\d+\.\d+$/.test(m.version)) errs.push('"version" must look like 1.2.3.');
  if (m.description && m.description.length > 200) errs.push('"description" must be 200 characters or fewer.');
  const files = subFiles(dir); let total = 0;
  for (const k of ['main', 'style', 'icon']) if (m[k] && !files.some(f => f.rel === m[k])) errs.push(`"${k}" points to ${m[k]}, which isn't in the folder.`);
  if (!m.main) errs.push('manifest needs "main".');
  for (const f of files) {
    total += f.size;
    if (!SUB_OK.has(px.extname(f.rel).toLowerCase())) errs.push(`${f.rel}: this file type isn't allowed.`);
    if (f.size > 2 * 1024 * 1024) errs.push(`${f.rel} is over 2 MB.`);
    if (/\.m?js$/i.test(f.rel)) { const t = fsx.readFileSync(f.abs, 'utf8'); for (const [re, msg] of SUB_BAN) if (re.test(t)) errs.push(`${f.rel}: ${msg}.`); }
  }
  if (total > 5 * 1024 * 1024) errs.push('The whole folder is over 5 MB.');
  return { errs, m, files };
}
async function submitExtension(dir) {
  if (!token()) throw new Error('Sign in to GitHub first.');
  const { errs, m, files } = checkSubmission(dir);
  if (errs.length) { const e = new Error('Fix these first:\n' + errs.join('\n')); e.list = errs; throw e; }
  const me = account().login, [owner, repo] = MARKET.split('/');
  const base = await api('GET', `/repos/${MARKET}`);
  let target = MARKET;
  if (me.toLowerCase() !== owner.toLowerCase()) {
    await api('POST', `/repos/${MARKET}/forks`, { default_branch_only: true });
    target = `${me}/${repo}`;
    for (let i = 0; i < 30; i++) { try { await api('GET', `/repos/${target}/git/ref/heads/${base.default_branch}`); break; } catch (e) { if (i === 29) throw new Error('GitHub is still making your copy of the marketplace. Try again in a minute.'); await new Promise(r => setTimeout(r, 2000)); } }
  }
  const head = await api('GET', `/repos/${MARKET}/git/ref/heads/${base.default_branch}`);
  const fsx = require('fs');
  const tree = [];
  for (const f of files) { const b = await api('POST', `/repos/${target}/git/blobs`, { content: fsx.readFileSync(f.abs).toString('base64'), encoding: 'base64' }); tree.push({ path: `extensions/${m.id}/${f.rel}`, mode: '100644', type: 'blob', sha: b.sha }); }
  let existing = [];
  try { existing = (await api('GET', `/repos/${MARKET}/git/trees/${head.object.sha}?recursive=1`)).tree.filter(t => t.type === 'blob' && t.path.startsWith(`extensions/${m.id}/`)); } catch (e) { void e; }
  for (const t of existing) if (!tree.some(x => x.path === t.path)) tree.push({ path: t.path, mode: '100644', type: 'blob', sha: null });
  const baseCommit = await api('GET', `/repos/${MARKET}/git/commits/${head.object.sha}`);
  const nt = await api('POST', `/repos/${target}/git/trees`, { base_tree: baseCommit.tree.sha, tree });
  const isUpdate = existing.length > 0;
  const msg = `${isUpdate ? 'Update' : 'Add'} ${m.name} ${m.version}`;
  const c = await api('POST', `/repos/${target}/git/commits`, { message: msg, tree: nt.sha, parents: [head.object.sha] });
  const branch = `submit/${m.id}-${m.version}-${Date.now().toString(36)}`;
  await api('POST', `/repos/${target}/git/refs`, { ref: 'refs/heads/' + branch, sha: c.sha });
  const pr = await api('POST', `/repos/${MARKET}/pulls`, { title: msg, head: target === MARKET ? branch : `${me}:${branch}`, base: base.default_branch, body: `## Module or plugin\n\n- Name: ${m.name}\n- Type: ${m.type}\n- Version: ${m.version}\n- What it does: ${m.description}\n\nSubmitted from nvSE.`, maintainer_can_modify: true });
  return { url: pr.html_url, number: pr.number, name: m.name, version: m.version };
}

module.exports = { importSession, checkSubmission, submitExtension,  raw, count, graphql, token, account, api, startSignIn, finishSignIn, cancelSignIn, signOut, repos, createRepo, author };
