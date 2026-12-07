const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let S = null, tab = 'installed', prog = {}, M = null;
function toast(t, err) { const el = $('#toast'); el.textContent = t; el.className = err ? 'err' : ''; clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.add('hidden'), 4500); }
async function run(fn, ...a) { try { const r = await L[fn](...a); if (r && typeof r === 'object' && 'installDir' in r) { S = r; render(); } return r; } catch (e) { toast(e.message, true); render(); } }
const newer = (a, b) => { const pa = String(a).split('.').map(Number), pb = String(b || '0').split('.').map(Number); for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0); } return false; };
const mb = n => n >= 1073741824 ? (n / 1073741824).toFixed(2) + ' GB' : Math.max(0, n / 1048576).toFixed(n ? 1 : 0) + ' MB';
const ago = t => { if (!t) return 'Not checked yet'; const m = Math.round((Date.now() - t) / 60000); return 'Checked ' + (m < 1 ? 'just now' : m < 60 ? m + ' min ago' : new Date(t).toLocaleString()); };
function progHtml() {
  const rows = ['app', 'modify', ...Object.keys(prog).filter(k => k !== 'app' && k !== 'modify')].map(k => prog[k]).filter(p => p && p.text);
  if (!rows.length) return '';
  return `<div class="prog">${rows.map(p => `<div class="pl">${esc(p.text)}</div><div class="bar"><i style="width:${Math.round((p.pct || 0) * 100)}%"></i></div>`).join('')}</div>`;
}
const isInst = () => !!(S.exts && S.installed && S.size > 0);
const dstr = d => d ? new Date(d).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '';
const relOf = v => (S.releases || []).find(r => r.version === v);
function card(installedTab) {
  const inst = isInst() ? S.installed : null, lat = S.latest, upd = inst && lat && newer(lat.version, inst);
  if (installedTab && !inst) return `<div class="empty">nvSE isn't installed yet. Open the Available tab to install it.</div>`;
  if (!installedTab && inst) return `<div class="empty">All products are installed.</div>`;
  const cur = inst && relOf(inst);
  const info = installedTab
    ? `<div class="iv">${cur ? esc(dstr(cur.date)) + ' release ' : 'nvSE '}(${esc(inst)})</div>${upd ? `<div class="iu"><img src="wow/icons/info.png">Update available${S.pending ? ' (downloaded, ready to install)' : ''}</div><div class="iv">${esc(dstr(lat.date))} release (${esc(lat.version)}) &nbsp;<a href="#" data-a="notes">View details</a></div>` : `<div class="iv ok">Up to date</div>`}`
    : `<div class="iv">${lat ? esc(dstr(lat.date)) + ' release (' + esc(lat.version) + ') &nbsp;<a href="#" data-a="notes">View details</a>' : 'Looking for the latest release...'}</div>`;
  const busy = !!(prog.app && prog.app.text);
  const acts = installedTab
    ? `${upd ? `<button class="b" data-a="update" ${busy ? 'disabled' : ''}>Update</button>` : ''}<button class="b p" data-a="launch">Launch</button>`
    : `<button class="b p" data-a="modify">Install</button>`;
  return `<div class="card gold" data-ctx="${installedTab ? 'inst' : 'avail'}" title="Right-click for more options"><div class="in"><img class="ai" src="icon.png"><div class="ci"><div class="cn">nvSE</div>${info}<div class="cd">The World of Warcraft addon studio with the frame designer, Lua editor, Run mode, Git and GitHub.</div>${installedTab ? `<div class="path">${esc(S.installDir)} &nbsp;·&nbsp; ${mb(S.size)}</div><div class="ck"><a href="#" data-a="ck">Check for updates</a> &nbsp;·&nbsp; ${esc(ago((S.checks || {}).app))}</div>` : ''}${progHtml()}</div><div class="ca">${acts}</div></div></div>`;
}
function news() {
  const n = S.news || [];
  return n.length ? n.map(x => `<div class="nw" data-a="url" data-u="${esc(x.url)}"><div class="nt">${esc(x.title)}</div><div class="nd">${esc(x.date ? new Date(x.date).toLocaleDateString() : '')}</div><div class="nb">${esc((x.body || '').replace(/[#*`>]/g, '').trim())}</div></div>`).join('') : '<div class="nb" style="padding:10px 4px">No news yet.</div>';
}
function acct() {
  const a = S.account;
  $('#acct').innerHTML = a ? `<img src="${esc(a.avatar)}"><span class="an">${esc(a.name || a.login)}</span>` : `<button class="b" data-a="signin">Sign in with GitHub</button>`;
  $('#acct').dataset.a = a ? 'acctmenu' : '';
}
function render() {
  if (!S) return;
  document.querySelectorAll('#tabs .tab').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  $('#body').innerHTML = card(tab === 'installed') + extList();
  $('#news').innerHTML = news();
  $('#closeon').checked = !!S.autoLaunch;
  $('#chk').textContent = S.checked ? 'Last checked ' + new Date(S.checked).toLocaleTimeString() + '. Checks every 30 minutes.' : 'Checking for updates...';
  const su = $('#selfupd'); su.classList.toggle('hidden', !S.self.latest); su.textContent = 'Update launcher to ' + (S.self.latest || '');
  acct();
  if (M) renderModify();
}

function items() {
  const reg = S.registry || [], ins = S.exts || {};
  return [...new Set([...reg.map(r => r.id), ...Object.keys(ins)])].map(id => { const r = reg.find(x => x.id === id) || {}, i = ins[id]; return { id, r, i, name: r.name || (i && i.name) || id, type: r.type || (i && i.type) || 'plugin', desc: r.description || (i && i.description) || '', size: r.size || 0 }; });
}
function extList() {
  if (tab !== 'installed' || !isInst()) return '';
  const l = items().filter(x => x.i);
  return `<div class="exl"><div class="exh">Modules and plugins<button class="b" data-a="mext">Manage</button></div>${l.length ? l.map(x => `<div class="exr">${icon(x)}<div class="exn">${esc(x.name)}<span class="tag ${x.i.disabled ? 'off' : 'on'}">${x.i.disabled ? 'Disabled' : esc(x.type === 'module' ? 'Module' : 'Plugin') + ' ' + esc(x.i.version)}</span><div class="exd">${esc(x.desc)}</div></div></div>`).join('') : '<div class="exd">No modules or plugins installed yet. Press Manage to add some.</div>'}</div>`;
}
function openModify(t) { M = { tab: t || 'workloads', sel: new Set(Object.keys(S.exts || {})), q: '' }; $('#modify').classList.remove('hidden'); renderModify(); }
const ICONS = ['gist', 'icon-browser', 'live-sync', 'localization-manager', 'lua-error-log', 'lua-snippets', 'savedvariables-viewer', 'slash-command-builder', 'template-packs', 'wow-color-codes'];
function icon(x) { return `<img class="ei" src="${esc(x.r.icon || 'wow/icons/' + (ICONS.includes(x.id) ? x.id : 'default') + '.png')}">`; }
function renderModify() {
  const inst = isInst(), all = items(), ins = S.exts || {};
  const add = all.filter(x => M.sel.has(x.id) && !ins[x.id]), rm = all.filter(x => !M.sel.has(x.id) && ins[x.id]), keep = all.filter(x => M.sel.has(x.id) && ins[x.id]);
  const box = (x, cls) => `<div class="${cls}${M.sel.has(x.id) ? ' on' : ''}" data-a="sel" data-id="${esc(x.id)}">${icon(x)}<div style="flex:1;min-width:0"><div class="wn">${esc(x.name)}${ins[x.id] ? `<span class="tag ${ins[x.id].disabled ? 'off' : 'on'}">${ins[x.id].disabled ? 'Disabled' : 'Installed ' + esc(ins[x.id].version)}</span>` : ''}</div><div class="wd">${esc(x.desc)}</div></div>${ins[x.id] && cls === 'cr' ? `<a href="#" data-a="xt" data-id="${esc(x.id)}">${ins[x.id].disabled ? 'Enable' : 'Disable'}</a>` : ''}<label class="cb"><input type="checkbox" ${M.sel.has(x.id) ? 'checked' : ''}><i></i></label></div>`;
  let left;
  if (M.tab === 'workloads') {
    const w = all.filter(x => x.type === 'module');
    left = `<div class="sec">nvSE core</div><div class="wl"><div class="wk on"><img class="ei" src="icon.png"><div style="flex:1"><div class="wn">nvSE</div><div class="wd">Frame designer, Lua editor, Run mode, Git and GitHub. Always installed.</div></div><label class="cb"><input type="checkbox" checked disabled><i></i></label></div></div><div class="sec" style="margin-top:18px">Modules</div>${w.length ? `<div class="wl">${w.map(x => box(x, 'wk')).join('')}</div>` : '<div class="wd">No modules are published yet.</div>'}`;
  } else if (M.tab === 'components') {
    const q = M.q.toLowerCase(), c = all.filter(x => !q || (x.name + ' ' + x.desc + ' ' + (x.r.author || '')).toLowerCase().includes(q));
    left = `<div style="display:flex;gap:10px;margin-bottom:10px"><input class="tx" id="mq" placeholder="Search components" value="${esc(M.q)}" style="flex:1"><button class="b" data-a="extdir">Open folder</button><button class="b" data-a="sub">Submit yours</button></div>${['module', 'plugin'].map(t => { const l = c.filter(x => x.type === t); return l.length ? `<div class="sec">${t === 'module' ? 'Modules' : 'Plugins'}</div>${l.map(x => box(x, 'cr')).join('')}` : ''; }).join('') || '<div class="wd">Nothing matches.</div>'}`;
  } else {
    left = `<div class="loc"><div class="ll">nvSE</div><div class="lr"><input class="tx" readonly value="${esc(S.installDir)}">${inst ? '' : `<button class="b" data-a="pick">Change...</button>`}</div><div class="lh">${inst ? 'nvSE is installed here. To move it, uninstall it and install it again in another folder.' : 'Pick the folder nvSE is installed into.'}</div></div><div class="loc"><div class="ll">Data, settings, extensions and downloads</div><div class="lr"><input class="tx" readonly value="${esc(S.dataDir)}"><button class="b" data-a="opendata">Open</button></div><div class="lh">Kept next to the launcher, in the folder chosen when the launcher was installed.</div></div>`;
  }
  const total = (inst ? 0 : ((S.latest && S.latest.size) || 0) * 2.6) + add.reduce((n, x) => n + x.size, 0);
  const busy = !!(prog.app && prog.app.text) || !!(prog.modify && prog.modify.text);
  $('#modify').innerHTML = `<div class="mtabs">${[['workloads', 'Workloads'], ['components', 'Individual components'], ['locations', 'Installation locations']].map(([k, l]) => `<button class="tab${M.tab === k ? ' on' : ''}" data-mt="${k}"><span>${l}</span></button>`).join('')}</div>
  <div class="mh"><div class="mt">${inst ? 'Modifying' : 'Installing'} — nvSE ${esc((S.latest && S.latest.version) || S.installed || '')}</div><span class="sub">${esc(S.installDir)}</span></div>
  <div class="mbody"><div class="mleft gold"><div class="in parch">${left}</div></div><div class="mright frame det"><div class="rh">Installation details</div>
  <div class="dh">nvSE core</div><div class="di${inst ? '' : ' ad'}">nvSE ${esc((S.latest && S.latest.version) || '')}${inst ? ' (installed)' : ''}</div>
  ${add.length ? `<div class="dh">Adding</div>${add.map(x => `<div class="di ad">${esc(x.name)}</div>`).join('')}` : ''}
  ${rm.length ? `<div class="dh">Removing</div>${rm.map(x => `<div class="di rm">${esc(x.name)}</div>`).join('')}` : ''}
  ${keep.length ? `<div class="dh">Installed</div>${keep.map(x => `<div class="di">${esc(x.name)}</div>`).join('')}` : ''}
  ${progHtml().replace('class="prog"', 'class="prog" style="color:#e8dcc0"')}</div></div>
  <div class="mfoot"><div class="fl">Location<br>${esc(S.installDir)}</div><div class="fs">Total space required ${mb(total)}</div><button class="b" data-a="mclose">Close</button><button class="b p" data-a="mgo" ${busy ? 'disabled' : ''}>${inst ? 'Modify' : 'Install'}</button></div>`;
  const mq = $('#mq'); if (mq) { mq.oninput = () => { M.q = mq.value; const p = mq.selectionStart; renderModify(); const n = $('#mq'); n.focus(); n.setSelectionRange(p, p); }; }
}

function ctxMenu(kind, x, y) {
  document.querySelectorAll('.mm').forEach(m => m.remove());
  const inst = kind === 'inst', upd = inst && S.latest && newer(S.latest.version, S.installed);
  const prev = inst && (S.releases || []).some(r => newer(S.installed, r.version));
  const it = inst
    ? [['modify', 'Modify'], upd && ['update', 'Update'], upd && !S.pending && ['dlupd', 'Download, then update'], '-', ['launch', 'Launch'], ['open', 'Open install folder'], ['check', 'Check for updates'], ['notes', 'View release notes'], '-', ['repair', 'Repair'], prev && ['rollback', 'Rollback to previous version'], ['uninstall', 'Uninstall'], '-', ['import', 'Import configuration'], ['export', 'Export configuration'], ['updset', 'Update settings']]
    : [['modify', 'Install'], ['import', 'Import configuration'], ['notes', 'View release notes'], ['updset', 'Update settings']];
  const m = document.createElement('div'); m.className = 'mm ctx';
  m.innerHTML = it.filter(Boolean).map(v => v === '-' ? '<hr>' : `<div data-m="${v[0]}">${v[1]}</div>`).join('');
  document.body.appendChild(m);
  m.style.left = Math.min(x, innerWidth - m.offsetWidth - 6) + 'px'; m.style.top = Math.min(y, innerHeight - m.offsetHeight - 6) + 'px';
  m.onclick = e => { const k = e.target.dataset.m; if (!k) return; m.remove(); menuAction(k); };
  setTimeout(() => document.addEventListener('mousedown', function off(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('mousedown', off); } }), 0);
}
async function menuAction(k) {
  if (k === 'modify') openModify();
  else if (k === 'update') { const r = await run('installApp'); if (r) toast('nvSE ' + S.installed + ' is installed.'); }
  else if (k === 'dlupd') { const r = await run('downloadUpdate'); if (r) toast('nvSE ' + S.latest.version + ' is downloaded. Choose Update to install it.'); }
  else if (k === 'launch') run('updateAll').then(() => run('launch'));
  else if (k === 'open') L.openDir();
  else if (k === 'check') { const r = await run('checkItem', 'app'); if (r) toast(S.latest && S.installed && newer(S.latest.version, S.installed) ? 'An update is available.' : 'Up to date.'); }
  else if (k === 'notes') L.releaseNotes();
  else if (k === 'repair') { const r = await run('repair'); if (r) toast('nvSE was repaired.'); }
  else if (k === 'rollback') { if (!confirm('Roll nvSE back to the previous version? Automatic updates skip ' + S.latest.version + ' until a newer version comes out.')) return; const r = await run('rollback'); if (r) toast('nvSE was rolled back to ' + S.installed + '.'); }
  else if (k === 'uninstall') { if (confirm('Uninstall nvSE? Your projects and settings are kept.')) { const r = await run('uninstallApp'); if (r) { tab = 'available'; render(); toast('nvSE was uninstalled.'); } } }
  else if (k === 'export') { const f = await run('exportConfig'); if (f) toast('Configuration saved to ' + f); }
  else if (k === 'import') { const c = await run('importConfig'); if (!c) return; await run('status'); openModify(); M.sel = new Set(c.sel); renderModify(); toast('Configuration loaded. Review it and press ' + (isInst() ? 'Modify' : 'Install') + '.'); }
  else if (k === 'updset') updSettings();
}
function updSettings() {
  const u = S.update || { mode: 'auto' }, md = $('#modal');
  const opt = (v, l, d) => `<label class="rd"><input type="radio" name="um" value="${v}" ${u.mode === v ? 'checked' : ''}><i></i><div><div class="rl">${l}</div><div class="rdd">${d}</div></div></label>`;
  md.innerHTML = `<div class="wf mdl"><div class="wf-t">Update settings</div><button class="wf-x" data-a="mdclose" title="Close"></button>${opt('auto', 'Install updates automatically', 'Updates are downloaded and installed when the launcher starts and before nvSE opens.')}${opt('download', 'Download updates, then install when I choose', 'Updates are downloaded in the background. Pick Update to install them.')}${opt('manual', 'Don\u2019t download updates automatically', 'Updates are only listed. Pick Update or Download, then update yourself.')}<label class="cb" style="margin-top:10px"><input type="checkbox" id="uclose" ${S.autoLaunch ? 'checked' : ''}><i></i>Close the launcher when nvSE opens</label><div class="row"><button class="b p" data-a="usave">OK</button><button class="b" data-a="mdclose">Cancel</button></div></div>`;
  md.classList.remove('hidden');
}
function fbkMenu() {
  document.querySelectorAll('.mm').forEach(m => m.remove());
  const b = $('#fbk').getBoundingClientRect(), m = document.createElement('div'); m.className = 'mm ctx';
  m.innerHTML = `<div data-m="problem"><img src="wow/icons/bug.png">Report a problem</div><div data-m="suggestion"><img src="wow/icons/suggestion.png">Provide a suggestion</div>`;
  document.body.appendChild(m); m.style.left = Math.min(b.left, innerWidth - m.offsetWidth - 6) + 'px'; m.style.top = b.bottom + 4 + 'px';
  m.onclick = e => { const d = e.target.closest('[data-m]'); if (!d) return; m.remove(); openReport(d.dataset.m); };
  setTimeout(() => document.addEventListener('mousedown', function off(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('mousedown', off); } }), 0);
}
function acctMenu() {
  document.querySelectorAll('.mm').forEach(m => m.remove());
  const m = document.createElement('div'); m.className = 'mm'; m.style.top = '38px';
  m.innerHTML = `<div data-m="gh">Open my GitHub profile</div><div data-m="out">Sign out</div>`;
  $('#acct').appendChild(m);
  m.onclick = e => { e.stopPropagation(); const k = e.target.dataset.m; m.remove(); if (k === 'gh') L.openUrl('https://github.com/' + S.account.login); if (k === 'out') run('signOut'); };
  setTimeout(() => document.addEventListener('click', function off(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('click', off); } }), 0);
}
async function signIn() {
  let d; try { d = await L.signIn(); } catch (e) { toast(e.message, true); return; }
  const md = $('#modal');
  md.innerHTML = `<div class="wf mdl"><div class="wf-t">Sign in with GitHub</div><button class="wf-x" data-a="sicancel" title="Close"></button><p>Enter this code on GitHub to sign in to the launcher and nvSE.</p><div class="code">${esc(d.code)}</div><div class="row"><button class="b p" data-a="url" data-u="${esc(d.url)}">Open GitHub</button><button class="b" data-a="sicancel">Cancel</button></div></div>`;
  md.classList.remove('hidden');
  L.openUrl(d.url);
  try { await L.signInWait(); md.classList.add('hidden'); await run('status'); toast('Signed in as ' + (S.account ? S.account.name || S.account.login : '') + '.'); }
  catch (e) { md.classList.add('hidden'); if (!/cancel/i.test(e.message)) toast(e.message, true); }
}
document.addEventListener('contextmenu', e => { const c = e.target.closest('[data-ctx]'); if (!c) return; e.preventDefault(); ctxMenu(c.dataset.ctx, e.clientX, e.clientY); });
document.addEventListener('click', e => {
  const mt = e.target.closest('[data-mt]'); if (mt) { M.tab = mt.dataset.mt; renderModify(); return; }
  const t = e.target.closest('[data-a],[data-t],[data-w]'); if (!t) return;
  if (t.dataset.t) { tab = t.dataset.t; render(); return; }
  if (t.dataset.w) { L.winCtl(t.dataset.w); return; }
  e.preventDefault();
  const a = t.dataset.a, id = t.dataset.id;
  if (a === 'update') { t.disabled = true; run('installApp').then(r => r && toast('nvSE ' + S.installed + ' is installed.')); }
  else if (a === 'launch') doLaunch(t);
  else if (a === 'modify') openModify();
  else if (a === 'mext') openModify('components');
  else if (a === 'notes') L.releaseNotes();
  else if (a === 'fbk') fbkMenu();
  else if (a === 'mdclose') $('#modal').classList.add('hidden');
  else if (a === 'usave') { const v = (document.querySelector('input[name="um"]:checked') || {}).value || 'auto'; const c = $('#uclose').checked; $('#modal').classList.add('hidden'); run('setUpdate', { mode: v, skip: null }).then(() => run('setCloseOnLaunch', c)).then(r => r && toast('Update settings saved.')); }
  else if (a === 'acctmenu') acctMenu();
  else if (a === 'signin') signIn();
  else if (a === 'sicancel') { L.signInCancel(); $('#modal').classList.add('hidden'); }
  else if (a === 'pick') run('pickDir');
  else if (a === 'opendata') L.openData();
  else if (a === 'sel') { if (e.target.closest('[data-a="xt"]')) return; M.sel.has(id) ? M.sel.delete(id) : M.sel.add(id); renderModify(); }
  else if (a === 'xt') run('toggleExt', id);
  else if (a === 'extdir') L.openExtDir();
  else if (a === 'sub') run('submit').then(r => r && toast('Opening nvSE to submit your module or plugin.'));
  else if (a === 'mclose') { M = null; $('#modify').classList.add('hidden'); }
  else if (a === 'mgo') { const was = isInst(); t.disabled = true; run('modify', [...M.sel]).then(r => { if (!r) return; M = null; $('#modify').classList.add('hidden'); tab = 'installed'; render(); toast(was ? 'nvSE was modified.' : 'nvSE is installed. Press Launch to open it.'); }); }
  else if (a === 'ck') { t.textContent = 'Checking...'; run('checkItem', 'app').then(r => r && toast(S.latest && S.installed && newer(S.latest.version, S.installed) ? 'An update is available.' : 'Up to date.')); }
  else if (a === 'url') L.openUrl(t.dataset.u);
});
$('#selfupd').onclick = () => run('selfUpdate');
$('#closeon').onchange = e => run('setCloseOnLaunch', e.target.checked);
L.onState(s => { S = s; render(); });
L.onProgress(p => { prog[p.id] = p; if (M) renderModify(); else $('#body').innerHTML = card(tab === 'installed'); });
async function autoUpdate() { const self = S && S.self && S.self.latest; if (!(S && S.update && S.update.mode === 'manual')) { const r = await run('updateAll'); if (r && r.updated && r.updated.length && !self) toast('Updated ' + r.updated.join(', ') + '.'); } if (self) await run('selfUpdate'); }
run('status').then(() => { if (!isInst()) tab = 'available'; render(); if (pendTab) { const t = pendTab; pendTab = null; doTab(t); } }).then(() => run('check')).then(autoUpdate);
window.addEventListener('focus', () => { if (!M) run('status'); });
let pendTab = null;
function doTab(t) { if (!S) { pendTab = t; return; } if (t === 'installed' || t === 'available') { tab = t; render(); } else if (t === 'components' || t === 'workloads') openModify(t); }
// opening nvSE directly (taskbar pin, shortcut) hands off to the launcher, which updates and opens it
let launching = false;
function doLaunch(btn) {
  if (launching) return; launching = true;
  if (btn) btn.disabled = true;
  run('updateAll').then(() => run('launch')).finally(() => { launching = false; if (btn) btn.disabled = false; });
}
L.onCmd(c => { if (c.launch) doLaunch(document.querySelector('[data-a="launch"]')); else if (c.report) { if (typeof openReport === 'function') openReport(c.report); } else if (c.tab) doTab(c.tab); });
