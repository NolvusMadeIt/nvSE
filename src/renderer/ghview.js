import { OCT } from './octicons.js';

const GH = 'github://browser';
const HOME = 'https://github.com/';
let X = null;
let seq = 0;
const oi = (n, s = 16) => '<svg viewBox="0 0 16 16" width="' + s + '" height="' + s + '" fill="currentColor">' + (OCT[n] || '') + '</svg>';

function repoOf(u) {
  const m = /^https:\/\/github\.com\/([^/?#]+)\/([^/?#]+)/.exec(u || '');
  if (!m || ['settings', 'orgs', 'organizations', 'marketplace', 'explore', 'topics', 'notifications', 'login', 'sessions', 'features', 'sponsors', 'apps', 'codespaces', 'new', 'search', 'pulls', 'issues', 'users'].includes(m[1])) return null;
  return { owner: m[1], name: m[2].replace(/\.git$/, ''), url: 'https://github.com/' + m[1] + '/' + m[2].replace(/\.git$/, '') };
}
const isGh = u => /^https:\/\/(gist\.)?github\.com(\/|$)/.test(u || '');

function build(key, start, gh) {
  const { h } = X;
  const wv = h('webview', { src: start, partition: 'persist:web', allowpopups: '', class: 'ghweb' });
  const addr = h('input', { class: 'ghaddr', value: start, spellcheck: 'false', onkeydown: e => { if (e.key === 'Enter') { let v = e.target.value.trim(); if (!/^https?:\/\//.test(v)) v = gh && /^[\w-]+\/[\w.-]+$/.test(v) ? HOME + v : /^[\w-]+(\.[\w-]+)+(\/|$)/.test(v) ? 'https://' + v : (gh ? HOME + 'search?q=' : 'https://www.google.com/search?q=') + encodeURIComponent(v); wv.loadURL(v); } } });
  const btn = (icon, title, fn, label) => h('button', { class: 'ghb', title, onclick: fn, html: oi(icon) + (label ? '<span>' + label + '</span>' : '') });
  const back = btn('arrow-left', 'Back', () => wv.canGoBack() && wv.goBack());
  const fwd = btn('arrow-left', 'Forward', () => wv.canGoForward() && wv.goForward()); fwd.classList.add('flip');
  const reload = btn('sync', 'Reload', () => wv.reload());
  const ext = btn('link', 'Open in your browser', () => X.wd.app.openExternal(wv.getURL()));
  const items = [back, fwd, reload];
  let clone = null, changes = null;
  if (gh) {
    clone = btn('desktop-download', 'Clone this repository and open it here', () => cloneCurrent(wv), 'Clone and open');
    changes = btn('git-commit', 'Commit and push your changes', () => X.showPanel('git', true), 'Git Changes');
    items.push(btn('home', 'GitHub home', () => wv.loadURL(HOME)), addr,
      btn('repo', 'Your repositories', () => wv.loadURL(X.S.account ? HOME + X.S.account.login + '?tab=repositories' : HOME), 'Repositories'),
      btn('code', 'Gists', () => wv.loadURL('https://gist.github.com/' + (X.S.account ? X.S.account.login : '')), 'Gists'),
      btn('plus', 'Create a new repository', () => wv.loadURL(HOME + 'new'), 'New repository'),
      h('span', { class: 'ghsep' }), clone, changes, ext);
  } else items.push(addr, ext);
  const host = h('div', { class: 'ghhost' }, h('div', { class: 'ghbar' }, items), wv);
  const f = { page: true, web: true, host, wv, title: gh ? 'GitHub' : 'Loading…', icon: oi(gh ? 'mark-github' : 'globe') };
  const sync = () => {
    let u = ''; try { u = wv.getURL(); } catch (e) { return; }
    if (document.activeElement !== addr) addr.value = u;
    back.disabled = !wv.canGoBack(); fwd.disabled = !wv.canGoForward();
    if (gh) {
      const r = repoOf(u);
      clone.style.display = r ? '' : 'none';
      changes.style.display = X.S.git && X.S.git.repo ? '' : 'none';
      f.title = r ? r.owner + '/' + r.name : (/gist\.github\.com/.test(u) ? 'Gists' : 'GitHub');
    } else { let t = ''; try { t = wv.getTitle(); } catch (e) { void e; } f.title = (t || u).slice(0, 40); }
    f.url = u;
    X.renderTabs(); X.saveSession && X.saveSession();
  };
  f.onShow = sync;
  for (const ev of ['did-navigate', 'did-navigate-in-page', 'did-stop-loading', 'page-title-updated']) wv.addEventListener(ev, sync);
  f.url = start;
  return f;
}

async function cloneCurrent(wv) {
  const r = repoOf(wv.getURL()); if (!r) return;
  const d = await X.wd.git.pickCloneFolder().catch(() => null); if (!d) return;
  const dest = d.replace(/[\\/]+$/, '') + (d.includes('\\') ? '\\' : '/') + r.name;
  X.toast('Cloning ' + r.owner + '/' + r.name + '...');
  try { const dir = await X.wd.git.clone(r.url + '.git', dest); X.toast('Cloned to ' + dir + '.'); await X.openProject(dir); openGithub(r.url); }
  catch (e) { X.toast('Clone failed: ' + e.message, true); }
}

function show(key, f, url) {
  if (!X.S.files.has(key)) X.S.files.set(key, f);
  if (!X.S.tabs.includes(key)) X.S.tabs.push(key);
  X.activate(key);
  if (url) { const v = X.S.files.get(key).wv; try { if (v.getURL() !== url) v.loadURL(url); } catch (e) { v.setAttribute('src', url); } }
}

export function openGithub(url, noFocus) {
  const f = X.S.files.get(GH);
  if (f) return show(GH, f, url);
  const start = url || (isGh(X.S.settings.ghUrl) ? X.S.settings.ghUrl : HOME);
  show(GH, build(GH, start, true));
}

export function openWeb(url) {
  if (isGh(url)) return openGithub(url);
  const key = 'web://' + (++seq);
  show(key, build(key, url, false));
  return key;
}

export async function openLink(url) {
  if (!/^https?:\/\//i.test(url || '')) return;
  let pick = X.S.settings.linkTarget;
  if (pick !== 'app' && pick !== 'browser') {
    const { h } = X;
    const rem = h('input', { type: 'checkbox', id: 'lnkrem' });
    pick = await X.modal('Open link', [h('div', { class: 'lnkurl' }, url), h('label', { class: 'chk' }, rem, ' Remember my choice')],
      [{ label: 'Cancel', value: null }, { label: 'Open in browser', value: 'browser' }, { label: 'Open in app tab', cls: 'primary', value: 'app' }]);
    if (!pick) return;
    if (rem.checked) { X.S.settings.linkTarget = pick; X.wd.settings.set({ linkTarget: pick }); }
  }
  if (pick === 'browser') X.wd.app.openExternal(url); else openWeb(url);
}

export const GH_KEY = GH;
export function initGh(ctx) { X = ctx; }
