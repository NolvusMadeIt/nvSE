const fs = require('fs'), path = require('path');
const yaml = require('js-yaml');
const D = yaml.load(fs.readFileSync(path.join(__dirname, 'wl_uiobjects.yaml'), 'utf8'));
const IMPL = path.join(__dirname, 'wl_uiobjects');
const lit = v => v === null || v === undefined ? 'nil' : typeof v === 'string' ? JSON.stringify(v) : typeof v === 'boolean' || typeof v === 'number' ? String(v) : 'nil';
const flat = (t, seen = new Set()) => {
  if (seen.has(t) || !D[t]) return { fields: {}, methods: {} };
  seen.add(t);
  const out = { fields: {}, methods: {} };
  for (const p of Object.keys(D[t].inherits || {})) { const b = flat(p, seen); Object.assign(out.fields, b.fields); Object.assign(out.methods, b.methods); }
  for (const [k, v] of Object.entries(D[t].fields || {})) out.fields[k] = v || {};
  for (const [k, v] of Object.entries(D[t].methods || {})) out.methods[k] = Object.assign({ _owner: t }, v || {});
  return out;
};
const allFields = new Set();
for (const t of Object.keys(D)) for (const k of Object.keys(D[t].fields || {})) allFields.add(k);
const rewrite = src => src.replace(/\bself\.([A-Za-z_]\w*)/g, (m, f) => allFields.has(f) ? '__F(self).' + f : m);
const fnFor = (name, m) => {
  const impl = m.impl || {};
  if (impl.getter) return 'function(self) local f = __F(self) return ' + impl.getter.map(g => 'f.' + g.name).join(', ') + ' end';
  if (impl.setter) { const n = impl.setter.map((_, i) => 'a' + i); return 'function(self, ' + n.join(', ') + ') local f = __F(self) ' + impl.setter.map((s, i) => 'f.' + s.name + ' = ' + n[i]).join(' ') + ' end'; }
  if (impl.settexture) { const fld = impl.settexture.field; return 'function(self, tex, ...) local f = __F(self) local t if type(tex) == "table" then t = tex elseif tex ~= nil then t = f.' + fld + ' or (self.CreateTexture and self:CreateTexture()) if t and t.SetTexture then t:SetTexture(tex) end end f.' + fld + ' = t ' + (impl.settexture.extra ? 'if t then pcall(function() ' + impl.settexture.extra + ' end) end ' : '') + 'end'; }
  if (impl.uiobjectimpl) {
    const p = path.join(IMPL, impl.uiobjectimpl + '.lua');
    if (!fs.existsSync(p)) return null;
    const src = fs.readFileSync(p, 'utf8');
    if (/^\s*local\s+[^=]*=\s*\.\.\./m.test(src)) return null;
    return '(function() ' + rewrite(src) + ' end)()';
  }
  return null;
};
const L = ['local FS = setmetatable({}, { __mode = "k" })', 'local INIT = {}', 'local OT = {}',
  'local function __F(self) local f = FS[self] if not f then local ot = self.GetObjectType and self:GetObjectType() or "Frame" f = setmetatable({}, { __index = INIT[ot] or INIT.Frame }) FS[self] = f end return f end',
  'WD_WFIELDS = __F', 'WD_WIMPL = OT'];
for (const t of Object.keys(D)) {
  const f = flat(t);
  L.push('INIT[' + JSON.stringify(t) + '] = {' + Object.entries(f.fields).filter(([, v]) => v.init !== undefined && typeof v.init !== 'object').map(([k, v]) => '[' + JSON.stringify(k) + ']=' + lit(v.init)).join(',') + '}');
  const ms = [];
  for (const [n, m] of Object.entries(f.methods)) { const fn = fnFor(n, m); if (fn) ms.push('[' + JSON.stringify(n) + ']=' + fn); }
  L.push('OT[' + JSON.stringify(t) + '] = {' + ms.join(',\n') + '}');
}
fs.writeFileSync(path.join(__dirname, '../src/renderer/run/widgetimpl.lua'), L.join('\n') + '\n');
console.log('types', Object.keys(D).length);
