// Profiles, days together, watch together and call signalling. Synthetic identities only.
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../universe/core.js');
const D = 864e5, T0 = Date.parse('2026-12-01T14:00:00Z');
function room() { const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; return S; }
let n = 0; const go = (S, m, type, o, t) => O.apply(S, m, Object.assign({ id: 'x' + (++n), type }, o || {}), t);
const step = (S, m, type, o, t) => go(S, m, type, o, t).S;
function visit(S, t) { O.presence(S, 'ayan', +1, t); O.presence(S, 'partner', +1, t); O.presence(S, 'ayan', -1, t + 1000, 'left'); O.presence(S, 'partner', -1, t + 1000, 'left'); return S; }
const SDP = 'v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\ns=-\r\n';

test('profile: avatar, colour, bio, pronouns, status; the room day follows Ayan’s time zone', () => {
  let S = room(); S = step(S, 'partner', 'profile', { avatar: '🌙', color: '#7d3b52', bio: 'tea first', pronouns: 'she/her', status: { e: '🎧', text: 'listening to rain' }, tz: 60 }, T0);
  const p = S.members.partner; assert.equal(p.avatar, '🌙'); assert.equal(p.bio, 'tea first'); assert.equal(p.status.text, 'listening to rain'); assert.equal(S.tz, null, 'only Ayan sets the room day');
  S = step(S, 'ayan', 'profile', { tz: 330, color: 'red' }, T0); assert.equal(S.tz, 330); assert.equal(S.members.ayan.color, undefined, 'bad colour ignored');
  S = step(S, 'partner', 'profile', { status: null }, T0); assert.equal(S.members.partner.status, null);
});
test('days together: both present counts once a day; one rest day is forgiven, two end the streak', () => {
  let S = room(); visit(S, T0); visit(S, T0 + 3600e3); let V = O.viewFor(S, 'ayan', T0 + 7200e3).together; assert.deepEqual([V.streak, V.total, V.today], [1, 1, true]);
  visit(S, T0 + D); visit(S, T0 + 3 * D); V = O.viewFor(S, 'ayan', T0 + 3 * D).together; assert.equal(V.streak, 3, 'a rest day in between keeps it');
  V = O.viewFor(S, 'ayan', T0 + 5 * D).together; assert.equal(V.streak, 3, 'yesterday was the rest day: still alive today'); assert.equal(V.lastAgo, 2);
  V = O.viewFor(S, 'ayan', T0 + 6 * D).together; assert.equal(V.streak, 0); assert.equal(V.best, 3); assert.equal(V.total, 3);
  O.presence(S, 'ayan', +1, T0 + 9 * D); V = O.viewFor(S, 'ayan', T0 + 9 * D).together; assert.equal(V.total, 3, 'a solo visit does not count');
});
test('watch together: one video, play/pause/seek shared; bad ids refused', () => {
  let S = room(); visit(S, T0); assert.throws(() => go(S, 'ayan', 'watch.set', { v: 'not a video' }, T0), /YouTube/);
  S = step(S, 'ayan', 'watch.set', { v: 'dQw4w9WgXcQ' }, T0); S = step(S, 'partner', 'watch.play', { pos: 12 }, T0 + 1000);
  let w = O.viewFor(S, 'ayan', T0 + 3000).watch; assert.deepEqual([w.playing, w.pos, w.at, w.by], [true, 12, T0 + 1000, 'partner']);
  S = step(S, 'ayan', 'watch.pause', { pos: 14 }, T0 + 3000); assert.equal(S.watch.playing, false); S = step(S, 'ayan', 'watch.end', {}, T0 + 4000); assert.equal(S.watch, null);
});
test('calls: ring, answer once, renegotiate for a screen, one sharer, hang up; a call ends when someone leaves', () => {
  let S = room(); assert.throws(() => go(S, 'ayan', 'call.start', { kind: 'voice', sdp: SDP }, T0), /isn’t here/);
  O.presence(S, 'ayan', +1, T0); O.presence(S, 'partner', +1, T0);
  S = step(S, 'ayan', 'call.start', { kind: 'video', sdp: SDP }, T0); const id = S.call.id; assert.equal(S.call.st, 'ring');
  assert.throws(() => go(S, 'ayan', 'call.answer', { call: id, rev: 1, sdp: SDP }, T0), /not yours/);
  S = step(S, 'partner', 'call.answer', { call: id, rev: 1, sdp: SDP }, T0 + 1); assert.equal(S.call.st, 'live');
  assert.equal(go(S, 'partner', 'call.answer', { call: id, rev: 1, sdp: SDP }, T0 + 2).stale, true, 'a retry is the same answer');
  S = step(S, 'partner', 'call.screen', { call: id, on: true }, T0 + 3); assert.throws(() => go(S, 'ayan', 'call.screen', { call: id, on: true }, T0 + 4), /Claire is sharing/);
  S = step(S, 'partner', 'call.renego', { call: id, sdp: SDP }, T0 + 5); assert.equal(S.call.rev, 2); assert.equal(S.call.answer, null);
  S = step(S, 'ayan', 'call.answer', { call: id, rev: 2, sdp: SDP }, T0 + 6); assert.equal(S.call.answer.from, 'ayan');
  O.presence(S, 'partner', -1, T0 + 7, 'left'); assert.equal(S.call.st, 'ended'); assert.equal(S.call.offer, undefined, 'connection details are dropped');
  O.presence(S, 'partner', +1, T0 + 8); S = step(S, 'partner', 'call.start', { kind: 'voice', sdp: SDP }, T0 + 9); S = step(S, 'ayan', 'call.end', { call: S.call.id, why: 'declined' }, T0 + 10); assert.equal(S.call.why, 'declined');
});

test('relay logins: none without secrets, port 53 dropped, failures fall back quietly', async () => {
  const { turnServers } = await import('../worker/pavilion-worker.mjs');
  const real = global.fetch; let seen = null;
  try {
    assert.deepEqual(await turnServers({}), []);
    const fx = await turnServers({ TURN_URLS: 'relay.example.test:3478, turns:relay.example.test:5349', TURN_USER: 'u1', TURN_PASS: 'p1' });
    assert.deepEqual(fx, [{ urls: ['turn:relay.example.test:3478', 'turn:relay.example.test:3478?transport=tcp', 'turns:relay.example.test:5349'], username: 'u1', credential: 'p1' }]);
    assert.deepEqual(await turnServers({ TURN_URLS: 'relay.example.test:3478', TURN_USER: 'u1' }), [], 'all three are needed');
    global.fetch = async (url, o) => { seen = { url, o }; return { ok: true, json: async () => ({ iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.cloudflare.com:53'] }, { urls: ['turn:turn.cloudflare.com:3478?transport=udp', 'turn:turn.cloudflare.com:53?transport=udp', 'turns:turn.cloudflare.com:443?transport=tcp'], username: 'u', credential: 'c' }] }) }; };
    const list = await turnServers({ TURN_KEY_ID: 'kid', TURN_KEY_API_TOKEN: 'test-token' });
    assert.match(seen.url, /\/turn\/keys\/kid\/credentials\/generate-ice-servers$/);
    assert.equal(seen.o.headers.authorization, 'Bearer test-token');
    assert.equal(JSON.parse(seen.o.body).ttl, 86400);
    assert.deepEqual(list[1].urls, ['turn:turn.cloudflare.com:3478?transport=udp', 'turns:turn.cloudflare.com:443?transport=tcp']);
    assert.equal(list[1].credential, 'c'); assert.ok(list.every(s => s.urls.every(u => !/:53\b/.test(u))));
    global.fetch = async () => ({ ok: false }); assert.deepEqual(await turnServers({ TURN_KEY_ID: 'k', TURN_KEY_API_TOKEN: 't' }), []);
    global.fetch = async () => { throw new Error('offline'); }; assert.deepEqual(await turnServers({ TURN_KEY_ID: 'k', TURN_KEY_API_TOKEN: 't' }), []);
  } finally { global.fetch = real; }
});

test('profile pictures: only small image data URLs are kept, and they can be removed', () => {
  let S = room(); const tiny = 'data:image/webp;base64,' + 'A'.repeat(200);
  S = O.apply(S, 'partner', { id: 'ph1', type: 'profile', photo: tiny }, T0).S; assert.equal(S.members.partner.photo, tiny);
  assert.throws(() => O.apply(S, 'partner', { id: 'ph2', type: 'profile', photo: 'https://example.com/me.png' }, T0), /picture/);
  assert.throws(() => O.apply(S, 'partner', { id: 'ph3', type: 'profile', photo: 'data:image/svg+xml;base64,PHN2Zz4=' }, T0), /picture/);
  assert.throws(() => O.apply(S, 'partner', { id: 'ph4', type: 'profile', photo: 'data:image/jpeg;base64,' + 'A'.repeat(70000) }, T0), /picture/);
  S = O.apply(S, 'partner', { id: 'ph5', type: 'profile', bio: 'still here' }, T0).S; assert.equal(S.members.partner.photo, tiny, 'other edits keep the photo');
  S = O.apply(S, 'partner', { id: 'ph6', type: 'profile', photo: null }, T0).S; assert.equal(S.members.partner.photo, null);
});

test('time together counts only while both have the pavilion open', () => {
  const M = 60000, S = room(), tv = t => O.viewFor(S, 'ayan', t).time;
  O.presence(S, 'ayan', +1, T0); assert.equal(tv(T0 + 10 * M).ms, 0, 'alone does not count');
  O.presence(S, 'partner', +1, T0 + 10 * M); for (let t = 10; t <= 40; t += 0.25) O.tick(S, T0 + t * M);
  assert.equal(tv(T0 + 40 * M).ms, 30 * M); assert.equal(tv(T0 + 40 * M).live, true);
  O.presence(S, 'partner', -1, T0 + 40 * M); assert.equal(tv(T0 + 41 * M).ms, 30 * M, 'a dropped connection stops the count, even within the refresh grace');
  assert.equal(tv(T0 + 41 * M).live, false);
  O.presence(S, 'partner', +1, T0 + 42 * M); for (let t = 42; t <= 50; t += 0.25) O.tick(S, T0 + t * M); assert.equal(tv(T0 + 50 * M).ms, 38 * M, 'a refresh picks up again');
  // nothing ticked for an hour (the server was down): only up to a minute after the last tick counts
  O.tick(S, T0 + 110 * M); assert.equal(tv(T0 + 110 * M).ms, 39 * M);
  for (let t = 110; t <= 120; t += 0.25) O.tick(S, T0 + t * M); O.presence(S, 'ayan', -1, T0 + 120 * M, 'left'); assert.equal(tv(T0 + 200 * M).ms, 49 * M);
  assert.ok(!JSON.stringify(O.viewFor(S, 'partner', T0)).includes('seen'), 'only the total goes to the page');
});
