const STEPS = [
  ['#menubar', 'Menus', 'File, Edit, View, Build, Extensions and Help are all here. Use the search box to find any command fast.'],
  ['#toolbar', 'Toolbar', 'Shortcuts for new and open addon, save, back and forward, Run, and Install to WoW.'],
  ['#flavorSel', 'Game version', 'Pick which WoW install you work against. The API docs and checks follow this choice.'],
  ['#activity', 'Side bar icons', 'Switch between the Solution Explorer, Git, Toolbox, textures and atlases, the WoW API and Settings.'],
  ['#side', 'Side panel', 'Your addon files live here. Right-click a file or folder for more options.'],
  ['#center', 'Editor', 'Lua and XML open here. XML files also have a Design view, and Live Preview (Ctrl+Alt+B) runs your frames right in the visual editor.'],
  ['#inspector', 'Hierarchy and Properties', 'In the Design view, pick a frame in the hierarchy and edit its properties here.'],
  ['#status', 'Status bar', 'Shows your addon, cursor position, file type and whether the game is connected.'],
  ['.fbk', 'Feedback', 'Report a problem or send a suggestion. A screenshot of the app is attached for you.']
];
export function startTour(X, onDone) {
  let i = 0;
  const steps = STEPS.filter(s => { const el = document.querySelector(s[0]); return el && el.getBoundingClientRect().width > 0; });
  const hole = X.h('div', { class: 'tour-hole' });
  const card = X.h('div', { class: 'modal tour-card' });
  const root = X.h('div', { class: 'tour' }, hole, card);
  const end = () => { root.remove(); window.removeEventListener('resize', draw); document.removeEventListener('keydown', key, true); if (onDone) onDone(); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); end(); } else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); };
  const go = d => { const n = i + d; if (n >= steps.length) return end(); if (n < 0) return; i = n; draw(); };
  function draw() {
    const [sel, title, text] = steps[i];
    const r = document.querySelector(sel).getBoundingClientRect();
    const p = 4;
    const hl = Math.max(2, r.left - p), ht = Math.max(2, r.top - p), hr = Math.min(innerWidth - 2, r.right + p), hb = Math.min(innerHeight - 2, r.bottom + p);
    Object.assign(hole.style, { left: hl + 'px', top: ht + 'px', width: hr - hl + 'px', height: hb - ht + 'px' });
    card.replaceChildren(
      X.h('h3', {}, title),
      X.h('button', { class: 'wf-x', title: 'Close', onclick: end }),
      X.h('div', { class: 'mb' }, X.h('div', {}, text), X.h('div', { class: 'note' }, (i + 1) + ' of ' + steps.length)),
      X.h('div', { class: 'mf' },
        X.h('button', { onclick: end }, 'Skip'),
        X.h('span', { class: 'grow' }),
        X.h('button', { disabled: i === 0 ? '' : null, onclick: () => go(-1) }, 'Back'),
        X.h('button', { class: 'primary', onclick: () => go(1) }, i === steps.length - 1 ? 'Finish' : 'Next')));
    const W = innerWidth, H = innerHeight, cw = 380, ch = card.offsetHeight || 190;
    let left, top;
    if (r.bottom + 16 + ch < H) { top = r.bottom + 16; left = r.left + r.width / 2 - cw / 2; }
    else if (r.top - 16 - ch > 0) { top = r.top - 16 - ch; left = r.left + r.width / 2 - cw / 2; }
    else if (r.right + 16 + cw < W) { left = r.right + 16; top = r.top + r.height / 2 - ch / 2; }
    else if (r.left - 16 - cw > 0) { left = r.left - 16 - cw; top = r.top + r.height / 2 - ch / 2; }
    else { left = W / 2 - cw / 2; top = H / 2 - ch / 2; }
    card.style.left = Math.max(12, Math.min(W - cw - 12, left)) + 'px';
    card.style.top = Math.max(12, Math.min(H - ch - 12, top)) + 'px';
  }
  document.body.append(root);
  window.addEventListener('resize', draw);
  document.addEventListener('keydown', key, true);
  if (!steps.length) return end();
  draw(); requestAnimationFrame(draw);
}
