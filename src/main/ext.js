const { app } = require('electron');
const fs = require('fs');
const path = require('path');

const dir = () => path.join(app.getPath('userData'), 'extensions');

function list() {
  const out = [];
  let ents = [];
  try { ents = fs.readdirSync(dir(), { withFileTypes: true }); } catch (e) { return out; }
  for (const e of ents) {
    if (!e.isDirectory()) continue;
    const d = path.join(dir(), e.name);
    try {
      const m = JSON.parse(fs.readFileSync(path.join(d, 'manifest.json'), 'utf8'));
      if (m.disabled) continue;
      const main = path.join(d, m.main || 'main.js');
      const css = m.style ? path.join(d, m.style) : null;
      out.push({ mainFile: m.main || 'main.js', style: m.style || '', id: m.id || e.name, name: m.name || e.name, type: m.type === 'module' ? 'module' : 'plugin', version: m.version || '0.0.0', description: m.description || '', author: m.author || '', dir: d,
        code: fs.existsSync(main) ? fs.readFileSync(main, 'utf8') : '', css: css && fs.existsSync(css) ? fs.readFileSync(css, 'utf8') : '' });
    } catch (err) { out.push({ id: e.name, name: e.name, error: err.message }); }
  }
  return out;
}

function storeGet(id) { try { return JSON.parse(fs.readFileSync(path.join(dir(), id, 'storage.json'), 'utf8')); } catch (e) { return {}; } }
function storeSet(id, data) { fs.mkdirSync(path.join(dir(), id), { recursive: true }); fs.writeFileSync(path.join(dir(), id, 'storage.json'), JSON.stringify(data || {}, null, 2)); return true; }

module.exports = { dir, list, storeGet, storeSet };
