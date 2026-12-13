// Room idea 4: alerts with the room closed (Web Push). Encryption and VAPID checked against the RFCs by decrypting here,
// the rules for what is worth a push, and the local server end to end with the network replaced.
const test = require('node:test'), assert = require('node:assert/strict'), http = require('http');
const O = require('../universe/core.js'), PU = require('../universe/webpush.js');
const { makeServer, invite } = require('../tools/pavilion-server.cjs');
const C = globalThis.crypto.subtle, te = new TextEncoder();
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await C.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await C.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };

async function phone() { // what a browser's push subscription holds, plus the private half to read the message
  const k = await C.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), pub = new Uint8Array(await C.exportKey('raw', k.publicKey));
  const auth = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return { k, pub, auth, sub: { endpoint: 'https://push.example.test/send/' + PU.b64u(auth), keys: { p256dh: PU.b64u(pub), auth: PU.b64u(auth) } } };
}
async function read(ph, body) {
  const salt = body.slice(0, 16), rs = new DataView(body.buffer, body.byteOffset + 16, 4).getUint32(0), idlen = body[20], as = body.slice(21, 21 + idlen), ct = body.slice(21 + idlen);
  assert.equal(rs, 4096); assert.equal(idlen, 65);
  const asKey = await C.importKey('raw', as, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const secret = new Uint8Array(await C.deriveBits({ name: 'ECDH', public: asKey }, ph.k.privateKey, 256));
  const ikm = await hkdf(ph.auth, secret, cat(te.encode('WebPush: info\0'), ph.pub, as), 32);
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const pt = new Uint8Array(await C.decrypt({ name: 'AES-GCM', iv: nonce }, await C.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), ct));
  assert.equal(pt[pt.length - 1], 2, 'last-record delimiter'); return JSON.parse(new TextDecoder().decode(pt.slice(0, -1)));
}

test('push messages decrypt on the phone and carry a valid VAPID signature', async () => {
  const k = await PU.makeKeys(), v = { pub: k.publicKey, priv: k.privateKey, subject: 'mailto:room@example.test' }; assert.ok(PU.okKeys(v));
  const ph = await phone(); let seen;
  const st = await PU.send(ph.sub, { title: 'Our Little Universe', body: 'Your move in Chess', tag: 'olu-turn' }, v, { fetch: async (url, o) => { seen = { url, o }; return { status: 201 }; } });
  assert.equal(st, 201); assert.equal(seen.url, ph.sub.endpoint); assert.equal(seen.o.headers['content-encoding'], 'aes128gcm');
  assert.deepEqual(await read(ph, seen.o.body), { title: 'Our Little Universe', body: 'Your move in Chess', tag: 'olu-turn' });
  const m = /^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/.exec(seen.o.headers.authorization); assert.ok(m); assert.equal(m[4], v.pub);
  const claims = JSON.parse(Buffer.from(m[2], 'base64url').toString()); assert.equal(claims.aud, 'https://push.example.test'); assert.equal(claims.sub, v.subject); assert.ok(claims.exp > Date.now() / 1000);
  const key = await C.importKey('raw', PU.ub64(v.pub), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  assert.ok(await C.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, PU.ub64(m[3]), te.encode(m[1] + '.' + m[2])));
  assert.equal(PU.okKeys({ pub: 'short', priv: 'x' }), false); assert.equal(PU.okKeys(null), false);
});

test('what is worth a push: a move, an offer, a letter; never the text itself', () => {
  let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; const now = Date.parse('2026-12-13T12:00:00Z');
  const step = (m, type, o, id) => { const prev = S; S = O.apply(S, m, Object.assign({ id, type }, o), now).S; return PU.alerts(prev, S, m, g => O.GAME[g] && O.GAME[g].title); };
  O.presence(S, 'ayan', +1, now); O.presence(S, 'partner', +1, now);
  const off = step('ayan', 'offer', { game: 'chess' }, 'o1'); assert.equal(off.length, 1); assert.equal(off[0].to, 'partner'); assert.match(off[0].body, /Ayan would like to play Chess/);
  assert.equal(step('ayan', 'chat', { text: 'secret words' }, 'c1').length, 0, 'chat never pushes');
  const ow = step('ayan', 'ow.write', { when: O.OPEN_WHEN[0], text: 'the private letter' }, 'w1'); assert.equal(ow.length, 1); assert.ok(!JSON.stringify(ow).includes('private letter'));
  // a turn handed to the partner
  const prev = { round: { id: 'r', status: 'active', turn: 'ayan', data: { plies: [] } } }, next = { members: S.members, round: { id: 'r', game: 'chess', status: 'active', turn: 'partner', data: { plies: [1] } } };
  const t = PU.alerts(prev, next, 'ayan', () => 'Chess'); assert.deepEqual(t.map(a => [a.to, a.kind, a.body]), [['partner', 'turn', 'Your move in Chess']]);
  assert.equal(PU.alerts(next, next, 'ayan').length, 0, 'nothing changed, nothing sent');
});

test('who gets it: not with the room open, not in their quiet hours, not twice in a row', () => {
  const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } };
  const auth = {}; PU.addSub(auth, 'partner', 'th1', { endpoint: 'https://p.test/1', keys: { p256dh: 'x', auth: 'y' } }, 'h1', 1);
  const a = [{ to: 'partner', kind: 'turn', tag: 'olu-turn', body: 'Your move in Chess' }], noon = Date.parse('2026-12-13T12:00:00Z');
  assert.equal(PU.due(auth, S, a, () => true, noon).length, 0, 'room open: the page tells her');
  assert.equal(PU.due(auth, S, a, () => false, noon).length, 1);
  assert.equal(PU.due(auth, S, a, () => false, noon + 10e3).length, 0, 'a burst of moves is one alert');
  assert.equal(PU.due(auth, S, a, () => false, noon + 60e3).length, 1);
  S.tzs = { partner: { zone: 'Europe/London', off: 0 } };
  assert.equal(PU.due(auth, S, a, () => false, Date.parse('2026-12-13T03:00:00Z')).length, 0, '3 AM where she is');
  assert.equal(PU.due(auth, S, [{ to: 'ayan', kind: 'turn', body: 'x' }], () => false, noon + 9e6).length, 0, 'no subscription, nothing');
  for (let i = 2; i <= 6; i++) PU.addSub(auth, 'partner', 'th' + i, { endpoint: 'https://p.test/' + i, keys: { p256dh: 'x', auth: 'y' } }, 'h' + i, i);
  assert.equal(Object.keys(auth.push).length, 4, 'four devices at most'); assert.ok(!auth.push.h1);
  assert.equal(PU.okSub({ endpoint: 'http://insecure', keys: { p256dh: 'a', auth: 'b' } }), false);
});

function req(port, method, p, token, body) { return new Promise((ok, no) => { const r = http.request({ port, method, path: p, headers: Object.assign({ 'content-type': 'application/json' }, token ? { authorization: 'Bearer ' + token } : {}) }, res => { let b = ''; res.on('data', c => b += c); res.on('end', () => ok({ code: res.statusCode, body: b ? JSON.parse(b) : null })); }); r.on('error', no); if (body) r.write(JSON.stringify(body)); r.end(); }); }

test('server: subscribe, alerts reach the closed side only, gone phones are forgotten, sign-out drops them', async () => {
  const k = await PU.makeKeys(), sent = []; let status = 201;
  const data = { room: O.blank(), auth: { tokens: {}, invites: {} } };
  const srv = makeServer({ data, persist: false, tickMs: 60000, vapid: { pub: k.publicKey, priv: k.privateKey }, pushSend: (sub, msg) => { sent.push({ to: sub.endpoint, msg }); return status; } });
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port; let es;
  try {
    const A = (await req(port, 'POST', '/api/claim', null, { code: invite(data, 'ayan', Date.now()) })).body.token, B = (await req(port, 'POST', '/api/claim', null, { code: invite(data, 'partner', Date.now()) })).body.token;
    assert.equal((await req(port, 'GET', '/api/push/key', B)).body.key, k.publicKey);
    assert.equal((await req(port, 'POST', '/api/push/sub', B, { sub: { endpoint: 'nope' } })).code, 400);
    const ph = await phone(); assert.equal((await req(port, 'POST', '/api/push/sub', B, { sub: ph.sub })).code, 200);
    // Ayan comes in: Claire (room closed) hears about it once
    es = http.get({ port, path: '/api/events?t=' + A }); await new Promise(r => setTimeout(r, 150));
    assert.deepEqual(sent.map(s => s.msg.body), ['Ayan is in the room ♡']);
    await req(port, 'POST', '/api/act', A, { act: { id: 'o1', type: 'offer', game: 'chess' } });
    assert.equal(sent.length, 2); assert.match(sent[1].msg.body, /would like to play Chess/); assert.equal(sent[1].msg.url, 'universe.html');
    await req(port, 'POST', '/api/act', B, { act: { id: 'c1', type: 'chat', text: 'hi' } }); assert.equal(sent.length, 2, 'nothing goes to Ayan: no subscription and room open');
    // the phone unsubscribed on its own: the next alert finds it gone and the server forgets it
    status = 410; await req(port, 'POST', '/api/act', A, { act: { id: 'w1', type: 'ow.write', when: O.OPEN_WHEN[1], text: 'for later' } });
    assert.equal(sent.length, 3); assert.equal(Object.keys(data.auth.push).length, 0);
    status = 201; await req(port, 'POST', '/api/push/sub', B, { sub: ph.sub }); assert.equal(Object.keys(data.auth.push).length, 1);
    await req(port, 'POST', '/api/signout', B); assert.equal(Object.keys(data.auth.push).length, 0, 'signing out a device stops its alerts');
  } finally { if (es) es.destroy(); srv.closeAll(); }
});

test('worker: the same alerts from the Durable Object, keys only from secrets', async () => {
  const { default: worker, Room } = await import('../worker/pavilion-worker.mjs');
  const mem = new Map(), state = { storage: { get: async k => mem.has(k) ? structuredClone(mem.get(k)) : undefined, put: async (k, v) => { mem.set(k, structuredClone(v)); }, setAlarm: async () => {} } };
  const k = await PU.makeKeys(), base = { ADMIN_KEY: 'a-long-test-admin-phrase-0123', OLU_ORIGINS: 'https://example.test', OLU_PAGE: 'https://example.test/universe.html' };
  const room = new Room(state, Object.assign({}, base, { VAPID_PUBLIC: k.publicKey, VAPID_PRIVATE: k.privateKey }));
  const env = Object.assign({}, base, { ROOM: { idFromName: n => n, get: () => ({ fetch: r => room.fetch(r) }) } });
  const H = (o = {}) => ({ 'content-type': 'application/json', origin: 'https://example.test', ...o });
  const call = async (path, init = {}) => { const r = await worker.fetch(new Request('https://room.example.workers.dev' + path, init), env); return { r, j: (r.headers.get('content-type') || '').includes('json') ? await r.json() : null }; };
  const inv = async role => (await call('/api/admin/invite', { method: 'POST', headers: H({ 'x-admin-key': base.ADMIN_KEY }), body: JSON.stringify({ role }) })).j.link.split('#join=')[1].split('@')[0];
  const A = (await call('/api/claim', { method: 'POST', headers: H(), body: JSON.stringify({ code: await inv('ayan') }) })).j.token;
  const B = (await call('/api/claim', { method: 'POST', headers: H(), body: JSON.stringify({ code: await inv('partner') }) })).j.token;
  assert.equal((await call('/api/push/key', { headers: H({ authorization: 'Bearer ' + B }) })).j.key, k.publicKey);
  const ph = await phone(); assert.equal((await call('/api/push/sub', { method: 'POST', headers: H({ authorization: 'Bearer ' + B }), body: JSON.stringify({ sub: ph.sub }) })).r.status, 200);
  const real = globalThis.fetch, got = [];
  globalThis.fetch = async (url, o) => { if (String(url).startsWith('https://push.example.test/')) { got.push(await read(ph, o.body)); return new Response(null, { status: 201 }); } return real(url, o); };
  try {
    await call('/api/act', { method: 'POST', headers: H({ authorization: 'Bearer ' + A }), body: JSON.stringify({ act: { id: 'o1', type: 'offer', game: 'chess' } }) });
    assert.equal(got.length, 1); assert.match(got[0].body, /Ayan would like to play Chess/);
    await call('/api/signout', { method: 'POST', headers: H({ authorization: 'Bearer ' + B }) });
    assert.equal(Object.keys(mem.get('d').auth.push).length, 0);
  } finally { globalThis.fetch = real; }
  const bare = new Room({ storage: state.storage }, base); // no secrets: no key handed out, nothing sent
  const r = await bare.fetch(new Request('https://x/api/push/key', { headers: { authorization: 'Bearer ' + A } })); assert.equal((await r.json()).key, null);
});
