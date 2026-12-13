/* Our Little Universe: alerts with the room closed (13 Dec 2026, room idea 4).
   Web Push without libraries: RFC 8291 (aes128gcm message encryption) and RFC 8292 (VAPID), over WebCrypto,
   so the same file runs in the Cloudflare worker and in Node (local server, tests).
   Only a short line leaves the room ("Your move in Chess"): no chat, answers or letters are ever put in a push.
   Keys: VAPID_PUBLIC and VAPID_PRIVATE (base64url, made by tools/make-vapid-keys.cjs), VAPID_SUBJECT (mailto: or https: address). */
(function (g) {
  const C = () => globalThis.crypto; // WebCrypto: built into Workers, browsers and Node 19+
  const te = new TextEncoder();
  const b64u = u8 => { let s = ''; for (const x of u8) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const ub64 = s => { s = String(s || '').replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s), o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; };
  const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
  const hkdf = async (salt, ikm, info, bytes) => new Uint8Array(await C().subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await C().subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), bytes * 8));

  async function makeKeys() {
    const k = await C().subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const pub = new Uint8Array(await C().subtle.exportKey('raw', k.publicKey)), jwk = await C().subtle.exportKey('jwk', k.privateKey);
    return { publicKey: b64u(pub), privateKey: jwk.d };
  }
  function okKeys(v) { try { return !!(v && v.pub && v.priv && ub64(v.pub).length === 65 && ub64(v.priv).length === 32); } catch (e) { return false; } }
  async function vapidHeader(endpoint, v, now) {
    const pub = ub64(v.pub), jwk = { kty: 'EC', crv: 'P-256', d: v.priv, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), ext: true };
    const key = await C().subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    const head = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
    const body = b64u(te.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor((now || Date.now()) / 1000) + 12 * 3600, sub: v.subject || 'mailto:room@example.invalid' })));
    const sig = new Uint8Array(await C().subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(head + '.' + body)));
    return `vapid t=${head}.${body}.${b64u(sig)}, k=${v.pub}`;
  }
  // one record, no padding: salt(16) | rs(4) | idlen(1) | sender key(65) | ciphertext
  async function encrypt(sub, text) {
    const ua = ub64(sub.keys.p256dh), auth = ub64(sub.keys.auth);
    const eph = await C().subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const as = new Uint8Array(await C().subtle.exportKey('raw', eph.publicKey));
    const uaKey = await C().subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const secret = new Uint8Array(await C().subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));
    const ikm = await hkdf(auth, secret, cat(te.encode('WebPush: info\0'), ua, as), 32);
    const salt = C().getRandomValues(new Uint8Array(16));
    const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
    const k = await C().subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
    const ct = new Uint8Array(await C().subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, cat(te.encode(text), new Uint8Array([2]))));
    return cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([65]), as, ct);
  }
  // sends one push; resolves to the status (201 = taken, 404/410 = that phone unsubscribed, forget it)
  async function send(sub, msg, v, opts) {
    opts = opts || {}; const body = await encrypt(sub, JSON.stringify(msg));
    const r = await (opts.fetch || fetch)(sub.endpoint, { method: 'POST', headers: { authorization: await vapidHeader(sub.endpoint, v, opts.now), 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: String(opts.ttl || 6 * 3600), urgency: opts.urgency || 'normal', topic: (msg.tag || 'olu').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) }, body });
    return r.status;
  }

  /* --- what is worth a push, shared by the worker and the local server --- */
  const ROLES = ['ayan', 'partner'];
  const other = m => m === 'ayan' ? 'partner' : 'ayan';
  const nameOf = (S, m) => (S.members && S.members[m] && S.members[m].name) || (m === 'ayan' ? 'Ayan' : 'Claire');
  const turnKey = r => r && r.status === 'active' && r.turn ? [r.id, r.turn, r.step || '', r.data && r.data.plies ? r.data.plies.length : '', r.n || ''].join(':') : '';
  // compares the room before and after one action by `mid` and lists the alerts it calls for
  function alerts(prev, next, mid, GT) {
    const out = [], p = other(mid), r = next.round, title = g => (GT ? GT(g) : g) || 'our game';
    if (r && r.status === 'active' && r.turn === p && turnKey(r) !== turnKey(prev.round)) out.push({ to: p, kind: 'turn', tag: 'olu-turn', body: `Your move in ${title(r.game)}`, key: turnKey(r) });
    if (next.offer && next.offer.by === mid && (!prev.offer || prev.offer.id !== next.offer.id)) out.push({ to: p, kind: 'offer', tag: 'olu-turn', body: `${nameOf(next, mid)} would like to play ${title(next.offer.game)}` });
    const ow0 = (prev.openWhen || []).length, ow1 = (next.openWhen || []).length, last = ow1 && next.openWhen[ow1 - 1];
    if (ow1 > ow0 && last && last.from === mid) out.push({ to: p, kind: 'letter', tag: 'olu-letter', body: `${nameOf(next, mid)} left you an “Open when ${last.when}” letter` });
    return out.filter(a => ROLES.includes(a.to) && next.members && next.members[a.to]);
  }
  const here = (S, mid) => ({ to: other(mid), kind: 'here', tag: 'olu-here', body: `${nameOf(S, mid)} is in the room ♡` });
  // the recipient's own clock (from the two clocks): quiet from 1:30 to 7 AM there
  function quiet(S, to, now) { const z = S.tzs && S.tzs[to]; if (!z || typeof z.off !== 'number') return false; const d = new Date(now + z.off * 60e3), m = d.getUTCHours() * 60 + d.getUTCMinutes(); return m >= 90 && m < 420; }
  const GAP = { turn: 45e3, offer: 60e3, letter: 10 * 60e3, here: 30 * 60e3 };
  // decides, records and returns the pushes to send; `open(m)` says whether m has the room open somewhere (then the page itself tells them)
  function due(auth, S, list, open, now) {
    auth.pushLast = auth.pushLast || {}; const subs = auth.push || {}, out = [];
    for (const a of list) {
      if (open(a.to) || quiet(S, a.to, now)) continue;
      const k = a.to + ':' + a.kind; if (now - (auth.pushLast[k] || 0) < (GAP[a.kind] || 60e3)) continue;
      const mine = Object.entries(subs).filter(([, s]) => s.mid === a.to); if (!mine.length) continue;
      auth.pushLast[k] = now;
      for (const [h, s] of mine) out.push({ h, sub: s.sub, msg: { title: 'Our Little Universe', body: a.body, tag: a.tag, url: 'universe.html' } });
    }
    return out;
  }
  function okSub(sub) { return !!(sub && typeof sub.endpoint === 'string' && /^https:\/\//.test(sub.endpoint) && sub.endpoint.length < 1000 && sub.keys && typeof sub.keys.p256dh === 'string' && typeof sub.keys.auth === 'string' && sub.keys.p256dh.length < 200 && sub.keys.auth.length < 60); }
  // keeps at most 4 phones a person; a subscription belongs to the signed-in device (th) that made it
  function addSub(auth, mid, th, sub, hash, now) {
    auth.push = auth.push || {}; auth.push[hash] = { mid, th, sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }, at: now };
    const mine = Object.entries(auth.push).filter(([, s]) => s.mid === mid).sort((a, b) => a[1].at - b[1].at);
    while (mine.length > 4) delete auth.push[mine.shift()[0]];
  }
  function dropSubs(auth, test) { for (const [h, s] of Object.entries(auth.push || {})) if (test(s, h)) delete auth.push[h]; }

  const API = { makeKeys, okKeys, vapidHeader, encrypt, send, alerts, here, quiet, due, okSub, addSub, dropSubs, b64u, ub64, GAP };
  if (typeof module === 'object' && module.exports) module.exports = API; else g.OLU_PUSH = API;
})(typeof self !== 'undefined' ? self : this);
