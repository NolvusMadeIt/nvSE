import { RunView } from './runview.js';
import { runProblem, clearRunProblems, runLog } from '../vscode.js';
import { RESOLUTIONS } from '../designer.js';

let uiFilesCache = null;

export async function runAddon(X) {
  const { S, wd, toast, base } = X;
  if (!S.project) return toast('Open an addon folder first, then run it.', true);
  if (!S.data || !S.api) return toast('Connect your game in Settings first. Run mode uses your game\'s own art and API.', true);
  const tocPath = X.findToc();
  if (!tocPath) return toast('This folder has no .toc file, so there is nothing to run.', true);
  const name = base(tocPath).replace(/\.toc$/i, '');
  const key = 'run://' + name;
  const sep = S.project.includes('\\') ? '\\' : '/';
  const root = S.project.replace(/[\\/]+$/, '');
  const abs = rel => root + sep + rel.replace(/[\\/]/g, sep);
  const read = async rel => {
    const p = abs(rel);
    const open = [...S.files.keys()].find(k => k.toLowerCase() === p.toLowerCase());
    if (open && S.files.get(open).model) return S.files.get(open).model.getValue();
    return wd.project.read(p);
  };
  if (!uiFilesCache) uiFilesCache = await wd.wow.uiFiles(['.lua']).catch(() => []);
  const svKey = 'wd.run.sv.' + root.toLowerCase();
  let f = S.files.get(key);
  if (!f) {
    const host = document.createElement('div');
    f = { page: true, host, title: 'Run: ' + name, icon: '<span class="codicon codicon-play"></span>' };
    S.files.set(key, f);
  }
  if (f.view) f.view.dispose();
  f.host.innerHTML = '';
  clearRunProblems();
  const tocText = await read(base(tocPath));
  f.view = new RunView(f.host, {
    data: S.data, api: S.api, dir: S.project, name, resolutions: RESOLUTIONS, res: [1920, 1080],
    player: S.settings.runPlayer || null,
    tocText, read,
    uiFiles: uiFilesCache,
    readGame: p => wd.wow.readText(p),
    loadSaved: () => localStorage.getItem(svKey) || '',
    saveSaved: t => { if (t) localStorage.setItem(svKey, t); },
    onPrint: s => runLog(s),
    onWarn: s => runLog('[note] ' + s),
    onError: p => { runLog('[error] ' + (p.file ? p.file + (p.line ? ':' + p.line : '') + ' ' : '') + p.msg); runProblem(p); }
  });
  f.onClose = () => { if (f.view) f.view.dispose(); f.view = null; };
  if (!S.tabs.includes(key)) S.tabs.push(key);
  X.activate(key);
  runLog('Running ' + name + '…');
  await f.view.start();
}
