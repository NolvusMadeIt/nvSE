window.WOWSEL_ALWAYS = true;
// In-game style dropdown menus for every <select>: the select keeps its value, events and layout;
// only the popup list is replaced by the game's dropdown menu.
(function () {
  if (window.__wowSelect) return; window.__wowSelect = true;
  let menu = null, owner = null;
  const active = sel => sel && sel.tagName === 'SELECT' && !sel.multiple && !(sel.size > 1) && !sel.disabled && (window.WOWSEL_ALWAYS || document.body.classList.contains('th-wow'));
  function close() { if (menu) { menu.remove(); menu = null; } if (owner) { owner.classList.remove('wsel-open'); owner = null; } }
  function pick(sel, i) {
    if (sel.selectedIndex !== i) { sel.selectedIndex = i; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
    close(); sel.focus();
  }
  function open(sel) {
    close(); owner = sel; sel.classList.add('wsel-open');
    menu = document.createElement('div'); menu.className = 'wmenu';
    let hi = sel.selectedIndex;
    const rows = [];
    let idx = 0;
    for (const ch of sel.children) {
      const opts = ch.tagName === 'OPTGROUP' ? (menu.appendChild(Object.assign(document.createElement('div'), { className: 'wm-grp', textContent: ch.label })), [...ch.children]) : [ch];
      for (const o of opts) {
        const i = idx++;
        const r = document.createElement('div');
        r.className = 'wm-it' + (o.selected ? ' on' : '') + (o.disabled ? ' dis' : '');
        r.innerHTML = '<i></i><span></span>'; r.lastChild.textContent = o.textContent;
        if (!o.disabled) { r.onmousedown = e => { e.preventDefault(); pick(sel, i); }; r.onmouseenter = () => setHi(i); }
        menu.appendChild(r); rows[i] = r;
      }
    }
    const setHi = i => { rows.forEach((r, j) => r && r.classList.toggle('hi', j === i)); hi = i; };
    menu._key = e => {
      if (e.key === 'Escape') { e.preventDefault(); close(); sel.focus(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); let j = hi; do { j += e.key === 'ArrowDown' ? 1 : -1; } while (rows[j] && rows[j].classList.contains('dis')); if (rows[j]) { setHi(j); rows[j].scrollIntoView({ block: 'nearest' }); } }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (rows[hi]) pick(sel, hi); }
    };
    document.body.appendChild(menu);
    const r = sel.getBoundingClientRect();
    menu.style.minWidth = r.width + 'px';
    const mh = Math.min(menu.scrollHeight, 360);
    const below = innerHeight - r.bottom - 8;
    menu.style.maxHeight = (below >= mh || below >= r.top ? Math.max(120, below - 8) : r.top - 16) + 'px';
    menu.style.left = Math.max(8, Math.min(r.left, innerWidth - menu.offsetWidth - 8)) + 'px';
    menu.style.top = (below >= mh || below >= r.top ? r.bottom + 4 : r.top - 4 - Math.min(mh, r.top - 16)) + 'px';
    if (rows[hi]) rows[hi].scrollIntoView({ block: 'nearest' });
  }
  document.addEventListener('mousedown', e => {
    if (menu && menu.contains(e.target)) return;
    const sel = e.target.closest && e.target.closest('select');
    if (active(sel) && e.button === 0) { e.preventDefault(); sel.focus(); if (owner === sel) close(); else open(sel); return; }
    close();
  }, true);
  document.addEventListener('keydown', e => {
    if (menu) { menu._key(e); return; }
    const sel = document.activeElement;
    if (active(sel) && (e.key === ' ' || e.key === 'Enter' || (e.altKey && e.key === 'ArrowDown') || e.key === 'F4')) { e.preventDefault(); open(sel); }
  }, true);
  addEventListener('blur', close); addEventListener('resize', close);
  document.addEventListener('scroll', e => { if (menu && !menu.contains(e.target)) close(); }, true);
})();
