import { build } from 'esbuild';
import fs from 'fs';
const prod = process.argv.includes('--prod');
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist', { recursive: true });
await build({ entryPoints: ['src/renderer/app.js'], bundle: true, outfile: 'dist/app.js', format: 'iife', loader: { '.ttf': 'file' }, minify: prod, sourcemap: !prod, logLevel: 'warning', target: 'chrome128' });
await build({ entryPoints: ['node_modules/monaco-editor/esm/vs/editor/editor.worker.js'], bundle: true, outfile: 'dist/editor.worker.js', format: 'iife', minify: prod, logLevel: 'warning', target: 'chrome128' });
fs.copyFileSync('src/renderer/index.html', 'dist/index.html');
console.log('built', fs.readdirSync('dist').join(', '));
