const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let S = null, tab = 'installed', prog = {};
function toast(t, err) { const el = $('#toast'); el.textContent = t; el.className = err ? 'err' : ''; clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.add('hidden'), 4500); }
async function run(fn, ...a) { try { const r = await L[fn](...a); if (r && typeof r === 'object' && 'installDir' in r) { S = r; render(); } return r; } catch (e) { toast(e.message, true); render(); } }
const newer = (a, b) => { const pa = String(a).split('.').map(Number), pb = String(b || '0').split('.').map(Number); for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0); } return false; };
function bar(id) { const p = prog[id]; if (!p || !p.text) return ''; return `<div class="bar"><i style="width:${Math.round((p.pct || 0) * 100)}%"></i></div><div class="pt">${esc(p.text)}</div>`; }

function appCard(installedTab) {
  const inst = S.installed, lat = S.latest, upd = inst && lat && newer(lat.version, inst);
  if (installedTab && !inst) return `<div class="empty">nvSE isn't installed yet. Open the Available tab to install it.</div>`;
  if (!installedTab && inst && !upd) return `<div class="empty">Everything available is installed.</div>`;
  let acts;
  if (installedTab) acts = `${upd ? `<button class="b p" data-a="update">Update</button>` : ''}<button class="b ${upd ? '' : 'p'}" data-a="launch">Launch</button><div class="more"><button class="b" data-a="more" style="width:100%">More &#9662;</button></div>`;
  else acts = `<button class="b p" data-a="${inst ? 'update' : 'install'}">${inst ? 'Update' : 'Install'}</button>`;
  const ver = installedTab ? (upd ? `${esc(inst)} &nbsp;·&nbsp; Update available: ${esc(lat.version)}` : esc(inst)) : esc(lat ? lat.version : 'Not found');
  return `<div class="card"><img src="icon.png"><div class="ci"><div class="cn">nvSE</div><div class="cv">${ver}</div><div class="cd">The World of Warcraft addon IDE with the frame designer, Lua editor, Git and GitHub.</div>${installedTab ? chk('app') : ''}<div class="path">${esc(S.installDir)}${installedTab ? '' : ` &nbsp;<a href="#" data-a="pick" style="color:#4fa6ff">Change</a>`}</div>${bar('app')}</div><div class="ca">${acts}</div></div>`;
}
let q = '', filt = 'all';
const ago = t => { if (!t) return 'Not checked yet'; const m = Math.round((Date.now() - t) / 60000); return 'Checked ' + (m < 1 ? 'just now' : m < 60 ? m + ' min ago' : new Date(t).toLocaleString()); };
const num = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k' : String(n || 0);
function chk(id) { return `<div class="ck"><a href="#" data-a="ck" data-id="${esc(id)}">Check for updates</a> &nbsp;·&nbsp; ${esc(ago((S.checks || {})[id]))}</div>`; }
function extCards() {
  const reg = S.registry || [], ins = S.exts || {};
  const ids = [...new Set([...reg.map(r => r.id), ...Object.keys(ins)])];
  const info = id => { const r = reg.find(x => x.id === id) || {}, i = ins[id]; return { r, i, name: r.name || (i && i.name) || id, type: r.type || (i && i.type) || 'plugin', upd: !!(i && r.version && newer(r.version, i.version)) }; };
  const nUpd = ids.filter(id => info(id).upd).length;
  const head = `<div class="mk"><input id="q" placeholder="Search modules and plugins" value="${esc(q)}"><div class="fl">${[['all', 'All'], ['module', 'Modules'], ['plugin', 'Plugins'], ['installed', 'Installed'], ['updates', 'Updates' + (nUpd ? ' (' + nUpd + ')' : '')]].map(([k, l]) => `<button class="fb${filt === k ? ' on' : ''}" data-f="${k}">${l}</button>`).join('')}</div><div class="mka">${nUpd ? `<button class="b p" data-a="ua">Update all</button>` : ''}<button class="b" data-a="sub">Submit yours</button><button class="b" data-a="extdir">Open folder</button></div></div>`;
  const shown = ids.filter(id => { const x = info(id); const t = (x.name + ' ' + (x.r.description || '') + ' ' + (x.r.author || '') + ' ' + (x.r.tags || []).join(' ')).toLowerCase();
    if (q && !t.includes(q.toLowerCase())) return false;
    if (filt === 'module' || filt === 'plugin') return x.type === filt;
    if (filt === 'installed') return !!x.i; if (filt === 'updates') return x.upd; return true; })
    .sort((a, b) => (info(b).upd - info(a).upd) || ((info(b).r.downloads || 0) - (info(a).r.downloads || 0)) || info(a).name.localeCompare(info(b).name));
  if (!ids.length) return head + `<div class="empty">No modules or plugins are published yet.</div>`;
  if (!shown.length) return head + `<div class="empty">Nothing matches.</div>`;
  const row = id => {
    const { r, i, name, type, upd } = info(id);
    let acts = '';
    if (!i) acts = r.url ? `<button class="b p" data-a="xi" data-id="${esc(id)}">Download</button>` : '';
    else acts = `${upd ? `<button class="b p" data-a="xi" data-id="${esc(id)}">Update to ${esc(r.version)}</button>` : ''}<button class="b" data-a="xt" data-id="${esc(id)}">${i.disabled ? 'Enable' : 'Disable'}</button><button class="b" data-a="xr" data-id="${esc(id)}">Remove</button>`;
    const state = i ? `<span class="tag ${i.disabled ? 'off' : 'on'}">${i.disabled ? 'Disabled' : 'Installed ' + esc(i.version)}</span>` : '';
    const icon = r.icon ? `<img class="ei" src="${esc(r.icon)}">` : `<div class="ei ph">${esc(name[0] || '?')}</div>`;
    const meta = [r.version ? 'Version ' + esc(r.version) : '', r.author ? esc(r.author) : '', r.url ? '&#x2913; ' + num(r.downloads) : '', r.size ? Math.max(1, Math.round(r.size / 1024)) + ' KB' : ''].filter(Boolean).join(' &nbsp;·&nbsp; ');
    return `<div class="card">${icon}<div class="ci"><div class="cn">${esc(name)}<span class="tag ${type === 'module' ? 'm' : 'pl'}">${type === 'module' ? 'Module' : 'Plugin'}</span>${state}</div><div class="cv">${meta}</div><div class="cd">${esc(r.description || (i && i.description) || '')}</div>${i ? chk(id) : ''}${bar(id)}</div><div class="ca">${acts}${r.source ? `<a href="#" class="src" data-a="url" data-u="${esc(r.source)}">Source</a>` : ''}</div></div>`;
  };
  return head + shown.map(row).join('');
}
function render() {
  if (!S) return;
  const hadQ = document.activeElement && document.activeElement.id === 'q', pos = hadQ ? document.activeElement.selectionStart : 0;
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  $('#body').innerHTML = tab === 'installed' ? appCard(true) : tab === 'available' ? appCard(false) : extCards();
  const qi = $('#q'); if (qi) { qi.oninput = () => { q = qi.value; render(); }; if (hadQ) { qi.focus(); qi.setSelectionRange(pos, pos); } }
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
  m.onclick = async e => { const k = e.target.dataset.m; m.remove(); if (k === 'repair') run('repair'); if (k === 'check') { await run('check'); toast('Checked for updates.'); } if (k === 'open') L.openDir(); if (k === 'uninstall' && confirm('Uninstall nvSE? Your projects and settings are kept.')) run('uninstallApp'); };
  setTimeout(() => document.addEventListener('click', function off(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('click', off); } }), 0);
}
document.addEventListener('click', e => {
  const f = e.target.closest('[data-f]'); if (f) { filt = f.dataset.f; render(); return; }
  const t = e.target.closest('[data-a],[data-t],[data-w]'); if (!t) return;
  if (t.dataset.t) { tab = t.dataset.t; render(); return; }
  if (t.dataset.w) { L.winCtl(t.dataset.w); return; }
  e.preventDefault();
  const a = t.dataset.a, id = t.dataset.id;
  if (a === 'install' || a === 'update') { t.disabled = true; run('installApp').then(r => r && toast('nvSE ' + S.installed + ' is installed.')); }
  else if (a === 'launch') { t.disabled = true; run('updateAll').then(() => run('launch')).finally(() => { t.disabled = false; }); }
  else if (a === 'more') moreMenu(t);
  else if (a === 'pick') run('pickDir');
  else if (a === 'xi') { t.disabled = true; run('installExt', id).then(r => r && toast('Installed. Restart nvSE to load it.')); }
  else if (a === 'xr') run('removeExt', id);
  else if (a === 'xt') run('toggleExt', id);
  else if (a === 'extdir') L.openExtDir();
  else if (a === 'ck') { t.textContent = 'Checking...'; run('checkItem', id).then(r => { if (!r) return; const x = id === 'app' ? S.latest && S.installed && newer(S.latest.version, S.installed) : (S.exts[id] && (S.registry.find(y => y.id === id) || {}).version && newer(S.registry.find(y => y.id === id).version, S.exts[id].version)); toast(x ? 'An update is available.' : 'Up to date.'); }); }
  else if (a === 'ua') { t.disabled = true; run('updateAll').then(r => r && toast(r.updated && r.updated.length ? 'Updated ' + r.updated.join(', ') + '. Restart nvSE to load them.' : 'Everything is up to date.')); }
  else if (a === 'sub') run('submit').then(r => r && toast('Opening nvSE to submit your module or plugin.'));
  else if (a === 'url') L.openUrl(t.dataset.u);
});
$('#selfupd').onclick = () => run('selfUpdate');
$('#closeon').onchange = e => run('setCloseOnLaunch', e.target.checked);
L.onState(s => { S = s; render(); });
L.onProgress(p => { prog[p.id] = p; const host = document.querySelector(`[data-id="${p.id}"]`)?.closest('.card') || (p.id === 'app' ? document.querySelector('.card') : null); if (host) { host.querySelectorAll('.bar,.pt').forEach(x => x.remove()); host.querySelector('.ci').insertAdjacentHTML('beforeend', bar(p.id)); } });
async function autoUpdate() { if (S && S.self && S.self.latest) { await run('selfUpdate'); return; } const r = await run('updateAll'); if (r && r.updated && r.updated.length) toast('Updated ' + r.updated.join(', ') + '.'); }
run('status').then(() => run('check')).then(autoUpdate);
window.addEventListener('focus', () => run('status'));
