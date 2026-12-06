import { build } from 'esbuild';
import fs from 'fs';
const prod = process.argv.includes('--prod');
let BN = {}; try { BN = JSON.parse(fs.readFileSync(process.env.NVSE_BNET_FILE || '/home/box/secrets/nvse-bnet.json', 'utf8')); } catch (e) { void e; }
import { execFileSync } from 'child_process';
execFileSync(process.execPath, ['scripts/patch-fengari.cjs'], { stdio: 'inherit' });
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist', { recursive: true });
const nodeStub = { name: 'node-stub', setup(b) { b.onResolve({ filter: /^(fs|path|crypto|os|tmp|child_process|readline)$/ }, a => ({ path: a.path, namespace: 'nstub' })); b.onLoad({ filter: /.*/, namespace: 'nstub' }, () => ({ contents: 'module.exports = {};', loader: 'js' })); } };
await build({ plugins: [nodeStub], entryPoints: ['src/renderer/app.js'], bundle: true, outfile: 'dist/app.js', format: 'iife', loader: { '.ttf': 'file', '.png': 'file', '.lua': 'text' }, define: { 'process.env.FENGARICONF': JSON.stringify(JSON.stringify({ LUA_COMPAT_FLOATSTRING: true })) }, minify: prod, sourcemap: !prod, logLevel: 'warning', target: 'chrome128' });
await build({ entryPoints: ['node_modules/monaco-editor/esm/vs/editor/editor.worker.js'], bundle: true, outfile: 'dist/editor.worker.js', format: 'iife', minify: prod, logLevel: 'warning', target: 'chrome128' });
fs.copyFileSync('src/renderer/index.html', 'dist/index.html');
await build({ entryPoints: ['src/main/main.js', 'src/main/preload.js'], define: { BUILD_BNET_ID: JSON.stringify(process.env.NVSE_BNET_ID || BN.clientId || ''), BUILD_BNET_SECRET: JSON.stringify(process.env.NVSE_BNET_SECRET || BN.clientSecret || '') }, bundle: true, outdir: 'dist/main', platform: 'node', format: 'cjs', external: ['electron'], minify: prod, legalComments: 'none', logLevel: 'warning', target: 'node20' });
console.log('built', fs.readdirSync('dist').join(', '));
