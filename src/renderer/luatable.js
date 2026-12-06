import luaparse from 'luaparse';

function strVal(n) {
  const raw = n.raw;
  if (/^\[(=*)\[/.test(raw)) return raw.replace(/^\[(=*)\[\n?/, '').replace(/\](=*)\]$/, '');
  return raw.slice(1, -1).replace(/\\(n|t|"|'|\\)/g, (m, c) => ({ n: '\n', t: '\t', '"': '"', "'": "'", '\\': '\\' }[c]));
}

export function toJS(n) {
  if (!n) return null;
  switch (n.type) {
    case 'StringLiteral': return strVal(n);
    case 'NumericLiteral': return n.value;
    case 'BooleanLiteral': return n.value;
    case 'NilLiteral': return null;
    case 'UnaryExpression': { const v = toJS(n.argument); return n.operator === '-' ? -v : n.operator === 'not' ? !v : v; }
    case 'BinaryExpression': {
      const a = toJS(n.left), b = toJS(n.right);
      if (typeof a === 'number' && typeof b === 'number') return { '+': a + b, '-': a - b, '*': a * b, '/': a / b }[n.operator] ?? null;
      if (n.operator === '..' && a != null && b != null && typeof a !== 'object' && typeof b !== 'object') return String(a) + String(b);
      const src = x => typeof x === 'number' ? String(x) : x && x.ref ? x.ref : x && x.expr ? '(' + x.expr + ')' : null;
      if (/^[-+*\/%^]$/.test(n.operator) && src(a) && src(b)) return { expr: src(a) + ' ' + n.operator + ' ' + src(b) };
      return null;
    }
    case 'Identifier': return { ref: n.name };
    case 'MemberExpression': { const b = toJS(n.base); return { ref: (b && b.ref ? b.ref : '?') + n.indexer + n.identifier.name }; }
    case 'TableConstructorExpression': {
      const arr = [], obj = {};
      let hasKeys = false;
      for (const f of n.fields) {
        if (f.type === 'TableValue') arr.push(toJS(f.value));
        else if (f.type === 'TableKeyString') { obj[f.key.name] = toJS(f.value); hasKeys = true; }
        else if (f.type === 'TableKey') { obj[String(toJS(f.key))] = toJS(f.value); hasKeys = true; }
      }
      if (!hasKeys) return arr;
      arr.forEach((v, i) => { obj[i + 1] = v; });
      return obj;
    }
    case 'FunctionDeclaration': return { fn: true };
    default: return null;
  }
}

export function parseLuaTables(src) {
  const ast = luaparse.parse(src, { comments: false, luaVersion: '5.1', encodingMode: 'none' });
  const out = {};
  for (const st of ast.body) {
    if ((st.type === 'LocalStatement' || st.type === 'AssignmentStatement') && st.init) {
      st.variables.forEach((v, i) => {
        const init = st.init[i];
        if (init && init.type === 'TableConstructorExpression') {
          const name = v.type === 'Identifier' ? v.name : (v.identifier ? v.identifier.name : null);
          if (name) out[name] = toJS(init);
        }
      });
    }
  }
  return out;
}
