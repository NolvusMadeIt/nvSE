import { parseLuaTables } from './luatable.js';

export function buildApi(files) {
  const api = { functions: {}, events: {}, widgets: {}, enums: {}, structs: {}, namespaces: {}, constants: {} };
  for (const { path, text } of files) {
    let t;
    try { t = parseLuaTables(text); } catch (e) { continue; }
    for (const doc of Object.values(t)) {
      if (!doc || typeof doc !== 'object') continue;
      const ns = doc.Namespace || null;
      const isWidget = doc.Type === 'ScriptObject';
      for (const f of doc.Functions || []) {
        const entry = {
          name: f.Name, ns, system: doc.Name, widget: isWidget ? doc.Name : null,
          args: (f.Arguments || []).map(a => ({ name: a.Name, type: a.Type, inner: a.InnerType, nilable: a.Nilable, def: a.Default, doc: (a.Documentation || []).join(' ') })),
          returns: (f.Returns || []).map(a => ({ name: a.Name, type: a.Type, inner: a.InnerType, nilable: a.Nilable, doc: (a.Documentation || []).join(' ') })),
          doc: (f.Documentation || []).join(' '), secret: f.SecretArguments || null, file: path
        };
        if (isWidget) (api.widgets[doc.Name] = api.widgets[doc.Name] || []).push(entry);
        else {
          const full = ns ? ns + '.' + f.Name : f.Name;
          entry.full = full;
          api.functions[full] = entry;
          if (ns) (api.namespaces[ns] = api.namespaces[ns] || []).push(f.Name);
        }
      }
      for (const e of doc.Events || []) {
        api.events[e.LiteralName || e.Name] = { name: e.LiteralName || e.Name, system: doc.Name, payload: (e.Payload || []).map(a => ({ name: a.Name, type: a.Type, nilable: a.Nilable })), doc: (e.Documentation || []).join(' ') };
      }
      for (const tb of doc.Tables || []) {
        if (tb.Type === 'Enumeration') api.enums[tb.Name] = (tb.Fields || []).map(x => ({ name: x.Name, value: x.EnumValue }));
        else if (tb.Type === 'Constants') api.constants[tb.Name] = (tb.Values || []).map(x => ({ name: x.Name, value: x.Value }));
        else if (tb.Type === 'Structure') api.structs[tb.Name] = (tb.Fields || []).map(x => ({ name: x.Name, type: x.Type, nilable: x.Nilable }));
      }
    }
  }
  return api;
}

export function signature(f) {
  const args = f.args.map(a => (a.nilable || a.def != null ? '[' + a.name + ']' : a.name)).join(', ');
  const ret = f.returns.length ? f.returns.map(r => r.name).join(', ') + ' = ' : '';
  return ret + (f.full || ((f.widget ? f.widget.replace(/API$/, '') + ':' : '') + f.name)) + '(' + args + ')';
}

export function describe(f) {
  const lines = ['```lua', signature(f), '```'];
  if (f.doc) lines.push(f.doc);
  if (f.args.length) { lines.push('', '**Arguments**'); for (const a of f.args) lines.push(`- \`${a.name}\`: ${a.type}${a.inner ? '<' + a.inner + '>' : ''}${a.nilable ? ' (optional)' : ''}${a.def != null ? ' = ' + a.def : ''}${a.doc ? ' — ' + a.doc : ''}`); }
  if (f.returns.length) { lines.push('', '**Returns**'); for (const a of f.returns) lines.push(`- \`${a.name}\`: ${a.type}${a.inner ? '<' + a.inner + '>' : ''}${a.nilable ? ' (may be nil)' : ''}${a.doc ? ' — ' + a.doc : ''}`); }
  if (f.secret) lines.push('', '_Secret values: ' + f.secret + '_');
  return lines.join('\n');
}
