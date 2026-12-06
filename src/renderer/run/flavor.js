export const GAMES = {
  Camelot: { label: 'WoW Forever', products: ['wowf'], iface: '16001', sufs: ['_Camelot', '_Forever', '_Mainline'] },
  Standard: { label: 'Retail (The War Within / Midnight)', products: ['wow', 'wowt', 'wow_beta'], iface: '120001', sufs: ['_Standard', '_Mainline'] },
  Mists: { label: 'Mists of Pandaria Classic', products: ['wow_classic', 'wow_classic_ptr'], iface: '50504', sufs: ['_Mists', '_Classic'] },
  Vanilla: { label: 'Classic Era', products: ['wow_classic_era'], iface: '11509', sufs: ['_Vanilla', '_Classic'] },
  TBC: { label: 'Burning Crusade Anniversary', products: ['wow_anniversary'], iface: '20506', sufs: ['_TBC', '_BCC', '_Classic'] }
};
const SUF = { camelot: 'Camelot', forever: 'Camelot', mainline: 'Standard', standard: 'Standard', mists: 'Mists', vanilla: 'Vanilla', tbc: 'TBC', bcc: 'TBC' };

export function gameOfProduct(product) {
  for (const [g, v] of Object.entries(GAMES)) if (v.products.includes(product)) return g;
  return 'Standard';
}

export function gameOfInterface(n) {
  n = parseInt(n, 10);
  if (!n) return null;
  if (n >= 16000 && n < 17000) return 'Camelot';
  if (n >= 100000) return 'Standard';
  if (n >= 50000 && n < 60000) return 'Mists';
  if (n >= 20000 && n < 30000) return 'TBC';
  if (n >= 11000 && n < 12000) return 'Vanilla';
  if (n >= 30000 && n < 50000) return 'Mists';
  return null;
}

export function tocTargets(tocs) {
  const out = [];
  const add = g => { if (g && !out.includes(g)) out.push(g); };
  for (const { name, text } of tocs) {
    const m = /_([A-Za-z]+)\.toc$/i.exec(name || '');
    const suf = m && SUF[m[1].toLowerCase()] ? m[1].toLowerCase() : null;
    const line = /^## *Interface: *([^\r\n]*)/im.exec(text || '');
    let gs = (line ? line[1].split(',') : []).map(x => gameOfInterface(x.trim())).filter(Boolean);
    if (suf) { gs = gs.filter(g => GAMES[g].sufs.some(x => x.slice(1).toLowerCase() === suf)); if (!gs.length) gs = [SUF[suf]]; }
    gs.forEach(add);
  }
  return out;
}

export function pickGame(targets, currentGame, installedGames) {
  if (!targets.length) return currentGame;
  if (targets.includes(currentGame)) return currentGame;
  return targets.find(g => installedGames.includes(g)) || targets[0];
}
