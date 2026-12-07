// Property library: templates and mixins nvSE learns from addons' own files, kept for every project
import luaparse from 'luaparse';

const KEY = 'nvse.propLib';
export function loadLib() {
  try { const l = JSON.parse(localStorage.getItem(KEY)); if (l && l.templates && l.mixins) return l; } catch { /* empty library */ }
  return { templates: {}, mixins: {} };
}
function saveLib(l) { localStorage.setItem(KEY, JSON.stringify(l)); }

const memberPath = e => e.type === 'Identifier' ? e.name : e.type === 'MemberExpression' && e.base ? (memberPath(e.base) ? memberPath(e.base) + e.indexer + e.identifier.name : null) : null;

// global *Mixin tables and their methods in one Lua file
export function scanMixins(file, text) {
  let ast;
  try { ast = luaparse.parse(text, { ranges: true, luaVersion: '5.1', comments: false, encodingMode: 'none' }); } catch { return []; }
  const tabs = new Map(), locals = new Set();
  for (const st of ast.body) {
    if (st.type === 'LocalStatement') st.variables.forEach(v => locals.add(v.name));
    if (st.type === 'AssignmentStatement' || st.type === 'LocalStatement') st.variables.forEach(v => {
      if (v.type === 'Identifier' && /Mixin$/.test(v.name) && !tabs.has(v.name)) tabs.set(v.name, { name: v.name, local: st.type === 'LocalStatement' || locals.has(v.name), decl: text.slice(st.range[0], st.range[1]), methods: [], file });
    });
    if (st.type === 'FunctionDeclaration' && st.identifier && st.identifier.type === 'MemberExpression' && st.identifier.base.type === 'Identifier') {
      const t = tabs.get(st.identifier.base.name);
      if (t) t.methods.push({ name: st.identifier.identifier.name, params: st.parameters.map(p => p.name || '...'), src: text.slice(st.range[0], st.range[1]) });
    }
  }
  return [...tabs.values()].filter(t => !t.local);
}

// a Set<Name> method is a property; Get<Name>/Is<Name> makes it readable
export function mixinProps(m) {
  const names = new Set(m.methods.map(x => x.name));
  return m.methods.filter(x => /^Set[A-Z]/.test(x.name)).map(x => ({ name: x.name.slice(3), setter: x.name, params: x.params, getter: names.has('Get' + x.name.slice(3)) ? 'Get' + x.name.slice(3) : names.has('Is' + x.name.slice(3)) ? 'Is' + x.name.slice(3) : null }));
}

// virtual templates in one XML document
export function scanTemplates(doc) {
  const out = [], ser = new XMLSerializer();
  const visit = el => {
    for (const c of Array.from(el.children)) {
      if (c.tagName === 'ScopedModifier') { visit(c); continue; }
      if (c.getAttribute('virtual') !== 'true' || !c.getAttribute('name')) continue;
      const kv = Array.from(c.getElementsByTagName('KeyValue')).filter(k => k.parentNode && k.parentNode.parentNode === c).map(k => ({ key: k.getAttribute('key'), value: k.getAttribute('value'), type: k.getAttribute('type') || 'string' }));
      const mix = [c.getAttribute('mixin'), c.getAttribute('secureMixin')].filter(Boolean).join(',').split(',').map(s => s.trim()).filter(Boolean);
      out.push({ name: c.getAttribute('name'), tag: c.tagName, inherits: c.getAttribute('inherits') || null, xml: ser.serializeToString(c).replace(/ xmlns="[^"]*"/g, ''), keyValues: kv, mixins: mix });
    }
  };
  visit(doc.documentElement);
  return out;
}

// learns from a loaded addon: returns how many new templates and mixins were added
export function learn(addon, docs, luaTexts) {
  const lib = loadLib();
  let added = 0;
  for (const [file, text] of luaTexts) {
    if (!/\.lua$/i.test(file)) continue;
    for (const m of scanMixins(file, text)) {
      if (!m.methods.length) continue;
      const prev = lib.mixins[m.name];
      if (!prev) added++;
      lib.mixins[m.name] = { name: m.name, decl: m.decl, methods: m.methods, props: mixinProps(m), from: addon, file };
    }
  }
  for (const doc of docs) for (const t of scanTemplates(doc)) {
    if (!lib.templates[t.name]) added++;
    lib.templates[t.name] = { ...t, from: addon, file: doc._wdFile || '' };
  }
  saveLib(lib);
  return added;
}

// everything a template needs from the library: itself, the learned templates it inherits, and their mixins
export function closure(name) {
  const lib = loadLib(), tpls = [], mixins = [], seen = new Set();
  const walk = n => {
    for (const x of String(n || '').split(',').map(s => s.trim()).filter(Boolean)) {
      const t = lib.templates[x]; if (!t || seen.has(x)) continue;
      seen.add(x); walk(t.inherits); tpls.push(t);
      for (const m of t.mixins) if (lib.mixins[m] && !mixins.includes(lib.mixins[m])) mixins.push(lib.mixins[m]);
    }
  };
  walk(name);
  return { tpls, mixins };
}

// properties a frame gets from the learned templates it inherits (KeyValues and mixin setters)
export function propsFor(tpl) {
  const { tpls, mixins } = closure(tpl);
  return { tpls, mixins, keyValues: tpls.flatMap(t => t.keyValues.map(k => ({ ...k, from: t.name }))), setters: mixins.flatMap(m => m.props.map(p => ({ ...p, from: m.name }))) };
}

export function mixinSource(m) { return [m.decl, ...m.methods.map(x => x.src)].join('\n') + '\n'; }
