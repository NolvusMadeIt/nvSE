const fs = require('fs');
const path = require('path');

const CODE = /\.(toc|lua|xml)$/i;
const MEDIA = /\.(tga|blp|png|jpg|ttf|otf|ogg|mp3)$/i;

function tree(dir, all) {
  const walk = d => {
    const out = [];
    let ents = [];
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return out; }
    ents.sort((a, b) => (b.isDirectory() - a.isDirectory()) || a.name.localeCompare(b.name));
    for (const e of ents) {
      if (e.name === '.git' || (!all && e.name.startsWith('.'))) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) out.push({ name: e.name, path: p, dir: true, children: walk(p) });
      else if (CODE.test(e.name)) out.push({ name: e.name, path: p, kind: 'code' });
      else if (MEDIA.test(e.name)) out.push({ name: e.name, path: p, kind: 'media' });
      else if (all) out.push({ name: e.name, path: p, kind: 'other' });
    }
    return out;
  };
  return { name: path.basename(dir), path: dir, dir: true, children: walk(dir) };
}

function move(f, dir) {
  const to = path.join(dir, path.basename(f));
  if (fs.existsSync(to)) throw new Error(path.basename(f) + ' already exists there.');
  fs.renameSync(f, to);
  return to;
}

function read(f) { return fs.readFileSync(f, 'utf8'); }

function write(f, text) {
  if (!CODE.test(f)) throw new Error('Only .toc, .lua and .xml files can be saved.');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
  return true;
}

function safeName(n) {
  const s = String(n || '').trim();
  if (!s || /[<>:"/\\|?*]/.test(s)) throw new Error('That name has characters Windows does not allow.');
  return s;
}

function create(parent, o) {
  const name = safeName(o.name);
  const dir = path.join(parent, name);
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw new Error('A folder named ' + name + ' already exists there and is not empty.');
  fs.mkdirSync(dir, { recursive: true });
  const files = o.files || {};
  for (const [rel, text] of Object.entries(files)) {
    const f = path.join(dir, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, text);
  }
  return dir;
}

function newFile(dir, name, text) {
  name = safeName(name);
  if (!CODE.test(name)) throw new Error('Files must end in .toc, .lua or .xml.');
  const f = path.join(dir, name);
  if (fs.existsSync(f)) throw new Error(name + ' already exists.');
  fs.writeFileSync(f, text || '');
  return f;
}

function newFolder(dir, name) {
  const f = path.join(dir, safeName(name));
  fs.mkdirSync(f, { recursive: true });
  return f;
}

function rename(f, n) {
  const to = path.join(path.dirname(f), safeName(n));
  if (fs.existsSync(to)) throw new Error(n + ' already exists.');
  fs.renameSync(f, to);
  return to;
}

function remove(f) { fs.rmSync(f, { recursive: true, force: true }); return true; }

function install(dir, addonsDir) {
  if (!addonsDir || !fs.existsSync(addonsDir)) throw new Error('The AddOns folder was not found.');
  const dest = path.join(addonsDir, path.basename(dir));
  let n = 0;
  const copy = (s, d) => {
    fs.mkdirSync(d, { recursive: true });
    for (const e of fs.readdirSync(s, { withFileTypes: true })) {
      if (e.name.startsWith('.')) continue;
      const sp = path.join(s, e.name), dp = path.join(d, e.name);
      if (e.isDirectory()) copy(sp, dp);
      else if (CODE.test(e.name) || MEDIA.test(e.name)) { fs.copyFileSync(sp, dp); n++; }
    }
  };
  copy(dir, dest);
  return { dest, files: n };
}

module.exports = { move, tree, read, write, create, newFile, newFolder, rename, remove, install };
