const { app, safeStorage, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

// Optional Battle.net sign-in: reads the player's WoW characters so Run mode can preview as them.
const PORT = 47615;
const REDIRECT = 'http://localhost:' + PORT + '/bnet';
const file = () => path.join(app.getPath('userData'), 'battlenet.dat');
const cfgFile = () => path.join(app.getPath('userData'), 'battlenet-client.json');
let session = null; let pending = null;

function client() {
  let c = {};
  try { c = JSON.parse(fs.readFileSync(cfgFile(), 'utf8')); } catch (e) { void e; }
  return { id: process.env.NVSE_BNET_ID || c.id || BUILD_BNET_ID, secret: process.env.NVSE_BNET_SECRET || c.secret || BUILD_BNET_SECRET };
}
function load() {
  if (session) return session;
  try { const raw = fs.readFileSync(file()); session = JSON.parse(safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(raw) : raw.toString('utf8')); } catch (e) { session = null; }
  return session;
}
function save(s) {
  session = s;
  if (!s) { fs.rmSync(file(), { force: true }); return; }
  const t = JSON.stringify(s); fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(t) : Buffer.from(t));
}
const host = r => r === 'cn' ? 'https://gateway.battlenet.com.cn' : 'https://' + r + '.api.blizzard.com';
const oauth = r => r === 'cn' ? 'https://oauth.battlenet.com.cn' : 'https://oauth.battle.net';

function account() { const s = load(); return s ? { battletag: s.battletag, region: s.region, characters: s.characters || [], updated: s.updated } : null; }
function configured() { const c = client(); return !!(c.id && c.secret); }

function startSignIn(region = 'us') {
  const c = client();
  if (!c.id || !c.secret) throw new Error('Battle.net sign-in is not set up in this build.');
  cancelSignIn();
  const state = crypto.randomBytes(16).toString('hex');
  return new Promise((resolve, reject) => {
    const srv = http.createServer(async (req, res) => {
      const u = new URL(req.url, REDIRECT);
      if (u.pathname !== '/bnet') { res.writeHead(404); return res.end(); }
      const code = u.searchParams.get('code');
      const ok = code && u.searchParams.get('state') === state;
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<body style="background:#0b0906;color:#ffd100;font:16px Georgia;text-align:center;padding-top:80px">' + (ok ? 'Signed in. You can close this tab and go back to nvSE.' : 'Sign-in was cancelled.') + '</body>');
      srv.close(); pending = null;
      if (!ok) return reject(new Error('Battle.net sign-in was cancelled.'));
      try { resolve(await finish(region, code)); } catch (e) { reject(e); }
    });
    srv.on('error', reject);
    srv.listen(PORT, '127.0.0.1', () => {
      pending = { srv, reject };
      const q = new URLSearchParams({ client_id: c.id, scope: 'openid wow.profile', redirect_uri: REDIRECT, response_type: 'code', state });
      shell.openExternal(oauth(region) + '/authorize?' + q);
    });
  });
}
function cancelSignIn() { if (pending) { try { pending.srv.close(); } catch (e) { void e; } pending.reject(new Error('Battle.net sign-in was cancelled.')); pending = null; } }

async function finish(region, code) {
  const c = client();
  const r = await fetch(oauth(region) + '/token', { method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(c.id + ':' + c.secret).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT }) });
  const t = await r.json();
  if (!r.ok || !t.access_token) throw new Error(t.error_description || 'Battle.net did not return a token.');
  const s = { token: t.access_token, expires: Date.now() + (t.expires_in || 86400) * 1000, region };
  const ui = await (await fetch(oauth(region) + '/userinfo', { headers: { Authorization: 'Bearer ' + s.token } })).json().catch(() => ({}));
  s.battletag = ui.battletag || 'Battle.net';
  save(s);
  await refresh();
  return account();
}

async function refresh() {
  const s = load(); if (!s) return null;
  if (Date.now() > s.expires) { save(null); throw new Error('Your Battle.net sign-in expired. Sign in again.'); }
  const r = await fetch(host(s.region) + '/profile/user/wow?namespace=profile-' + s.region + '&locale=en_US', { headers: { Authorization: 'Bearer ' + s.token } });
  if (r.status === 401) { save(null); throw new Error('Your Battle.net sign-in expired. Sign in again.'); }
  const d = await r.json();
  const chars = [];
  for (const a of d.wow_accounts || []) for (const ch of a.characters || []) chars.push({ name: ch.name, realm: ch.realm && ch.realm.name, realmSlug: ch.realm && ch.realm.slug, level: ch.level, class: ch.playable_class && ch.playable_class.name, race: ch.playable_race && ch.playable_race.name, faction: ch.faction && ch.faction.name, gender: ch.gender && ch.gender.name });
  chars.sort((a, b) => b.level - a.level);
  s.characters = chars; s.updated = Date.now(); save(s);
  return account();
}

async function character(realmSlug, name) {
  const s = load(); if (!s) throw new Error('Sign in to Battle.net first.');
  const base = host(s.region) + '/profile/wow/character/' + realmSlug + '/' + encodeURIComponent(name.toLowerCase());
  const q = '?namespace=profile-' + s.region + '&locale=en_US';
  const get = async p => { const r = await fetch(base + p + q, { headers: { Authorization: 'Bearer ' + s.token } }); return r.ok ? r.json() : null; };
  const [prof, equip, media] = await Promise.all([get(''), get('/equipment'), get('/character-media')]);
  return {
    name: prof && prof.name, level: prof && prof.level, realm: prof && prof.realm && prof.realm.name,
    class: prof && prof.character_class && prof.character_class.name, spec: prof && prof.active_spec && prof.active_spec.name,
    race: prof && prof.race && prof.race.name, faction: prof && prof.faction && prof.faction.name, itemLevel: prof && prof.equipped_item_level,
    gear: ((equip && equip.equipped_items) || []).map(i => ({ slot: i.slot && i.slot.name, name: i.name, id: i.item && i.item.id, quality: i.quality && i.quality.type, level: i.level && i.level.value })),
    portrait: ((media && media.assets) || []).reduce((o, a) => (o[a.key] = a.value, o), {})
  };
}
function signOut() { save(null); }
module.exports = { account, configured, startSignIn, cancelSignIn, refresh, character, signOut };
