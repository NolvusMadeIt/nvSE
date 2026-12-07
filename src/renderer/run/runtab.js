import { RunView } from './runview.js';
import { runProblem, clearRunProblems, runLog } from '../vscode.js';
import { RESOLUTIONS } from '../designer.js';
import { GAMES, tocTargets, pickGame, gameOfProduct } from './flavor.js';

let uiFilesCache = null;
let spellCache = null;

export async function runAddon(X, opts = {}) {
  const { S, wd, toast, base } = X;
  if (!S.project) return toast('Open an addon folder first, then run it.', true);
  if ((!S.data || !S.api) && opts.design && opts.host) { opts.host.innerHTML = '<div class="design-empty">Connect your game in Settings to see this addon\'s windows here. The preview uses your game\'s own art and API.</div>'; return null; }
  if (!S.data || !S.api) return toast('Connect your game in Settings first. Run mode uses your game\'s own art and API.', true);
  const tocPath = X.findToc();
  if (!tocPath) return toast('This folder has no .toc file, so there is nothing to run.', true);
  const folder = base(S.project.replace(/[\\/]+$/, ''));
  const tocBase = base(tocPath).replace(/\.toc$/i, '');
  const name = tocBase.toLowerCase().startsWith(folder.toLowerCase()) ? folder : tocBase.replace(/_(mainline|standard|camelot|forever|vanilla|classic|tbc|bcc|wrath|wotlkc|cata|mists)$/i, '');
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
  const addonsDir = await wd.wow.addonsDir().catch(() => null);
  const parent = root.slice(0, Math.max(root.lastIndexOf('\\'), root.lastIndexOf('/')));
  const readDep = async (dep, rel) => {
    const r = rel.replace(/[\\/]/g, sep);
    for (const b of [parent, addonsDir].filter(Boolean)) {
      try { const t = await wd.project.read(b + sep + dep + sep + r); if (t != null) return t; } catch { void 0; }
    }
    return null;
  };
  const tocFiles = (S.tree ? S.tree.children : []).filter(n => !n.dir && /\.toc$/i.test(n.name));
  const tocs = [];
  for (const n of tocFiles) { const t = await read(n.name).catch(() => null); if (t != null) tocs.push({ name: n.name, text: t }); }
  const targets = tocTargets(tocs);
  const installed = S.settings.wowRoot ? (await wd.wow.flavors(S.settings.wowRoot).catch(() => []) || []) : [];
  const instGames = installed.map(x => gameOfProduct(x.product));
  const curGame = gameOfProduct(S.settings.product);
  const game = pickGame(targets, curGame, instGames);
  if (game !== curGame) {
    const prod = installed.find(x => gameOfProduct(x.product) === game);
    if (prod) {
      runLog('This addon is made for ' + GAMES[game].label + ', so Run mode is switching to that game version.');
      await X.switchFlavor(prod.product);
      uiFilesCache = null; spellCache = null; RunView.lazyCache = null;
    }
  }
  if (!uiFilesCache) uiFilesCache = await wd.wow.uiFiles(['.lua', '.toc', '.xml']).catch(() => []);
  if (!spellCache) spellCache = await wd.wow.spells().catch(() => null);
  const svKey = 'wd.run.sv.' + root.toLowerCase();
  let f = opts.host ? { host: opts.host } : S.files.get(key);
  if (!f) {
    const host = document.createElement('div');
    f = { page: true, host, title: 'Run: ' + name, icon: '<span class="codicon codicon-play"></span>' };
    S.files.set(key, f);
  }
  if (f.view) f.view.dispose();
  f.host.innerHTML = '';
  clearRunProblems();
  const sufs = GAMES[game].sufs;
  let tocText = null;
  for (const suf of [...sufs, '']) { try { tocText = await read(name + suf + '.toc'); } catch { tocText = null; } if (tocText != null) break; }
  if (tocText == null) tocText = await read(base(tocPath));
  f.view = new RunView(f.host, {
    data: S.data, api: S.api, dir: S.project, name, resolutions: RESOLUTIONS, res: [1920, 1080],
    player: S.settings.runPlayer || null,
    spells: spellCache,
    game,
    design: !!opts.design, onSelect: opts.onSelect, onContext: opts.onContext, onLoaded: opts.onLoaded, onLive: opts.onLive,
    tocText, read, readDep,
    uiFiles: uiFilesCache,
    readGame: p => wd.wow.readText(p),
    loadSaved: () => localStorage.getItem(svKey) || '',
    saveSaved: t => { if (t) localStorage.setItem(svKey, t); },
    onPrint: s => runLog(s),
    onWarn: s => runLog('[note] ' + s),
    onError: p => { runLog('[error] ' + (p.file ? p.file + (p.line ? ':' + p.line : '') + ' ' : '') + p.msg); runProblem(p); }
  });
  runLog((opts.design ? 'Loading ' : 'Running ') + name + '…');
  if (opts.host) { await f.view.start(); return f.view; }
  f.onClose = () => { if (f.view) f.view.dispose(); f.view = null; };
  if (!S.tabs.includes(key)) S.tabs.push(key);
  X.activate(key);
  await f.view.start();
  return f.view;
}
