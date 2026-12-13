#!/usr/bin/env node
/* Our Little Universe: the shared room server. Zero dependencies (Node 18+).
   It holds the two memberships, the room state and the keepsakes; every action is checked by universe/core.js.
   Secrets (tokens, invite codes) live only in the data file, stored as SHA-256 hashes. Keep that file outside the repository.

   node tools/pavilion-server.cjs serve                         start (PORT, OLU_DATA, OLU_ORIGINS from the environment)
   node tools/pavilion-server.cjs invite ayan|partner [page]    print a one-time invite link (valid 7 days)
   node tools/pavilion-server.cjs invite either [page]           one shared link that asks "Ayan or Claire?" (any number of devices, 30 days)
   node tools/pavilion-server.cjs revoke ayan|partner|either    sign that person out everywhere and cancel their invites (either: cancel shared links)
*/
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const O = require('../universe/core.js'), DK = require('../universe/desk.js'), PU = require('../universe/webpush.js');
const DATA = process.env.OLU_DATA || path.join(os.homedir(), '.our-little-universe', 'room.json');
const PORT = +process.env.PORT || 8790;
const ORIGINS = (process.env.OLU_ORIGINS || 'http://localhost:8767,http://127.0.0.1:8767').split(',').map(s => s.trim()).filter(Boolean);
const PUBLIC = process.env.OLU_PUBLIC_URL || `http://127.0.0.1:${PORT}`;
const PAGE = process.env.OLU_PAGE || 'http://localhost:8767/universe.html';
const ROLES = ['ayan', 'partner'];
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const rid = () => crypto.randomBytes(18).toString('base64url');

function load() { try { const d = JSON.parse(fs.readFileSync(DATA, 'utf8')); d.room = Object.assign(O.blank(), d.room); for (const p of Object.values(d.room.pres || {})) if (p && p.on) p.on = 0; return d; } catch (e) { if (e.code !== 'ENOENT') throw e; return { room: O.blank(), auth: { tokens: {}, invites: {} } }; } }
function save(d) { fs.mkdirSync(path.dirname(DATA), { recursive: true }); const tmp = DATA + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(d)); fs.renameSync(tmp, DATA); }

// a personal invitation works once; a shared one ('either') asks "Ayan or Claire?" and works on any number of devices for 30 days
const NAMES = { ayan: 'Ayan', partner: 'Claire' };
function invite(d, role, now) { if (!ROLES.includes(role) && role !== 'either') throw new Error('role must be ayan, partner or either'); const code = rid(); d.auth.invites[sha(code)] = { role, exp: now + (role === 'either' ? 30 : 7) * 864e5 }; return code; }
function revoke(d, role) { PU.dropSubs(d.auth, s => s.mid === role); for (const [h, t] of Object.entries(d.auth.tokens)) if (t.mid === role) delete d.auth.tokens[h]; for (const [h, i] of Object.entries(d.auth.invites)) if (i.role === role || i.role === 'either') delete d.auth.invites[h]; }
function claim(d, code, as, now) {
  const h = sha(code), inv = d.auth.invites[h]; if (!inv || inv.exp < now) return { err: 'This invitation has expired or was already used. Ask for a fresh one.' };
  if (inv.role === 'either' ? !ROLES.includes(as) : as && as !== inv.role) return { err: inv.role === 'either' ? 'Choose Ayan or Claire.' : `This link is for ${NAMES[inv.role]}.` };
  const mid = inv.role === 'either' ? as : inv.role; if (inv.role !== 'either') delete d.auth.invites[h];
  if (!d.room.members[mid]) d.room.members[mid] = { role: mid, name: NAMES[mid], cup: mid === 'ayan' ? 'celadon' : 'rose', joined: now };
  const token = rid() + rid(); d.auth.tokens[sha(token)] = { mid, at: now }; return { token, mid };
}
const who = (d, token) => { const t = token && d.auth.tokens[sha(token)]; return t ? t.mid : null; };

function makeServer(opts) {
  opts = opts || {}; const clock = opts.now || Date.now; let d = opts.data || load(); const persist = opts.persist === false ? () => {} : () => save(d);
  const streams = new Set(); const rate = new Map();
  const push = () => { const now = clock(); for (const s of streams) { try { s.res.write(`event: view\ndata: ${JSON.stringify(O.viewFor(d.room, s.mid, now))}\n\n`); } catch (e) {} } };
  const tickT = setInterval(() => { if (O.tick(d.room, clock())) { persist(); push(); } }, opts.tickMs || 5000); tickT.unref && tickT.unref();
  const ping = setInterval(() => { for (const s of streams) try { s.res.write('event: ping\ndata: 1\n\n'); } catch (e) {} }, 25000); ping.unref && ping.unref();
  function cors(req, res) { const o = req.headers.origin; if (o && ORIGINS.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); } }
  // alerts with the room closed (VAPID_PUBLIC/VAPID_PRIVATE in the environment, or opts.vapid); opts.pushSend replaces the network in tests
  const vapid = opts.vapid || { pub: process.env.VAPID_PUBLIC, priv: process.env.VAPID_PRIVATE, subject: process.env.VAPID_SUBJECT }, pushOn = PU.okKeys(vapid);
  const pushSend = opts.pushSend || ((sub, msg) => PU.send(sub, msg, vapid));
  async function alert(list, now) {
    if (!pushOn || !list.length) return; const sends = PU.due(d.auth, d.room, list, m => [...streams].some(s => s.mid === m), now); if (!sends.length) return; persist();
    const gone = []; await Promise.all(sends.map(x => Promise.resolve(pushSend(x.sub, x.msg, x)).then(st => { if (st === 404 || st === 410) gone.push(x.h); }).catch(() => {})));
    if (gone.length) { PU.dropSubs(d.auth, (s, h) => gone.includes(h)); persist(); }
  }
  const json = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };
  const body = req => new Promise((ok, no) => { let b = '', size = 0; req.on('data', c => { size += c.length; b += c; if (size > 65536) { no(new Error('too large')); req.destroy(); } }); req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch (e) { no(e); } }); });
  const server = http.createServer(async (req, res) => {
    cors(req, res); if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    const u = new URL(req.url, 'http://x'), now = clock();
    const token = (req.headers.authorization || '').replace(/^Bearer /, '') || (u.pathname === '/api/events' ? u.searchParams.get('t') : ''), mid = who(d, token), th = token ? sha(token) : '';
    try {
      if (u.pathname === '/api/health') return json(res, 200, { ok: true });
      if (u.pathname === '/api/claim' && req.method === 'POST') { const b = await body(req); const c = claim(d, String(b.code || ''), b.as, now); if (c.err) return json(res, 403, c); persist(); push(); return json(res, 200, c); }
      if (!mid) return json(res, 401, { err: 'Not signed in to this room.' });
      if (u.pathname === '/api/view') return json(res, 200, O.viewFor(d.room, mid, now));
      if (u.pathname === '/api/chat') { const before = +u.searchParams.get('before') || Infinity; return json(res, 200, d.room.chat.filter(c => c.n < before).slice(-80)); }
      if (u.pathname === '/api/push/key') return json(res, 200, { key: pushOn ? vapid.pub : null });
      if (u.pathname === '/api/push/sub' && req.method === 'POST') { const b = await body(req); if (!PU.okSub(b.sub)) return json(res, 400, { err: 'bad request' }); PU.addSub(d.auth, mid, th, b.sub, sha(b.sub.endpoint), now); persist(); return json(res, 200, { ok: true }); }
      if (u.pathname === '/api/push/unsub' && req.method === 'POST') { const b = await body(req), h = sha(String(b.endpoint || '')); PU.dropSubs(d.auth, (s, k) => k === h && s.mid === mid); persist(); return json(res, 200, { ok: true }); }
      if (u.pathname === '/api/turn') return json(res, 200, { iceServers: [] }); // the local test room has no relay
      if (u.pathname === '/api/desk') {
        d.desk = d.desk || DK.blank();
        if (req.method === 'POST') { const b = await body(req).catch(() => null), before = JSON.stringify(d.desk); try { DK.apply(d.desk, mid, b, now); persist(); } catch (e) { d.desk = JSON.parse(before); return e.status ? json(res, e.status, { err: e.message }) : json(res, 500, { err: 'could not save' }); } }
        return json(res, 200, DK.view(d.desk, mid, now));
      }
      if (u.pathname === '/api/device' && req.method === 'POST') { const code = invite(d, mid, now); persist(); return json(res, 200, { link: `${PAGE}#join=${code}@${encodeURIComponent(PUBLIC)}` }); }
      if (u.pathname === '/api/events') {
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
        const first = ![...streams].some(x => x.mid === mid), s = { res, mid, th }; streams.add(s); O.presence(d.room, mid, +1, now); persist(); push();
        if (first) alert([PU.here(d.room, mid)], now).catch(() => {});
        req.on('close', () => { streams.delete(s); O.presence(d.room, mid, -1, clock()); persist(); push(); }); return;
      }
      if (u.pathname === '/api/act' && req.method === 'POST') {
        const w = rate.get(mid) || []; const recent = w.filter(t => now - t < 1000); if (recent.length > 25) return json(res, 429, { err: 'slow down' }); recent.push(now); rate.set(mid, recent);
        const b = await body(req); if (!b || !b.act || !b.act.id) return json(res, 400, { err: 'bad request' }); let out;
        try { out = O.apply(d.room, mid, b.act, now); } catch (e) { return json(res, e.room ? 409 : 400, { err: e.room ? e.message : 'bad request', id: b.act.id }); }
        if (!out.dup && !out.stale) { const prev = d.room; d.room = out.S; persist(); push(); await alert(PU.alerts(prev, d.room, mid, g => O.GAME[g] && O.GAME[g].title), now).catch(() => {}); const pk = d.room.round && d.room.round.data && d.room.round.data.peekUntil; if (pk > now) setTimeout(push, pk - now + 100); } // a Photon Lynx peek closes again on its own
        return json(res, 200, { ok: true, id: b.act.id, seq: d.room.seq, dup: !!out.dup, stale: !!out.stale });
      }
      // leaving or signing out on one device only marks the person gone when none of their other devices is still open
      const away = () => { if (![...streams].some(s => s.mid === mid && s.th !== th)) O.presence(d.room, mid, 0, now, 'left'); persist(); push(); };
      if (u.pathname === '/api/leave' && req.method === 'POST') { away(); return json(res, 200, { ok: true }); }
      if (u.pathname === '/api/signout' && req.method === 'POST') { delete d.auth.tokens[th]; PU.dropSubs(d.auth, s => s.th === th); for (const s of [...streams]) if (s.th === th) try { s.res.end(); } catch (e) {} away(); return json(res, 200, { ok: true }); }
      return json(res, 404, { err: 'not found' });
    } catch (e) { return json(res, e instanceof SyntaxError ? 400 : 500, { err: e instanceof SyntaxError ? 'bad request' : 'The pavilion hit a snag. Trying again.' }); }
  });
  server.room = () => d; server.closeAll = () => { clearInterval(tickT); clearInterval(ping); for (const s of streams) try { s.res.end(); } catch (e) {} server.close(); };
  return server;
}

if (require.main === module) {
  const [cmd, a1, a2] = process.argv.slice(2), now = Date.now();
  if (cmd === 'invite') { const d = load(); const code = invite(d, a1, now); save(d); console.log(`${a2 || PAGE}#join=${code}@${encodeURIComponent(PUBLIC)}`); }
  else if (cmd === 'revoke') { const d = load(); revoke(d, a1); save(d); console.log(a1 === 'either' ? 'Shared links cancelled' : 'Signed out everywhere: ' + a1 + ' (shared links cancelled too)'); }
  else if (cmd === 'serve' || !cmd) { makeServer().listen(PORT, () => console.log(`Our Little Universe room on ${PUBLIC} · data ${DATA}`)); }
  else console.log('usage: serve | invite ayan|partner|either [page] | revoke ayan|partner|either');
}
module.exports = { makeServer, invite, claim, revoke, who };
