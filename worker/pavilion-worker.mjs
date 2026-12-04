/* Our Little Universe on Cloudflare: a Worker in front of one Durable Object that holds the room.
   Same API as tools/pavilion-server.cjs, same rules (universe/core.js). Secrets: ADMIN_KEY (wrangler secret).
   Vars: OLU_ORIGINS (comma list), OLU_PAGE (the public universe.html address). */
import O from '../universe/core.js';

const ROLES = ['ayan', 'partner'], NAMES = { ayan: 'Ayan', partner: 'Claire' };
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(String(s))));
const rid = () => { const a = new Uint8Array(18); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };

function corsHeaders(req, env) {
  const o = req.headers.get('origin'), list = String(env.OLU_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return o && list.includes(o) ? { 'access-control-allow-origin': o, vary: 'Origin', 'access-control-allow-headers': 'authorization, content-type, x-admin-key', 'access-control-allow-methods': 'GET, POST, OPTIONS' } : {};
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
    // no live connection survives a restart: start everyone's count at zero (the short grace still covers a quick reconnect)
    for (const p of Object.values(this.d.room.pres || {})) if (p && p.on) { p.on = 0; p.last = Date.now(); } } return this.d; }
  async save() { await this.state.storage.put('d', this.d); }
  json(code, o) { return new Response(JSON.stringify(o), { status: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }); }
  push() { const now = Date.now(); for (const s of [...this.streams]) this.send(s, `event: view\ndata: ${JSON.stringify(O.viewFor(this.d.room, s.mid, now))}\n\n`); }
  // a write that fails means that phone has gone: count them out once
  send(s, text) { try { s.w.write(enc.encode(text)).catch(() => this.drop(s)); } catch (e) { this.drop(s); } }
  async drop(s) { if (!this.streams.delete(s)) return; try { s.w.close(); } catch (e) {} O.presence(this.d.room, s.mid, -1, Date.now()); await this.save(); this.push(); }
  // a personal invitation works once; a shared one ('either') asks "Ayan or Claire?" and works on any number of devices for 30 days
  async invite(role) { const code = rid(); this.d.auth.invites[await sha(code)] = { role, exp: Date.now() + (role === 'either' ? 30 : 7) * 864e5 }; await this.save(); return code; }
  link(code, base) { return `${this.env.OLU_PAGE || ''}#join=${code}@${encodeURIComponent(base)}`; }
  // keep presence grace, lanterns and Photon Lynx peeks moving while anyone is connected
  async alarm() { await this.load(); if (O.tick(this.d.room, Date.now())) { await this.save(); this.push(); } for (const s of [...this.streams]) this.send(s, ': ping\n\n'); if (this.streams.size) await this.state.storage.setAlarm(Date.now() + 15000); }

  async fetch(req) {
    const d = await this.load(), u = new URL(req.url), now = Date.now(), base = u.origin;
    try {
      if (u.pathname === '/api/health') return this.json(200, { ok: true });
      // admin: invitations and revocation, only with the ADMIN_KEY secret
      if (u.pathname.startsWith('/api/admin/')) {
        const k = req.headers.get('x-admin-key') || ''; if (!this.env.ADMIN_KEY || k.length < 16 || (await sha(k)) !== (await sha(this.env.ADMIN_KEY))) return this.json(403, { err: 'forbidden' });
        const b = await req.json().catch(() => ({})); if (!ROLES.includes(b.role) && b.role !== 'either') return this.json(400, { err: 'role must be ayan, partner or either' });
        if (u.pathname === '/api/admin/invite') return this.json(200, { link: this.link(await this.invite(b.role), base) });
        if (u.pathname === '/api/admin/revoke') { for (const [h, t] of Object.entries(d.auth.tokens)) if (t.mid === b.role) delete d.auth.tokens[h]; for (const [h, i] of Object.entries(d.auth.invites)) if (i.role === b.role) delete d.auth.invites[h];
          for (const s of [...this.streams]) if (s.mid === b.role) { try { s.w.close(); } catch (e) {} this.streams.delete(s); } await this.save(); return this.json(200, { ok: true }); }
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
      const token = (req.headers.get('authorization') || '').replace(/^Bearer /, '') || u.searchParams.get('t') || '', t = token && d.auth.tokens[await sha(token)], mid = t && t.mid;
      if (!mid) return this.json(401, { err: 'Not signed in to this room.' });
      if (u.pathname === '/api/view') return this.json(200, O.viewFor(d.room, mid, now));
      if (u.pathname === '/api/chat') { const before = +u.searchParams.get('before') || Infinity; return this.json(200, d.room.chat.filter(c => c.n < before).slice(-80)); }
      if (u.pathname === '/api/device' && req.method === 'POST') return this.json(200, { link: this.link(await this.invite(mid), base) });
      if (u.pathname === '/api/events') {
        const ts = new TransformStream(), s = { w: ts.writable.getWriter(), mid }; this.streams.add(s);
        O.presence(d.room, mid, +1, now); await this.save(); this.push(); await this.state.storage.setAlarm(now + 15000);
        s.w.closed.catch(() => {}).finally(() => this.drop(s));
        req.signal && req.signal.addEventListener('abort', () => this.drop(s));
        return new Response(ts.readable, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store' } });
      }
      if (u.pathname === '/api/act' && req.method === 'POST') {
        const recent = (this.rate.get(mid) || []).filter(x => now - x < 1000); if (recent.length > 25) return this.json(429, { err: 'slow down' }); recent.push(now); this.rate.set(mid, recent);
        const b = await req.json(); let out;
        try { out = O.apply(d.room, mid, b.act, now); } catch (e) { if (e.room) return this.json(409, { err: e.message, id: b.act && b.act.id }); throw e; }
        if (!out.dup && !out.stale) { d.room = out.S; await this.save(); this.push(); const pk = d.room.round && d.room.round.data && d.room.round.data.peekUntil; if (pk > now) await this.state.storage.setAlarm(pk + 100); }
        return this.json(200, { ok: true, id: b.act.id, seq: d.room.seq, dup: !!out.dup, stale: !!out.stale });
      }
      if (u.pathname === '/api/leave' && req.method === 'POST') { O.presence(d.room, mid, 0, now, 'left'); await this.save(); this.push(); return this.json(200, { ok: true }); }
      return this.json(404, { err: 'not found' });
    } catch (e) { return this.json(400, { err: 'bad request' }); }
  }
}
