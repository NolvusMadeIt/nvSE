// Game-style tooltips (default) or the system's regular tooltips, app-wide.
// Any element with a title becomes a tooltip. Extra data attributes:
//   data-tt-icon  icon URL shown at the top-left like an item tooltip
//   data-tt-sub   coloured second line (e.g. "API function", "Lua file")
//   data-tt-color title colour (quality colours: poor, common, uncommon, rare, epic, legendary, or a CSS colour)
// Title text: first line is the header, later lines are body. Lines starting with "Use:", "Equip:" or "Requires" get
// game colours, lines in quotes are gold flavour text, and a trailing (shortcut) is shown on the right.
let mode = 'game', tip = null, cur = null, timer = null;
const Q = { poor: '#9d9d9d', common: '#ffffff', uncommon: '#1eff00', rare: '#0070dd', epic: '#a335ee', legendary: '#ff8000', artifact: '#e6cc80', heirloom: '#00ccff' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function lineHtml(l) {
  let cls = 'w';
  if (/^(Use|Equip|Chance on hit):/.test(l)) cls = 'g';
  else if (/^Requires\b/.test(l)) cls = 'r';
  else if (/^".*"$/.test(l)) cls = 'f';
  else if (/^(Returns|Arguments|Event|Payload)\b/.test(l)) cls = 'y';
  else if (/^\s*-\s/.test(l)) cls = 'bl';
  return '<div class="gt-l gt-' + cls + '">' + esc(l) + '</div>';
}
function build(el, text) {
  const lines = text.split('\n');
  let head = lines.shift();
  let key = '';
  const m = head.match(/^(.*?)\s*\(((?:Ctrl|Alt|Shift|F\d)[^)]*)\)\s*$/);
  if (m) { head = m[1]; key = m[2]; }
  const icon = el.dataset.ttIcon || (el.querySelector && (el.querySelector(':scope > .wi img, :scope > img.wi, :scope .vsi.wi img') || {}).src) || '';
  const col = Q[el.dataset.ttColor] || el.dataset.ttColor || '#ffffff';
  let h = '<div class="gt-b">' + (icon ? '<img class="gt-ic" src="' + esc(icon) + '">' : '') + '<div class="gt-c">';
  h += '<div class="gt-h" style="color:' + esc(col) + '"><span>' + esc(head) + '</span>' + (key ? '<span class="gt-k">' + esc(key) + '</span>' : '') + '</div>';
  if (el.dataset.ttSub) h += '<div class="gt-l gt-s">' + esc(el.dataset.ttSub) + '</div>';
  for (const l of lines) if (l.trim()) h += lineHtml(l);
  return h + '</div></div>';
}
function place(x, y) {
  const r = tip.getBoundingClientRect();
  let left = x + 14, top = y + 18;
  if (left + r.width > innerWidth - 4) left = Math.max(4, x - r.width - 10);
  if (top + r.height > innerHeight - 4) top = Math.max(4, y - r.height - 10);
  tip.style.left = left + 'px'; tip.style.top = top + 'px';
}
function hide() { clearTimeout(timer); if (tip) tip.style.display = 'none'; if (cur && cur.dataset.ttTitle != null && mode === 'game') { /* keep stash */ } cur = null; }
function stash(el) { if (el.hasAttribute('title')) { el.dataset.ttTitle = el.getAttribute('title'); el.removeAttribute('title'); } }
function restoreAll() { document.querySelectorAll('[data-tt-title]').forEach(e => { e.setAttribute('title', e.dataset.ttTitle); delete e.dataset.ttTitle; }); }

function over(e) {
  if (mode !== 'game') return;
  const el = e.target.closest && e.target.closest('[title], [data-tt-title]');
  if (!el) { if (cur) hide(); return; }
  if (el === cur) return;
  stash(el);
  const text = el.dataset.ttTitle;
  if (!text) return;
  hide(); cur = el;
  const x = e.clientX, y = e.clientY;
  timer = setTimeout(() => {
    if (cur !== el) return;
    tip.innerHTML = build(el, text);
    tip.style.display = 'flex'; place(x, y);
  }, 350);
}
export function initTooltips(m) {
  if (!tip) {
    tip = document.createElement('div'); tip.id = 'gametip'; document.body.append(tip);
    document.addEventListener('mouseover', over, true);
    document.addEventListener('mousemove', e => { if (tip.style.display !== 'none' && cur) place(e.clientX, e.clientY); }, true);
    document.addEventListener('mousedown', hide, true);
    document.addEventListener('wheel', hide, true);
    window.addEventListener('blur', hide);
    document.addEventListener('mouseout', e => { if (cur && (!e.relatedTarget || !cur.contains(e.relatedTarget))) hide(); }, true);
  }
  setTooltipMode(m);
}
export function setTooltipMode(m) { mode = m === 'regular' ? 'regular' : 'game'; hide(); if (mode === 'regular') restoreAll(); }
