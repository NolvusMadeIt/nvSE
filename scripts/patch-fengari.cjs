const fs = require('fs');
const path = require('path');
const root = process.argv[2] || path.join(__dirname, '..', 'node_modules', 'fengari', 'src');
const edits = {
  'lvm.js': [
    ['L.stack[ra].setivalue((op1.value + op2.value)|0);', 'luaV_setarith(L.stack[ra], op1.value + op2.value);'],
    ['L.stack[ra].setivalue((op1.value - op2.value)|0);', 'luaV_setarith(L.stack[ra], op1.value - op2.value);'],
    ['L.stack[ra].setivalue(luaV_imul(op1.value, op2.value));', 'luaV_setarith(L.stack[ra], op1.value * op2.value);'],
    ['L.stack[ra].setivalue((-op.value)|0);', 'luaV_setarith(L.stack[ra], -op.value);'],
    ['const luaV_imul = Math.imul', 'const luaV_setarith = function(o, r) { if (r >= -2147483648 && r <= 2147483647) o.setivalue(r|0); else o.setfltvalue(r); };\nmodule.exports.luaV_setarith = luaV_setarith;\nconst luaV_imul = Math.imul'],
  ],
  'lobject.js': [
    ['res.setivalue(intarith(L, op, p1.value, p2.value));', 'if (op === LUA_OPADD || op === LUA_OPSUB || op === LUA_OPMUL || op === LUA_OPUNM) lvm.luaV_setarith(res, op === LUA_OPADD ? p1.value + p2.value : op === LUA_OPSUB ? p1.value - p2.value : op === LUA_OPMUL ? p1.value * p2.value : -p1.value); else res.setivalue(intarith(L, op, p1.value, p2.value));'],
  ],
};
for (const [file, list] of Object.entries(edits)) {
  const p = path.join(root, file);
  let s = fs.readFileSync(p, 'utf8');
  if (s.includes('luaV_setarith')) continue;
  for (const [a, b] of list) { if (!s.includes(a)) throw new Error('patch-fengari: missing ' + a + ' in ' + file); s = s.split(a).join(b); }
  fs.writeFileSync(p, s);
}
