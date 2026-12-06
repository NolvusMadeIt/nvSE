// Report a problem / Provide a suggestion: search similar tickets and file GitHub issues.
const { app, dialog } = require('electron');
const fs = require('original-fs');
const os = require('os');
const path = require('path');
const gh = require('./gh');
const REPOS = { app: 'NolvusMadeIt/nvSE', launcher: 'NolvusMadeIt/nvSE-Installer' };
const STOP = new Set('a an and are as at be but by can cant could did do does dont for from had has have how i if in into is it its just like me my no not of on or our so that the their them then there they this to too up was we were what when where which while who why will with would you your after before again also any because been being both each few get got more most much need only other over same should some such than very'.split(' '));

function keywords(text) {
  const w = String(text || '').toLowerCase().replace(/[`*_>#\[\]()!]/g, ' ').match(/[a-z0-9][a-z0-9.+-]{2,}/g) || [];
  const seen = new Map(); for (const x of w) if (!STOP.has(x)) seen.set(x, (seen.get(x) || 0) + 1);
  return [...seen.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(e => e[0]);
}
async function search(text, kind) {
  const kw = keywords(text);
  const q = encodeURIComponent((kw.length ? kw.join(' OR ') + ' ' : '') + `repo:${REPOS.app} repo:${REPOS.launcher} is:issue`);
  const s = gh.session(); const h = { 'User-Agent': 'nvSE-Launcher', Accept: 'application/vnd.github+json' }; if (s && s.token) h.Authorization = 'Bearer ' + s.token;
  const r = await fetch(`https://api.github.com/search/issues?q=${q}&per_page=10&sort=reactions`, { headers: h });
  if (!r.ok) throw new Error(r.status === 403 ? 'GitHub search is busy. Try again in a minute.' : 'GitHub ' + r.status);
  const j = await r.json();
  return (j.items || []).map(i => ({ repo: i.repository_url.split('/repos/')[1], number: i.number, title: i.title, url: i.html_url, state: i.state, reason: i.state_reason, labels: (i.labels || []).map(l => l.name), comments: i.comments, votes: (i.reactions || {})['+1'] || 0, created: i.created_at, body: (i.body || '').replace(/<!--[\s\S]*?-->/g, '').replace(/[#*`>]/g, '').slice(0, 260), suggestion: (i.labels || []).some(l => /enhancement|suggestion/i.test(l.name)) })).sort((a, b) => (b.suggestion === (kind === 'suggestion')) - (a.suggestion === (kind === 'suggestion')));
}
async function vote(repo, number) { await gh.req('POST', `/repos/${repo}/issues/${number}/reactions`, { content: '+1' }); return true; }

function systemInfo(state) {
  return [`nvSE: ${state.installed || 'not installed'}`, `nvSE Launcher: ${app.getVersion()}`, `Windows: ${os.release()} (${os.arch()})`, `Memory: ${Math.round(os.totalmem() / 1073741824)} GB`, `Locale: ${app.getLocale()}`].join('\n');
}
function systemLogs(DATA, state) {
  const out = [{ name: 'system-info.txt', text: systemInfo(state) }];
  const ins = state.exts || {}; out.push({ name: 'extensions.txt', text: Object.keys(ins).map(k => `${k} ${ins[k].version}${ins[k].disabled ? ' (disabled)' : ''}`).join('\n') || 'None' });
  const cands = [path.join(DATA, 'nvSE', 'logs'), path.join(DATA, 'nvSE Launcher', 'logs')];
  for (const d of cands) { try { for (const f of fs.readdirSync(d).filter(n => /\.(log|txt)$/i.test(n)).slice(-3)) { const t = fs.readFileSync(path.join(d, f), 'utf8'); out.push({ name: path.basename(path.dirname(d)).replace(/\s/g, '-') + '-' + f, text: t.slice(-200000) }); } } catch (e) { void e; } }
  return out;
}
async function pickFiles(win) {
  const r = await dialog.showOpenDialog(win, { title: 'Attach files', properties: ['openFile', 'multiSelections'] });
  if (r.canceled) return [];
  return r.filePaths.map(f => ({ path: f, name: path.basename(f), size: fs.statSync(f).size })).filter(f => f.size <= 25 * 1048576);
}

// Attachments go to a secret gist in the reporter's own GitHub account and are linked from the issue.
async function uploadAttachments(files, title) {
  if (!files.length) return null;
  const s = gh.session();
  const text = files.filter(f => f.text != null);
  const bin = files.filter(f => f.text == null);
  const g = await gh.req('POST', '/gists', { description: 'nvSE report: ' + title, public: false, files: text.length ? Object.fromEntries(text.map(f => [f.name, { content: f.text || ' ' }])) : { 'README.md': { content: 'Attachments for the nvSE report "' + title + '".' } } });
  if (bin.length) {
    const git = require('isomorphic-git'), http = require('isomorphic-git/http/node');
    const dir = path.join(os.tmpdir(), 'nvse-report-' + g.id); fs.rmSync(dir, { recursive: true, force: true });
    const auth = () => ({ username: s.login, password: s.token });
    await git.clone({ fs, http, dir, url: `https://gist.github.com/${g.id}.git`, singleBranch: true, depth: 1, onAuth: auth });
    for (const f of bin) { fs.writeFileSync(path.join(dir, f.name), f.data || fs.readFileSync(f.path)); await git.add({ fs, dir, filepath: f.name }); }
    await git.commit({ fs, dir, message: 'Attachments', author: { name: s.name || s.login, email: s.email || s.login + '@users.noreply.github.com' } });
    await git.push({ fs, http, dir, onAuth: auth });
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const raw = n => `https://gist.githubusercontent.com/${s.login}/${g.id}/raw/${encodeURIComponent(n)}`;
  return { url: g.html_url, raw };
}
async function submit(r, DATA, state) {
  const s = gh.session(); if (!s || !s.token) throw new Error('Sign in with GitHub to submit.');
  const repo = r.repo === 'launcher' ? REPOS.launcher : REPOS.app;
  const files = [];
  if (r.screenshot) files.push({ name: 'screenshot.png', data: Buffer.from(r.screenshot.split(',')[1], 'base64') });
  for (const im of r.images || []) files.push({ name: im.name, data: Buffer.from(im.data.split(',')[1], 'base64') });
  if (r.logs) files.push(...systemLogs(DATA, state));
  for (const f of r.files || []) files.push({ name: f.name, path: f.path });
  const up = await uploadAttachments(files, r.title);
  let desc = r.description || '';
  for (const im of r.images || []) desc = desc.split(`(attachment:${im.name})`).join(`(${up.raw(im.name)})`);
  const prob = r.kind === 'problem';
  const body = [
    `### Category`, r.category, '',
    `### ${prob ? 'Describe the problem' : 'Describe your suggestion'}`, desc, '',
    prob ? `### Impact\n${r.impact}\n` : '',
    prob ? `### Started after upgrading to a new version\n${r.upgraded ? 'Yes' : 'No'}\n` : '',
    r.screenshot ? `### Screenshot\n![Screenshot](${up.raw('screenshot.png')})\n` : '',
    up ? `### Attachments\n${files.filter(f => f.name !== 'screenshot.png' && !(r.images || []).some(i => i.name === f.name)).map(f => `- [${f.name}](${up.raw(f.name)})`).join('\n') || '- None'}\n\nAll files: ${up.url}\n` : '',
    `### Environment`, '```', systemInfo(state), '```', '',
    `<sub>Submitted from the nvSE Launcher</sub>`
  ].filter(x => x !== '').join('\n');
  const issue = await gh.req('POST', `/repos/${repo}/issues`, { title: r.title, body, labels: [prob ? 'bug' : 'enhancement'] });
  return { url: issue.html_url, number: issue.number, repo };
}
module.exports = { search, vote, submit, pickFiles, systemLogs };
