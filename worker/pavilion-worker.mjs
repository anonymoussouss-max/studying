/* Our Little Universe on Cloudflare: a Worker in front of one Durable Object that holds the room.
   Same API as tools/pavilion-server.cjs, same rules (universe/core.js). Secrets: ADMIN_KEY (wrangler secret).
   Vars: OLU_ORIGINS (comma list), OLU_PAGE (the public universe.html address).
   Optional: VAPID_PUBLIC, VAPID_PRIVATE, VAPID_SUBJECT for alerts with the room closed (tools/make-vapid-keys.cjs). */
import O from '../universe/core.js';
import DK from '../universe/desk.js';
import PU from '../universe/webpush.js';

const ROLES = ['ayan', 'partner'], NAMES = { ayan: 'Ayan', partner: 'Claire' };
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(String(s))));
const IMG_MAX = 700000; // one picture or sticker, as a data URL (the page shrinks pictures well below this)
const rid = () => { const a = new Uint8Array(18); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };

function corsHeaders(req, env) {
  const o = req.headers.get('origin'), list = String(env.OLU_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return o && list.includes(o) ? { 'access-control-allow-origin': o, vary: 'Origin', 'access-control-allow-headers': 'authorization, content-type, x-admin-key', 'access-control-allow-methods': 'GET, POST, OPTIONS' } : {};
}

// Cloudflare Realtime TURN: the key id and its API token live only in Worker secrets; the page gets 24-hour logins
// a fixed relay (any provider with a username and password): TURN_URLS is one or more host:port or turn: addresses, comma-separated;
// each also gets a TCP variant for networks that block UDP
export function fixedTurn(env) {
  if (!env.TURN_URLS || !env.TURN_USER || !env.TURN_PASS) return [];
  const urls = [];
  for (let u of String(env.TURN_URLS).split(',').map(x => x.trim()).filter(Boolean)) {
    if (!/^turns?:/.test(u)) u = 'turn:' + u;
    if (!urls.includes(u)) urls.push(u);
    if (/^turn:/.test(u) && !/transport=/.test(u)) { const t = u + '?transport=tcp'; if (!urls.includes(t)) urls.push(t); }
  }
  return urls.length ? [{ urls, username: String(env.TURN_USER), credential: String(env.TURN_PASS) }] : [];
}
export async function turnServers(env) { return fixedTurn(env).concat(await cloudflareTurn(env)); }
async function cloudflareTurn(env) {
  if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) return [];
  try {
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, { method: 'POST', headers: { authorization: 'Bearer ' + env.TURN_KEY_API_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ ttl: 86400 }) });
    if (!r.ok) return [];
    const j = await r.json(), list = Array.isArray(j.iceServers) ? j.iceServers : j.iceServers ? [j.iceServers] : [];
    // browsers refuse port 53, so those addresses only slow the call down
    return list.map(s => Object.assign({}, s, { urls: [].concat(s.urls || []).filter(x => !/:53(\?|$)/.test(x)) })).filter(s => s.urls.length);
  } catch (e) { return []; }
}
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(req, env) });
    const u = new URL(req.url);
    if (!u.pathname.startsWith('/api/')) return new Response('Our Little Universe', { status: 200 });
    const stub = env.ROOM.get(env.ROOM.idFromName('room'));
    const res = await stub.fetch(req);
    const h = new Headers(res.headers); for (const [k, v] of Object.entries(corsHeaders(req, env))) h.set(k, v);
    return new Response(res.body, { status: res.status, headers: h });
  }
};

export class Room {
  constructor(state, env) { this.state = state; this.env = env; this.d = null; this.streams = new Set(); this.rate = new Map(); }
  async load() { if (!this.d) { const d = await this.state.storage.get('d'); this.d = d || { room: O.blank(), auth: { tokens: {}, invites: {} } }; this.d.room = Object.assign(O.blank(), this.d.room);
    // no live connection survives a restart: everyone's count starts at zero, keeping when they were last seen
    // (no tick here, so a quick reconnect by both carries on the same visit instead of starting a new one)
    for (const p of Object.values(this.d.room.pres || {})) if (p && p.on) p.on = 0; } return this.d; }
  async save() { await this.state.storage.put('d', this.d); }
  json(code, o) { return new Response(JSON.stringify(o), { status: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }); }
  push() { const now = Date.now(); for (const s of [...this.streams]) this.send(s, `event: view\ndata: ${JSON.stringify(O.viewFor(this.d.room, s.mid, now))}\n\n`); }
  // a write that fails means that phone has gone: count them out once
  send(s, text) { const gone = () => this.drop(s).catch(() => {}); try { s.w.write(enc.encode(text)).catch(gone); } catch (e) { gone(); } }
  // leaving or signing out on one device only marks the person gone when none of their other devices is still open
  async away(mid, th, now) { if (![...this.streams].some(s => s.mid === mid && s.th !== th)) O.presence(this.d.room, mid, 0, now, 'left'); await this.save(); this.push(); }
  // alerts with the room closed: only for someone with no open room, outside their quiet hours, never more than one a kind every little while
  vapid() { const v = { pub: this.env.VAPID_PUBLIC, priv: this.env.VAPID_PRIVATE, subject: this.env.VAPID_SUBJECT }; return PU.okKeys(v) ? v : null; }
  async alert(list, now) {
    const v = this.vapid(); if (!v || !list.length) return;
    const sends = PU.due(this.d.auth, this.d.room, list, m => [...this.streams].some(s => s.mid === m), now); if (!sends.length) return;
    await this.save(); const gone = [];
    const p = Promise.all(sends.map(x => PU.send(x.sub, x.msg, v).then(st => { if (st === 404 || st === 410) gone.push(x.h); }).catch(() => {})))
      .then(async () => { if (gone.length) { PU.dropSubs(this.d.auth, (s, h) => gone.includes(h)); await this.save(); } }).catch(() => {});
    if (this.state.waitUntil) this.state.waitUntil(p); else await p;
  }
  async drop(s) { if (!this.streams.delete(s)) return; try { s.w.close().catch(() => {}); } catch (e) {} O.presence(this.d.room, s.mid, -1, Date.now()); try { await this.save(); } catch (e) {} this.push(); }
  // a personal invitation works once; a shared one ('either') asks "Ayan or Claire?" and works on any number of devices for 30 days
  async invite(role) { const code = rid(); this.d.auth.invites[await sha(code)] = { role, exp: Date.now() + (role === 'either' ? 30 : 7) * 864e5 }; await this.save(); return code; }
  link(code, base) { return `${this.env.OLU_PAGE || ''}#join=${code}@${encodeURIComponent(base)}`; }
  // keep presence grace, lanterns and Photon Lynx peeks moving while anyone is connected
  async alarm() { await this.load(); if (O.tick(this.d.room, Date.now())) { await this.save(); this.push(); } for (const s of [...this.streams]) this.send(s, 'event: ping\ndata: 1\n\n'); if (this.streams.size) await this.state.storage.setAlarm(Date.now() + 15000); }

  async fetch(req) {
    const d = await this.load(), u = new URL(req.url), now = Date.now(), base = u.origin;
    try {
      if (u.pathname === '/api/health') return this.json(200, { ok: true });
      // admin: invitations and revocation, only with the ADMIN_KEY secret
      if (u.pathname.startsWith('/api/admin/')) {
        const k = req.headers.get('x-admin-key') || ''; if (!this.env.ADMIN_KEY || k.length < 16 || (await sha(k)) !== (await sha(this.env.ADMIN_KEY))) return this.json(403, { err: 'forbidden' });
        const b = await req.json().catch(() => ({})); if (!ROLES.includes(b.role) && b.role !== 'either') return this.json(400, { err: 'role must be ayan, partner or either' });
        if (u.pathname === '/api/admin/invite') return this.json(200, { link: this.link(await this.invite(b.role), base) });
        if (u.pathname === '/api/admin/revoke') { for (const [h, t] of Object.entries(d.auth.tokens)) if (t.mid === b.role) delete d.auth.tokens[h]; // revoking a person also cancels shared links, which could otherwise sign them straight back in
          for (const [h, i] of Object.entries(d.auth.invites)) if (i.role === b.role || i.role === 'either') delete d.auth.invites[h];
          for (const s of [...this.streams]) if (s.mid === b.role) await this.drop(s); PU.dropSubs(d.auth, s => s.mid === b.role);
          // no grace for a revoked person: they are gone at once
          if (d.room.pres[b.role]) { d.room.pres[b.role].on = 0; d.room.pres[b.role].last = 0; O.tick(d.room, now); } await this.save(); this.push(); return this.json(200, { ok: true }); }
        return this.json(404, { err: 'not found' });
      }
      if (u.pathname === '/api/claim' && req.method === 'POST') {
        const b = await req.json().catch(() => ({})), h = await sha(String(b.code || '')), inv = d.auth.invites[h];
        if (!inv || inv.exp < now) return this.json(403, { err: 'This invitation has expired or was already used. Ask for a fresh one.' });
        const any = inv.role === 'either'; if (any ? !ROLES.includes(b.as) : b.as && b.as !== inv.role) return this.json(403, { err: any ? 'Choose Ayan or Claire.' : `This link is for ${NAMES[inv.role]}.` });
        const mid = any ? b.as : inv.role; if (!any) delete d.auth.invites[h];
        if (!d.room.members[mid]) d.room.members[mid] = { role: mid, name: NAMES[mid], cup: mid === 'ayan' ? 'celadon' : 'rose', joined: now };
        const token = rid() + rid(); d.auth.tokens[await sha(token)] = { mid, at: now }; await this.save(); this.push(); return this.json(200, { token, mid });
      }
      const token = (req.headers.get('authorization') || '').replace(/^Bearer /, '') || (u.pathname === '/api/events' ? u.searchParams.get('t') : '') || '', th = token && await sha(token), t = th && d.auth.tokens[th], mid = t && t.mid;
      if (!mid) return this.json(401, { err: 'Not signed in to this room.' });
      if (u.pathname === '/api/view') return this.json(200, O.viewFor(d.room, mid, now));
      if (u.pathname === '/api/chat') { const before = +u.searchParams.get('before') || Infinity; return this.json(200, d.room.chat.filter(c => c.n < before).slice(-80)); }
      // pictures and stickers in the chat: each under its own storage key, so the room state stays small; only people signed in can fetch them
      if (u.pathname === '/api/img') {
        if (req.method === 'POST') {
          const rk = mid + ':img', recent = (this.rate.get(rk) || []).filter(x => now - x < 10000); if (recent.length > 8) return this.json(429, { err: 'slow down' }); recent.push(now); this.rate.set(rk, recent);
          if (Number(req.headers.get('content-length') || 0) > IMG_MAX + 200) return this.json(413, { err: 'That picture is too large.' });
          let raw = ''; const rd = req.body ? req.body.getReader() : null, dec = new TextDecoder(); let size = 0;
          if (rd) for (;;) { const { done, value } = await rd.read(); if (done) break; size += value.length; if (size > IMG_MAX + 200) { try { await rd.cancel(); } catch (e) {} return this.json(413, { err: 'That picture is too large.' }); } raw += dec.decode(value, { stream: true }); }
          raw += dec.decode(); let b = null; try { b = JSON.parse(raw); } catch (e) { b = null; }
          const data = b && typeof b.data === 'string' ? b.data : '';
          if (!/^data:image\/(webp|png|jpeg|gif);base64,[A-Za-z0-9+/]+=*$/.test(data)) return this.json(400, { err: 'That is not a picture.' });
          const id = rid(); await this.state.storage.put('img:' + id, { data, by: mid, at: now }); return this.json(200, { id });
        }
        const id = u.searchParams.get('id') || ''; if (!/^[\w-]{16,40}$/.test(id)) return this.json(400, { err: 'bad request' });
        const x = await this.state.storage.get('img:' + id); if (!x) return this.json(404, { err: 'gone' });
        return new Response(x.data, { headers: { 'content-type': 'text/plain', 'cache-control': 'private, max-age=31536000, immutable' } });
      }
      // short-lived relay (TURN) logins for calls, so you can still reach each other on strict networks; only for people signed in to the room
      if (u.pathname === '/api/push/key') return this.json(200, { key: this.vapid() ? this.env.VAPID_PUBLIC : null });
      if (u.pathname === '/api/push/sub' && req.method === 'POST') { const b = await req.json().catch(() => null); if (!b || !PU.okSub(b.sub)) return this.json(400, { err: 'bad request' }); PU.addSub(d.auth, mid, th, b.sub, await sha(b.sub.endpoint), now); await this.save(); return this.json(200, { ok: true }); }
      if (u.pathname === '/api/push/unsub' && req.method === 'POST') { const b = await req.json().catch(() => ({})), h = await sha(String(b.endpoint || '')); PU.dropSubs(d.auth, (s, k) => k === h && s.mid === mid); await this.save(); return this.json(200, { ok: true }); }
      if (u.pathname === '/api/turn') return this.json(200, { iceServers: await turnServers(this.env) });
      // the two desks: presence, shared study and Claire's shared plan (privacy decided in universe/desk.js)
      if (u.pathname === '/api/desk') {
        d.desk = d.desk || DK.blank();
        if (req.method === 'POST') {
          const rk = mid + ':desk', recent = (this.rate.get(rk) || []).filter(x => now - x < 1000); if (recent.length > 10) return this.json(429, { err: 'slow down' }); recent.push(now); this.rate.set(rk, recent);
          // a desk body is small: refuse anything over 64 KB before parsing it
          if (Number(req.headers.get('content-length') || 0) > 65536) return this.json(413, { err: 'too large' });
          let raw = ''; const rd = req.body ? req.body.getReader() : null, dec = new TextDecoder(); let size = 0;
          if (rd) for (;;) { const { done, value } = await rd.read(); if (done) break; size += value.length; if (size > 65536) { try { await rd.cancel(); } catch (e) {} return this.json(413, { err: 'too large' }); } raw += dec.decode(value, { stream: true }); }
          raw += dec.decode();
          let b = null; try { b = JSON.parse(raw); } catch (e) { b = null; }
          const before = JSON.stringify(d.desk);
          try { DK.apply(d.desk, mid, b, now); } catch (e) { d.desk = JSON.parse(before); return this.json(e.status || 400, { err: e.status ? e.message : 'bad request' }); }
          try { await this.save(); } catch (e) { d.desk = JSON.parse(before); return this.json(500, { err: 'could not save' }); }
        }
        return this.json(200, DK.view(d.desk, mid, now));
      }
      if (u.pathname === '/api/device' && req.method === 'POST') return this.json(200, { link: this.link(await this.invite(mid), base) });
      if (u.pathname === '/api/events') {
        const ts = new TransformStream(), s = { w: ts.writable.getWriter(), mid, th }; this.streams.add(s);
        s.w.closed.catch(() => {}).finally(() => this.drop(s).catch(() => {}));
        if (req.signal) { if (req.signal.aborted) { this.streams.delete(s); return this.json(499, { err: 'closed' }); } req.signal.addEventListener('abort', () => this.drop(s).catch(() => {})); }
        const first = ![...this.streams].some(x => x !== s && x.mid === mid); O.presence(d.room, mid, +1, now);
        try { await this.save(); await this.state.storage.setAlarm(now + 15000); } catch (e) { await this.drop(s); throw e; }
        this.push(); if (first) await this.alert([PU.here(d.room, mid)], now).catch(() => {});
        return new Response(ts.readable, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store' } });
      }
      if (u.pathname === '/api/act' && req.method === 'POST') {
        const recent = (this.rate.get(mid) || []).filter(x => now - x < 1000); if (recent.length > 25) return this.json(429, { err: 'slow down' }); recent.push(now); this.rate.set(mid, recent);
        const b = await req.json().catch(() => null); if (!b || !b.act || !b.act.id) return this.json(400, { err: 'bad request' }); let out;
        // a refused or malformed action is a 4xx the page drops; anything else (storage trouble) is a 5xx it retries
        try { out = O.apply(d.room, mid, b.act, now); } catch (e) { return this.json(e.room ? 409 : 400, { err: e.room ? e.message : 'bad request', id: b.act.id }); }
        // keep the old state if it cannot be stored, so the retry applies it again instead of being taken as a duplicate
        if (!out.dup && !out.stale) { const prev = d.room; d.room = out.S; try { await this.save(); } catch (e) { d.room = prev; throw e; } this.push(); const pk = d.room.round && d.room.round.data && d.room.round.data.peekUntil; if (pk > now) await this.state.storage.setAlarm(pk + 100);
          await this.alert(PU.alerts(prev, d.room, mid, g => O.GAME[g] && O.GAME[g].title), now).catch(() => {}); }
        return this.json(200, { ok: true, id: b.act.id, seq: d.room.seq, dup: !!out.dup, stale: !!out.stale });
      }
      if (u.pathname === '/api/leave' && req.method === 'POST') { await this.away(mid, th, now); return this.json(200, { ok: true }); }
      // sign out this device only: its token stops working and its streams close
      if (u.pathname === '/api/signout' && req.method === 'POST') { delete d.auth.tokens[th]; PU.dropSubs(d.auth, s => s.th === th); for (const s of [...this.streams]) if (s.th === th) await this.drop(s); await this.away(mid, th, now); return this.json(200, { ok: true }); }
      return this.json(404, { err: 'not found' });
    } catch (e) { return this.json(500, { err: 'The pavilion hit a snag. Trying again.' }); }
  }
}
