const fs = require('fs');
const path = require('path');
const git = require('isomorphic-git');
const http = require('isomorphic-git/http/node');

let auth = () => null;
let author = () => ({ name: 'VS: WoW Developer', email: 'noreply@users.noreply.github.com' });
const setAuth = (fnTok, fnAuthor) => { auth = fnTok; author = fnAuthor; };
const onAuth = () => { const t = auth(); return t ? { username: 'x-access-token', password: t } : { cancel: true }; };

async function root(dir) { try { return await git.findRoot({ fs, filepath: dir }); } catch (e) { return null; } }

function flags(h, w, s) {
  let staged = null, unstaged = null;
  if (h === 0 && (s === 2 || s === 3)) staged = 'A';
  else if (h === 1 && s === 0) staged = 'D';
  else if (h === 1 && (s === 2 || s === 3)) staged = 'M';
  if (h === 0 && s === 0 && w === 2) unstaged = 'A';
  else if (w === 0 && s !== 0) unstaged = 'D';
  else if (w === 2 && s === 1) unstaged = 'M';
  else if (s === 3) unstaged = 'M';
  return { staged, unstaged };
}

async function remoteBranch(dir, branch) {
  try { return await git.resolveRef({ fs, dir, ref: 'refs/remotes/origin/' + branch }); } catch (e) { return null; }
}

async function counts(dir, branch) {
  const r = await remoteBranch(dir, branch);
  let local = null; try { local = await git.resolveRef({ fs, dir, ref: branch }); } catch (e) { void e; }
  if (!r || !local) return { ahead: local ? (await git.log({ fs, dir, ref: branch, depth: 200 }).catch(() => [])).length : 0, behind: 0, remote: !!r };
  if (r === local) return { ahead: 0, behind: 0, remote: true };
  const walk = async (from, stop) => { let n = 0; const l = await git.log({ fs, dir, ref: from, depth: 500 }).catch(() => []); for (const c of l) { if (c.oid === stop) return n; n++; } return n; };
  const base = await git.findMergeBase({ fs, dir, oids: [local, r] }).then(b => b[0]).catch(() => null);
  return { ahead: await walk(local, base), behind: await walk(r, base), remote: true };
}

async function status(dir) {
  const rt = await root(dir);
  if (!rt) return { repo: false };
  const branch = await git.currentBranch({ fs, dir: rt, fullname: false }).catch(() => null);
  const branches = await git.listBranches({ fs, dir: rt }).catch(() => []);
  const remoteBranches = await git.listBranches({ fs, dir: rt, remote: 'origin' }).catch(() => []);
  const remotes = await git.listRemotes({ fs, dir: rt }).catch(() => []);
  const m = await git.statusMatrix({ fs, dir: rt }).catch(() => []);
  const files = [];
  for (const [f, hh, w, s] of m) { const fl = flags(hh, w, s); if (fl.staged || fl.unstaged) files.push({ path: f, abs: path.join(rt, f), ...fl }); }
  const c = branch ? await counts(rt, branch) : { ahead: 0, behind: 0, remote: false };
  return { repo: true, root: rt, branch, branches, remoteBranches, remotes, files, ...c };
}

async function init(dir) { await git.init({ fs, dir, defaultBranch: 'main' }); return status(dir); }

async function stage(dir, files) {
  const rt = await root(dir);
  for (const f of files) {
    const exists = fs.existsSync(path.join(rt, f));
    if (exists) await git.add({ fs, dir: rt, filepath: f }); else await git.remove({ fs, dir: rt, filepath: f });
  }
  return true;
}
async function stageAll(dir) { const st = await status(dir); return stage(dir, st.files.filter(f => f.unstaged).map(f => f.path)); }
async function unstage(dir, files) { const rt = await root(dir); for (const f of files) await git.resetIndex({ fs, dir: rt, filepath: f }); return true; }
async function unstageAll(dir) { const st = await status(dir); return unstage(dir, st.files.filter(f => f.staged).map(f => f.path)); }

async function discard(dir, files) {
  const rt = await root(dir);
  for (const f of files) {
    let inHead = true;
    try { await git.readBlob({ fs, dir: rt, oid: await git.resolveRef({ fs, dir: rt, ref: 'HEAD' }), filepath: f }); } catch (e) { inHead = false; }
    if (inHead) await git.checkout({ fs, dir: rt, force: true, filepaths: [f] });
    else { fs.rmSync(path.join(rt, f), { force: true }); await git.remove({ fs, dir: rt, filepath: f }).catch(() => {}); }
  }
  return true;
}

async function commit(dir, message, all) {
  const rt = await root(dir);
  if (all) await stageAll(rt);
  const st = await status(rt);
  if (!st.files.some(f => f.staged)) throw new Error('There are no staged changes to commit.');
  const a = author();
  return git.commit({ fs, dir: rt, message, author: { name: a.name, email: a.email } });
}

async function fetch(dir) {
  const rt = await root(dir);
  const branch = await git.currentBranch({ fs, dir: rt });
  await git.fetch({ fs, http, dir: rt, remote: 'origin', ref: branch, singleBranch: false, tags: false, onAuth });
  return status(rt);
}
async function pull(dir) {
  const rt = await root(dir);
  const a = author();
  await git.pull({ fs, http, dir: rt, remote: 'origin', ref: await git.currentBranch({ fs, dir: rt }), singleBranch: true, onAuth, author: { name: a.name, email: a.email } });
  return status(rt);
}
async function push(dir) {
  const rt = await root(dir);
  const branch = await git.currentBranch({ fs, dir: rt });
  const r = await git.push({ fs, http, dir: rt, remote: 'origin', ref: branch, remoteRef: branch, onAuth });
  if (r && r.ok === false) throw new Error(r.error || 'Push failed.');
  await git.setConfig({ fs, dir: rt, path: `branch.${branch}.remote`, value: 'origin' });
  await git.setConfig({ fs, dir: rt, path: `branch.${branch}.merge`, value: 'refs/heads/' + branch });
  return status(rt);
}
async function sync(dir) { const st = await status(dir); if (st.remote) await pull(dir); return push(dir); }

async function checkout(dir, ref, create) {
  const rt = await root(dir);
  if (create) await git.branch({ fs, dir: rt, ref });
  const local = await git.listBranches({ fs, dir: rt });
  if (!local.includes(ref)) {
    const r = await remoteBranch(rt, ref);
    if (r) { await git.branch({ fs, dir: rt, ref, object: r }); }
  }
  await git.checkout({ fs, dir: rt, ref });
  return status(rt);
}
async function deleteBranch(dir, ref) { const rt = await root(dir); await git.deleteBranch({ fs, dir: rt, ref }); return status(rt); }

async function log(dir, ref, depth, filepath) {
  const rt = await root(dir);
  const l = await git.log(Object.assign({ fs, dir: rt, ref: ref || 'HEAD', depth: depth || 100 }, filepath ? { filepath, force: true } : {})).catch(() => []);
  return l.map(c => ({ oid: c.oid, message: c.commit.message, author: c.commit.author.name, email: c.commit.author.email, time: c.commit.author.timestamp * 1000, parents: c.commit.parent }));
}
async function incoming(dir) {
  const rt = await root(dir);
  const branch = await git.currentBranch({ fs, dir: rt });
  const r = await remoteBranch(rt, branch); if (!r) return [];
  const local = await git.resolveRef({ fs, dir: rt, ref: branch }).catch(() => null);
  const base = local ? await git.findMergeBase({ fs, dir: rt, oids: [local, r] }).then(b => b[0]).catch(() => null) : null;
  const all = await log(rt, 'refs/remotes/origin/' + branch, 200);
  const i = all.findIndex(c => c.oid === base);
  return i < 0 ? all : all.slice(0, i);
}
async function outgoing(dir) {
  const rt = await root(dir);
  const branch = await git.currentBranch({ fs, dir: rt });
  const r = await remoteBranch(rt, branch);
  const all = await log(rt, branch, 200);
  if (!r) return all;
  const base = await git.findMergeBase({ fs, dir: rt, oids: [all[0] && all[0].oid, r].filter(Boolean) }).then(b => b[0]).catch(() => null);
  const i = all.findIndex(c => c.oid === base);
  return i < 0 ? all : all.slice(0, i);
}

async function headText(dir, abs) {
  const rt = await root(dir);
  const rel = path.relative(rt, abs).split(path.sep).join('/');
  try {
    const oid = await git.resolveRef({ fs, dir: rt, ref: 'HEAD' });
    const { blob } = await git.readBlob({ fs, dir: rt, oid, filepath: rel });
    return Buffer.from(blob).toString('utf8');
  } catch (e) { return ''; }
}

async function addRemote(dir, url) {
  const rt = await root(dir);
  await git.addRemote({ fs, dir: rt, remote: 'origin', url, force: true });
  return true;
}

async function clone(url, dest) {
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw new Error('That folder already exists and is not empty.');
  fs.mkdirSync(dest, { recursive: true });
  await git.clone({ fs, http, dir: dest, url, singleBranch: false, onAuth });
  return dest;
}

function ignore(dir) {
  const f = path.join(dir, '.gitignore');
  if (!fs.existsSync(f)) fs.writeFileSync(f, 'Thumbs.db\r\n.DS_Store\r\n');
}

module.exports = { setAuth, root, status, init, stage, stageAll, unstage, unstageAll, discard, commit, fetch, pull, push, sync, checkout, deleteBranch, log, incoming, outgoing, headText, addRemote, clone, ignore };
