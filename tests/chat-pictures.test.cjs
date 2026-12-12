// Our Little Universe chat: pictures, stickers, replies, and the full-screen watch overlay (12 Dec 2026)
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const O = require('../universe/core.js');
const IMG = 'Abc_def-123456789012345';

test('a chat message can be a picture or sticker, answer an earlier message, and stickers are kept per person', () => {
  let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; let n = 0; const now = Date.parse('2026-12-12T20:00:00Z');
  const act = (m, type, o) => { const r = O.apply(S, m, Object.assign({ id: 'c' + (++n), type }, o), now); S = r.S; return r; };
  act('ayan', 'chat', { text: 'hello' });
  act('partner', 'chat', { text: '', img: IMG, stk: true, re: 'c1' });
  const m = S.chat[1]; assert.equal(m.img, IMG); assert.equal(m.stk, 1); assert.equal(m.re, 'c1');
  assert.throws(() => act('ayan', 'chat', { text: '', img: 'bad id!' }), /empty/, 'an invalid picture id with no words is refused');
  act('ayan', 'chat', { text: 'x', re: 'nope' }); assert.equal(S.chat[2].re, undefined, 'a reply to a message that is not there is dropped');
  act('ayan', 'sticker.save', { img: IMG }); act('ayan', 'sticker.save', { img: IMG });
  assert.deepEqual(O.viewFor(S, 'ayan', now).stickers, [IMG], 'saved once'); assert.deepEqual(O.viewFor(S, 'partner', now).stickers, [], 'drawers are private');
  act('ayan', 'sticker.del', { img: IMG }); assert.deepEqual(O.viewFor(S, 'ayan', now).stickers, []);
  act('partner', 'chat.del', { msg: 'c2' }); assert.equal(S.chat[1].img, undefined, 'removing a picture message drops its picture');
});

test('the worker stores pictures apart from the room state and serves them only to people signed in', async () => {
  const { default: worker, Room } = await import('../worker/pavilion-worker.mjs');
  const mem = new Map(); const state = { storage: { get: async k => mem.has(k) ? structuredClone(mem.get(k)) : undefined, put: async (k, v) => { mem.set(k, structuredClone(v)); }, setAlarm: async () => {} } };
  const env0 = { ADMIN_KEY: 'a-long-test-admin-phrase-0123', OLU_ORIGINS: 'https://example.test', OLU_PAGE: 'https://example.test/universe.html' }, room = new Room(state, env0);
  const env = Object.assign({}, env0, { ROOM: { idFromName: x => x, get: () => ({ fetch: req => room.fetch(req) }) } });
  const H = o => Object.assign({ 'content-type': 'application/json', origin: 'https://example.test' }, o);
  const call = async (p, init) => { const r = await worker.fetch(new Request('https://room.example.workers.dev' + p, init), env); return { r, t: await r.text() }; };
  const link = JSON.parse((await call('/api/admin/invite', { method: 'POST', headers: H({ 'x-admin-key': env0.ADMIN_KEY }), body: '{"role":"ayan"}' })).t).link;
  const tok = JSON.parse((await call('/api/claim', { method: 'POST', headers: H(), body: JSON.stringify({ code: link.split('#join=')[1].split('@')[0] }) })).t).token, auth = H({ authorization: 'Bearer ' + tok });
  const data = 'data:image/webp;base64,UklGRhIAAABXRUJQVlA4TAYAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
  assert.equal((await call('/api/img', { method: 'POST', headers: H(), body: JSON.stringify({ data }) })).r.status, 401);
  assert.equal((await call('/api/img', { method: 'POST', headers: auth, body: JSON.stringify({ data: 'data:text/html;base64,PGI+' }) })).r.status, 400, 'only pictures');
  const up = await call('/api/img', { method: 'POST', headers: auth, body: JSON.stringify({ data }) }); assert.equal(up.r.status, 200); const id = JSON.parse(up.t).id;
  assert.ok(!JSON.stringify(mem.get('d') || {}).includes('UklGR'), 'the room state does not hold the picture');
  const got = await call('/api/img?id=' + id, { headers: auth }); assert.equal(got.t, data); assert.match(got.r.headers.get('cache-control'), /private/);
  assert.equal((await call('/api/img?id=' + id, { headers: H() })).r.status, 401);
  assert.equal((await call('/api/img', { method: 'POST', headers: auth, body: JSON.stringify({ data: 'data:image/png;base64,' + 'A'.repeat(800000) }) })).r.status, 413);
});

test('full-screen watching keeps the room box, with pop-ups and a reply line; YouTube full screen is off', () => {
  const h = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
  assert.match(h, /playerVars: \{ playsinline: 1, rel: 0, fs: 0,/);
  assert.match(h, /bx\.requestFullscreen/); assert.match(h, /id="wtoasts"/); assert.match(h, /id="wreply"/);
  assert.match(h, /id="attimg"/); assert.match(h, /id="attstk"/); assert.match(h, /data-chatre=/);
});
