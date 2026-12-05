const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let S = null, tab = 'installed', prog = {};
function toast(t, err) { const el = $('#toast'); el.textContent = t; el.className = err ? 'err' : ''; clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.add('hidden'), 4500); }
async function run(fn, ...a) { try { const r = await L[fn](...a); if (r && typeof r === 'object' && 'installDir' in r) { S = r; render(); } return r; } catch (e) { toast(e.message, true); render(); } }
const newer = (a, b) => { const pa = String(a).split('.').map(Number), pb = String(b || '0').split('.').map(Number); for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0); } return false; };
function bar(id) { const p = prog[id]; if (!p || !p.text) return ''; return `<div class="bar"><i style="width:${Math.round((p.pct || 0) * 100)}%"></i></div><div class="pt">${esc(p.text)}</div>`; }

function appCard(installedTab) {
  const inst = S.installed, lat = S.latest, upd = inst && lat && newer(lat.version, inst);
  if (installedTab && !inst) return `<div class="empty">VS: WoW Developer isn't installed yet. Open the Available tab to install it.</div>`;
  if (!installedTab && inst && !upd) return `<div class="empty">Everything available is installed.</div>`;
  let acts;
  if (installedTab) acts = `${upd ? `<button class="b p" data-a="update">Update</button>` : ''}<button class="b ${upd ? '' : 'p'}" data-a="launch">Launch</button><div class="more"><button class="b" data-a="more" style="width:100%">More &#9662;</button></div>`;
  else acts = `<button class="b p" data-a="${inst ? 'update' : 'install'}">${inst ? 'Update' : 'Install'}</button>`;
  const ver = installedTab ? (upd ? `${esc(inst)} &nbsp;·&nbsp; Update available: ${esc(lat.version)}` : esc(inst)) : esc(lat ? lat.version : 'Not found');
  return `<div class="card"><img src="icon.png"><div class="ci"><div class="cn">VS: WoW Developer</div><div class="cv">${ver}</div><div class="cd">The World of Warcraft addon IDE with the frame designer, Lua editor, Git and GitHub.</div><div class="path">${esc(S.installDir)}${installedTab ? '' : ` &nbsp;<a href="#" data-a="pick" style="color:#4fa6ff">Change</a>`}</div>${bar('app')}</div><div class="ca">${acts}</div></div>`;
}
function extCards() {
  const reg = S.registry || [], ins = S.exts || {};
  const ids = new Set([...reg.map(r => r.id), ...Object.keys(ins)]);
  if (!ids.size) return `<div class="empty">No modules or plugins are published yet.</div>`;
  const row = id => {
    const r = reg.find(x => x.id === id) || {}, i = ins[id];
    const name = r.name || (i && i.name) || id, type = r.type || (i && i.type) || 'plugin';
    const upd = i && r.version && newer(r.version, i.version);
    let acts = '';
    if (!i) acts = r.url ? `<button class="b p" data-a="xi" data-id="${esc(id)}">Install</button>` : '';
    else acts = `${upd ? `<button class="b p" data-a="xi" data-id="${esc(id)}">Update</button>` : ''}<button class="b" data-a="xt" data-id="${esc(id)}">${i.disabled ? 'Enable' : 'Disable'}</button><button class="b" data-a="xr" data-id="${esc(id)}">Remove</button>`;
    const state = i ? `<span class="tag ${i.disabled ? 'off' : 'on'}">${i.disabled ? 'Disabled' : 'Installed ' + esc(i.version)}</span>` : '';
    return `<div class="card"><div class="ci"><div class="cn">${esc(name)}<span class="tag ${type === 'module' ? 'm' : 'pl'}">${type === 'module' ? 'Module' : 'Plugin'}</span>${state}</div><div class="cv">${esc(r.version ? 'Version ' + r.version : '')}${r.author ? ' &nbsp;·&nbsp; ' + esc(r.author) : ''}</div><div class="cd">${esc(r.description || (i && i.description) || '')}</div>${bar(id)}</div><div class="ca">${acts}</div></div>`;
  };
  const all = [...ids];
  const mods = all.filter(id => ((reg.find(x => x.id === id) || ins[id] || {}).type) === 'module');
  const plugs = all.filter(id => !mods.includes(id));
  return (mods.length ? `<div class="sec">Modules</div>` + mods.map(row).join('') : '') + (plugs.length ? `<div class="sec">Plugins</div>` + plugs.map(row).join('') : '') + `<div style="margin-top:14px"><button class="b" data-a="extdir">Open extensions folder</button></div>`;
}
function render() {
  if (!S) return;
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  $('#body').innerHTML = tab === 'installed' ? appCard(true) : tab === 'available' ? appCard(false) : extCards();
  $('#notes').textContent = S.latest ? `Version ${S.latest.version}\n\n${S.latest.notes || 'No notes for this release.'}` : 'No release information yet.';
  $('#closeon').checked = !!S.autoLaunch;
  $('#chk').textContent = S.checked ? 'Last checked ' + new Date(S.checked).toLocaleTimeString() + '. Checks every 30 minutes.' : 'Checking for updates...';
  const su = $('#selfupd'); su.classList.toggle('hidden', !S.self.latest); su.textContent = 'Update launcher to ' + (S.self.latest || '');
}
function moreMenu(btn) {
  document.querySelectorAll('.mm').forEach(m => m.remove());
  const m = document.createElement('div'); m.className = 'mm';
  m.innerHTML = `<div data-m="repair">Repair</div><div data-m="check">Check for updates</div><div data-m="open">Open install folder</div><div data-m="uninstall">Uninstall</div>`;
  btn.parentElement.appendChild(m);
  m.onclick = async e => { const k = e.target.dataset.m; m.remove(); if (k === 'repair') run('repair'); if (k === 'check') { await run('check'); toast('Checked for updates.'); } if (k === 'open') L.openDir(); if (k === 'uninstall' && confirm('Uninstall VS: WoW Developer? Your projects and settings are kept.')) run('uninstallApp'); };
  setTimeout(() => document.addEventListener('click', function off(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('click', off); } }), 0);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a],[data-t],[data-w]'); if (!t) return;
  if (t.dataset.t) { tab = t.dataset.t; render(); return; }
  if (t.dataset.w) { L.winCtl(t.dataset.w); return; }
  e.preventDefault();
  const a = t.dataset.a, id = t.dataset.id;
  if (a === 'install' || a === 'update') { t.disabled = true; run('installApp').then(r => r && toast('VS: WoW Developer ' + S.installed + ' is installed.')); }
  else if (a === 'launch') run('launch');
  else if (a === 'more') moreMenu(t);
  else if (a === 'pick') run('pickDir');
  else if (a === 'xi') { t.disabled = true; run('installExt', id).then(r => r && toast('Installed. Restart VS: WoW Developer to load it.')); }
  else if (a === 'xr') run('removeExt', id);
  else if (a === 'xt') run('toggleExt', id);
  else if (a === 'extdir') L.openExtDir();
});
$('#selfupd').onclick = () => run('selfUpdate');
$('#closeon').onchange = e => run('setCloseOnLaunch', e.target.checked);
L.onState(s => { S = s; render(); });
L.onProgress(p => { prog[p.id] = p; const host = document.querySelector(`[data-id="${p.id}"]`)?.closest('.card') || (p.id === 'app' ? document.querySelector('.card') : null); if (host) { host.querySelectorAll('.bar,.pt').forEach(x => x.remove()); host.querySelector('.ci').insertAdjacentHTML('beforeend', bar(p.id)); } });
run('status').then(() => run('check'));
window.addEventListener('focus', () => run('status'));
