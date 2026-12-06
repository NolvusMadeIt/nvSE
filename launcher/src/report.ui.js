/* global L, S, $, esc, toast, signIn, run */
// Report a problem / Provide a suggestion wizard (3 steps, files a GitHub issue).
const RP_CATS = [['launcher', 'nvSE Launcher and installing'], ['app', 'Code editor'], ['app', 'Frame designer'], ['app', 'Run mode'], ['app', 'Git and GitHub'], ['app', 'Modules and plugins'], ['app', 'API reference and IntelliSense'], ['app', 'Themes and appearance'], ['app', 'Performance'], ['app', 'Other']];
const RP_IMPACT = ["I'm unable to use this version", "It's more difficult to complete my work", 'It bothers me. A fix would be nice', 'Other'];
let R = null;
async function openReport(kind) {
  const shot = await L.rpShot().catch(() => null);
  R = { kind, step: 1, category: '', desc: '', impact: '', upgraded: false, results: [], title: '', shot, shotOrig: shot, useShot: true, cropping: false, logs: true, logList: [], files: [], images: [], busy: '' };
  L.rpLogs().then(l => { if (R) { R.logList = l; if (R.step === 3) rpRender(); } }).catch(() => {});
  $('#report').classList.remove('hidden'); rpRender();
}
const rpProb = () => R.kind === 'problem';
const rpTitle = d => { const t = String(d).replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/[#*_`>[\]()]/g, '').replace(/\s+/g, ' ').trim(); const s = (t.match(/^.{10,}?[.!?](\s|$)/) || [t])[0].trim(); return s.length > 90 ? s.slice(0, 87).replace(/\s\S*$/, '') + '...' : s; };
function rpSteps() {
  const n = [rpProb() ? 'Enter your problem' : 'Enter your suggestion', 'Recommended solution', rpProb() ? 'Submit a ticket' : 'Submit your suggestion'];
  return `<div class="rp-steps">${n.map((t, i) => `<div class="rp-st${R.step === i + 1 ? ' on' : R.step > i + 1 ? ' done' : ''}"><b>${i + 1}</b>${t}</div>`).join('')}</div>`;
}
const rpCatSel = () => `<select id="rp-cat" class="sel"><option value="">Select a category</option>${RP_CATS.map(c => `<option${R.category === c[1] ? ' selected' : ''}>${esc(c[1])}</option>`).join('')}</select>`;
const rpImpSel = () => `<select id="rp-imp" class="sel"><option value="">Select the impact</option>${RP_IMPACT.map(c => `<option${R.impact === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>`;
const RP_TB = [['b', 'Bold', '**', '**'], ['i', 'Italic', '_', '_'], ['code', 'Code', '`', '`'], ['link', 'Link', '[', '](https://)'], ['quote', 'Quote', '> ', ''], ['img', 'Add an image'], ['att', 'Attach a file'], ['at', 'Mention someone', '@', ''], ['ul', 'Bulleted list', '- ', ''], ['ol', 'Numbered list', '1. ', ''], ['h3', 'Heading', '### ', '']];
const RP_TBL = { b: '<b>B</b>', i: '<i>I</i>', code: '&lt;/&gt;', link: '&#128279;', quote: '&#10077;', img: '&#128444;', att: '&#128206;', at: '@', ul: '&#8226;&#8801;', ol: '1&#8801;', h3: 'H3' };
const rpEditor = () => `<div class="rp-ed"><div class="rp-tb">${RP_TB.map(t => `<button data-rt="${t[0]}" title="${t[1]}">${RP_TBL[t[0]]}</button>`).join('')}</div><textarea id="rp-desc" placeholder="${rpProb() ? 'Tell us what happened, what you expected, and the steps to make it happen again.' : 'Tell us your idea and how it would help you.'}">${esc(R.desc)}</textarea>${R.images.length ? `<div class="rp-ims">${R.images.map((m, i) => `<span>${esc(m.name)} <a href="#" data-rx="img" data-i="${i}">&#10005;</a></span>`).join('')}</div>` : ''}</div>`;
function rpBody() {
  if (R.done) return `<div class="rp-done"><img src="wow/icons/${rpProb() ? 'bug' : 'suggestion'}.png"><h2>Thank you!</h2><p>Your ${rpProb() ? 'ticket' : 'suggestion'} #${R.done.number} was submitted to ${esc(R.done.repo)}. You'll get GitHub notifications when someone replies.</p><div class="row"><button class="b p" data-ra="open" data-u="${esc(R.done.url)}">View on GitHub</button><button class="b" data-ra="close">Close</button></div></div>`;
  if (R.step === 1) return `<div class="rp-f"><label>Category <i class="req">*</i></label>${rpCatSel()}</div>
    <div class="rp-f"><label>${rpProb() ? 'Describe the problem' : 'Describe your suggestion'} <i class="req">*</i></label>${rpEditor()}</div>
    ${rpProb() ? `<div class="rp-f"><label>Impact <i class="req">*</i></label>${rpImpSel()}</div><label class="cb rp-up"><input type="checkbox" id="rp-upg" ${R.upgraded ? 'checked' : ''}><i></i>This problem started after upgrading to a new version</label>` : ''}
    <div class="rp-note">Your title will be generated automatically from what you write. You can change it before you submit.</div>
    <div class="rp-foot"><button class="b" data-ra="close">Cancel</button><button class="b p" data-ra="search" ${R.busy ? 'disabled' : ''}>${R.busy === 'search' ? 'Searching...' : 'Search'}</button></div>`;
  if (R.step === 2) {
    const st = x => x.state === 'open' ? `<span class="rp-badge open">${x.suggestion ? 'Under consideration' : 'Open'}</span>` : x.reason === 'not_planned' ? '<span class="rp-badge np">Closed, not planned</span>' : `<span class="rp-badge fx">${x.suggestion ? 'Completed' : 'Fixed'}</span>`;
    return `<h3 class="rp-h">${rpProb() ? 'Solutions and similar tickets' : 'Similar suggestions'}</h3><p class="rp-p">${rpProb() ? 'Someone may have reported this already. If one of these matches your problem, upvote it instead of filing a new ticket. Upvotes help us decide what to fix first, and you\u2019ll be notified when it changes.' : 'Someone may have suggested this already. If one of these matches your idea, upvote it so we know more people want it.'}</p>
    <div class="rp-list">${R.results.length ? R.results.map((x, i) => `<div class="rp-it">${st(x)}<div class="rp-it-t"><a href="#" data-ra="open" data-u="${esc(x.url)}">${esc(x.title)}</a></div><div class="rp-it-b">${esc(x.body)}</div><div class="rp-it-m"><button class="rp-vote${x.voted ? ' on' : ''}" data-ra="vote" data-i="${i}" title="Upvote">&#9650; ${x.votes}</button><span>&#128172; ${x.comments}</span><span>${esc(x.repo.split('/')[1])} #${x.number}</span>${x.labels.map(l => `<span class="rp-tag">${esc(l)}</span>`).join('')}<a href="#" data-ra="open" data-u="${esc(x.url)}" class="rp-go">Go to details and discussion</a></div></div>`).join('') : `<div class="rp-p">No similar ${rpProb() ? 'tickets' : 'suggestions'} were found.</div>`}</div>
    <div class="rp-foot"><button class="b" data-ra="back">Back</button><button class="b p" data-ra="next">${rpProb() ? 'Can\u2019t find the solution' : 'My suggestion is new'}</button></div>`;
  }
  const size = n => n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  return `<div class="rp-f"><label>Title <i class="req">*</i></label><input id="rp-title" class="sel" value="${esc(R.title)}"></div>
    <div class="rp-f"><label>Category <i class="req">*</i></label>${rpCatSel()}</div>
    <div class="rp-f"><label>${rpProb() ? 'Describe the problem' : 'Describe your suggestion'} <i class="req">*</i></label>${rpEditor()}</div>
    ${rpProb() ? `<div class="rp-f"><label>Impact <i class="req">*</i></label>${rpImpSel()}</div><label class="cb rp-up"><input type="checkbox" id="rp-upg" ${R.upgraded ? 'checked' : ''}><i></i>This problem started after upgrading to a new version</label>` : ''}
    <div class="rp-sec"><label class="cb"><input type="checkbox" id="rp-useshot" ${R.useShot ? 'checked' : ''}><i></i>Include screenshot</label>
      ${R.useShot && R.shot ? `<div class="rp-shot${R.cropping ? ' crop' : ''}"><img id="rp-img" src="${R.shot}" draggable="false">${R.cropping ? '<div id="rp-sel"></div>' : ''}</div><div class="rp-shb">${R.cropping ? '<span class="rp-p">Drag over the part to keep.</span><button class="b" data-ra="cropcancel">Cancel</button>' : '<button class="b" data-ra="crop">Crop screenshot</button><button class="b" data-ra="retake">Retake</button>'}<button class="b" data-ra="good">It\u2019s good</button></div>` : ''}</div>
    <div class="rp-sec"><div class="rp-lab">Additional attachments</div>
      <label class="cb"><input type="checkbox" id="rp-logs" ${R.logs ? 'checked' : ''}><i></i>System logs</label>${R.logs ? `<div class="rp-files">${R.logList.map(f => `<div>${esc(f.name)} <span>${size(f.size)}</span></div>`).join('')}</div>` : ''}
      <div class="rp-files">${R.files.map((f, i) => `<div>${esc(f.name)} <span>${size(f.size)}</span> <a href="#" data-rx="file" data-i="${i}">Remove</a></div>`).join('')}</div>
      <button class="b" data-ra="attach">Attach more files</button></div>
    <details class="rp-data"><summary>Data we collect</summary><p>Your ticket is posted publicly on GitHub under your GitHub account. The screenshot, system logs and files you attach are uploaded to a secret gist in your own GitHub account and linked from the ticket, so anyone with the link can see them. System logs include your nvSE and launcher versions, Windows version, memory size, language and the modules and plugins you have installed. Nothing is collected unless you submit.</p></details>
    <div class="rp-foot"><button class="b" data-ra="back">Back</button>${S.account ? `<button class="b p" data-ra="submit" ${R.busy ? 'disabled' : ''}>${R.busy === 'submit' ? 'Submitting...' : 'Submit'}</button>` : '<button class="b p" data-ra="signin">Sign in with GitHub to submit</button>'}</div>`;
}
function rpRender() {
  if (!R) return;
  const box = $('#report'), sc = box.querySelector('.rp-b') ? box.querySelector('.rp-b').scrollTop : 0;
  box.innerHTML = `<div class="rp frame"><div class="rp-hd"><img src="wow/icons/${rpProb() ? 'bug' : 'suggestion'}.png"><h2>${rpProb() ? 'Report a problem' : 'Provide a suggestion'}</h2><button class="wc x" data-ra="close" title="Close"></button></div>${R.done ? '' : rpSteps()}<div class="rp-b">${rpBody()}</div></div>`;
  box.querySelector('.rp-b').scrollTop = sc;
  rpBind();
}
function rpSync() {
  const v = id => { const e = document.getElementById(id); return e ? (e.type === 'checkbox' ? e.checked : e.value) : undefined; };
  if (v('rp-cat') !== undefined) R.category = v('rp-cat');
  if (v('rp-desc') !== undefined) R.desc = v('rp-desc');
  if (v('rp-imp') !== undefined) R.impact = v('rp-imp');
  if (v('rp-upg') !== undefined) R.upgraded = v('rp-upg');
  if (v('rp-title') !== undefined) R.title = v('rp-title');
}
function rpBind() {
  const ta = $('#rp-desc'); if (ta) ta.oninput = () => { R.desc = ta.value; };
  for (const id of ['rp-cat', 'rp-imp', 'rp-upg', 'rp-title']) { const e = document.getElementById(id); if (e) e.onchange = rpSync; }
  const us = $('#rp-useshot'); if (us) us.onchange = () => { rpSync(); R.useShot = us.checked; rpRender(); };
  const lg = $('#rp-logs'); if (lg) lg.onchange = () => { rpSync(); R.logs = lg.checked; rpRender(); };
  if (R.cropping) rpCropBind();
}
function rpInsert(a, b) {
  const ta = $('#rp-desc'); if (!ta) return;
  const s = ta.selectionStart, e = ta.selectionEnd, sel = ta.value.slice(s, e);
  ta.value = ta.value.slice(0, s) + a + sel + b + ta.value.slice(e); R.desc = ta.value;
  ta.focus(); ta.setSelectionRange(s + a.length, s + a.length + sel.length);
}
function rpCropBind() {
  const img = $('#rp-img'), sel = $('#rp-sel'), wrap = img.parentElement; let st = null;
  wrap.onmousedown = e => { const r = img.getBoundingClientRect(); st = { x: e.clientX - r.left, y: e.clientY - r.top, r }; Object.assign(sel.style, { left: st.x + 'px', top: st.y + 'px', width: 0, height: 0, display: 'block' }); };
  wrap.onmousemove = e => { if (!st) return; const x = Math.max(0, Math.min(e.clientX - st.r.left, st.r.width)), y = Math.max(0, Math.min(e.clientY - st.r.top, st.r.height)); Object.assign(sel.style, { left: Math.min(x, st.x) + 'px', top: Math.min(y, st.y) + 'px', width: Math.abs(x - st.x) + 'px', height: Math.abs(y - st.y) + 'px' }); };
  wrap.onmouseup = () => { st = null; };
}
function rpApplyCrop() {
  const img = $('#rp-img'), sel = $('#rp-sel');
  if (!sel || !sel.offsetWidth || sel.offsetWidth < 8 || sel.offsetHeight < 8) return Promise.resolve();
  const k = img.naturalWidth / img.clientWidth, c = document.createElement('canvas');
  c.width = Math.round(sel.offsetWidth * k); c.height = Math.round(sel.offsetHeight * k);
  c.getContext('2d').drawImage(img, sel.offsetLeft * k, sel.offsetTop * k, c.width, c.height, 0, 0, c.width, c.height);
  R.shot = c.toDataURL('image/png'); return Promise.resolve();
}
document.addEventListener('click', async e => {
  if (!R) return;
  const rx = e.target.closest('[data-rx]'); if (rx) { e.preventDefault(); rpSync(); const i = +rx.dataset.i; if (rx.dataset.rx === 'file') R.files.splice(i, 1); else { const m = R.images.splice(i, 1)[0]; R.desc = R.desc.split(`![${m.name}](attachment:${m.name})`).join(''); } rpRender(); return; }
  const tb = e.target.closest('[data-rt]');
  if (tb) {
    e.preventDefault(); const t = RP_TB.find(x => x[0] === tb.dataset.rt);
    if (t[0] === 'img') { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/gif,image/webp'; inp.onchange = () => { const f = inp.files[0]; if (!f) return; if (f.size > 10485760) { toast('Images must be under 10 MB.', true); return; } const fr = new FileReader(); fr.onload = () => { rpSync(); let n = f.name.replace(/[^\w.-]/g, '_'); while (R.images.some(m => m.name === n)) n = '1' + n; R.images.push({ name: n, data: fr.result }); rpInsert(`![${n}](attachment:${n})`, ''); rpSync(); rpRender(); }; fr.readAsDataURL(f); }; inp.click(); }
    else if (t[0] === 'att') { rpSync(); const f = await L.rpFiles(); R.files.push(...f); rpRender(); }
    else if (['quote', 'ul', 'ol', 'h3'].includes(t[0])) { const ta = $('#rp-desc'); const s = ta.selectionStart; const ls = ta.value.lastIndexOf('\n', s - 1) + 1; ta.setSelectionRange(ls, ls); rpInsert(t[2], ''); }
    else rpInsert(t[2], t[3]);
    return;
  }
  const b = e.target.closest('[data-ra]'); if (!b) return;
  e.preventDefault(); rpSync();
  const a = b.dataset.ra;
  if (a === 'close') { R = null; $('#report').classList.add('hidden'); $('#report').innerHTML = ''; }
  else if (a === 'open') L.openUrl(b.dataset.u);
  else if (a === 'back') { R.step--; R.cropping = false; rpRender(); }
  else if (a === 'search') {
    if (!R.category) return toast('Pick a category.', true);
    if (R.desc.trim().length < 10) return toast('Describe it in a few words first.', true);
    if (rpProb() && !R.impact) return toast('Pick the impact.', true);
    R.busy = 'search'; rpRender();
    try { R.results = await L.rpSearch(R.category + ' ' + R.desc, R.kind); } catch (er) { toast(er.message, true); R.results = []; }
    R.busy = ''; if (!R.title) R.title = rpTitle(R.desc); R.step = 2; rpRender();
  }
  else if (a === 'next') { if (!R.title) R.title = rpTitle(R.desc); R.step = 3; rpRender(); }
  else if (a === 'vote') {
    const x = R.results[+b.dataset.i]; if (x.voted) return;
    if (!S.account) { toast('Sign in with GitHub to upvote.', true); return; }
    try { await L.rpVote(x.repo, x.number); x.voted = true; x.votes++; rpRender(); toast('Upvoted. You\u2019ll get updates on GitHub.'); } catch (er) { toast(er.message, true); }
  }
  else if (a === 'crop') { R.cropping = true; rpRender(); }
  else if (a === 'cropcancel') { R.cropping = false; rpRender(); }
  else if (a === 'good') { if (R.cropping) await rpApplyCrop(); R.cropping = false; rpRender(); toast('Screenshot saved for your ticket.'); }
  else if (a === 'retake') { const box = $('#report'); box.classList.add('hidden'); await new Promise(r => setTimeout(r, 350)); R.shot = R.shotOrig = await L.rpShot().catch(() => R.shot); box.classList.remove('hidden'); rpRender(); }
  else if (a === 'attach') { const f = await L.rpFiles(); R.files.push(...f); rpRender(); }
  else if (a === 'signin') { await signIn(); rpRender(); }
  else if (a === 'submit') {
    if (!R.title.trim()) return toast('Add a title.', true);
    if (!R.category) return toast('Pick a category.', true);
    if (R.desc.trim().length < 10) return toast('Describe it in a few words first.', true);
    if (rpProb() && !R.impact) return toast('Pick the impact.', true);
    if (R.cropping) { await rpApplyCrop(); R.cropping = false; }
    R.busy = 'submit'; rpRender();
    const cat = RP_CATS.find(c => c[1] === R.category);
    try { R.done = await L.rpSubmit({ kind: R.kind, repo: cat ? cat[0] : 'app', category: R.category, title: R.title.trim(), description: R.desc, impact: R.impact, upgraded: R.upgraded, screenshot: R.useShot ? R.shot : null, images: R.images.filter(m => R.desc.includes(`(attachment:${m.name})`)), logs: R.logs, files: R.files }); }
    catch (er) { toast(er.message, true); }
    R.busy = ''; rpRender();
  }
});
