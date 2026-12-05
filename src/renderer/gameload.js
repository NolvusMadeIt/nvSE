import { GameData } from './ui/engine.js';
import { parseLuaTables } from './luatable.js';
import { buildApi } from './apidocs.js';

function priority(p) {
  if (/\/(classic|vanilla|tbc|wrath|cata|mists|camelot|wowlabs|plunderstorm|classic_era|bcc)\//.test(p)) return 0;
  if (/\/mainline\//.test(p)) return 3;
  return 2;
}

export async function loadGame(progress = () => {}) {
  const wd = window.wowdev;
  const data = new GameData();
  progress('Reading the texture atlas list from your game');
  const raw = await wd.wow.atlas();
  const alias = Object.create(null);
  for (const k in raw) { const m = /^(.*)-2x$/.exec(k); if (m && !raw[m[1]]) alias[m[1]] = { ...raw[k], w: raw[k].w / 2, h: raw[k].h / 2 }; }
  data.atlas = Object.assign(Object.create(alias), raw);
  progress('Reading Blizzard UI templates, fonts and API docs (first time takes a minute)');
  const b = await wd.wow.bundle();
  progress('Indexing ' + b.xml.length + ' Blizzard XML files');
  const files = b.xml.slice().sort((x, y) => priority(x.path) - priority(y.path));
  for (const f of files) data.addXml(f.text, f.path, priority(f.path));
  if (b.nineslice) { try { data.nineSlice = parseLuaTables(b.nineslice).NineSliceLayouts || {}; } catch (e) { data.nineSlice = {}; } }
  progress('Indexing the WoW API');
  const api = buildApi(b.api);
  data.iface = b.iface;
  return { data, api };
}
