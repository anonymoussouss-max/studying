// Room idea #68 (13 Dec 2026): a rest block of a synchronized study session can hold a 2-minute light game. Synthetic room only.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const O = require('../universe/core.js'), DK = require('../universe/desk.js');
const T0 = Date.parse('2026-12-04T18:00:00+05:30');
function room() {
  let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan', cup: 'celadon' }, partner: { role: 'partner', name: 'Moon', cup: 'rose' } };
  let now = T0, n = 0; O.presence(S, 'ayan', +1, now); O.presence(S, 'partner', +1, now);
  return { get S() { return S; }, get now() { return now; }, tick(ms) { now += ms; O.tick(S, now); },
    act(m, type, o) { const r = O.apply(S, m, Object.assign({ id: 't' + (++n), type }, o), now); S = r.S; return r; } };
}
test('an offer can carry a break length; accepting starts the game with that timer on both screens', () => {
  const R = room(); R.act('ayan', 'offer', { game: 'thisthat', mins: 2 });
  assert.equal(O.viewFor(R.S, 'partner', R.now).offer.mins, 2);
  R.act('partner', 'offer.accept', {});
  const r = R.S.round; assert.equal(r.game, 'thisthat'); assert.equal(r.timer.until, R.now + 120000);
  assert.equal(O.viewFor(R.S, 'partner', R.now).round.timer.until, R.now + 120000);
});
test('a plain offer still has no timer, and a silly length is refused', () => {
  const R = room(); R.act('ayan', 'offer', { game: 'wyr' }); assert.equal(R.S.offer.mins, undefined);
  R.act('partner', 'offer.accept', {}); assert.equal(R.S.round.timer || null, null);
  const R2 = room(); assert.throws(() => R2.act('ayan', 'offer', { game: 'wyr', mins: 99 }));
});
test('the desk card shows the room link only in a rest block with 2+ minutes left', () => {
  const T = { mode: 'sync', start: T0, minutes: 60, work: 25, rest: 5 };
  assert.equal(DK.breakOk(DK.phase(T, T0 + 10 * 60000)), false, 'focus');
  assert.equal(DK.breakOk(DK.phase(T, T0 + 25 * 60000 + 30000)), true, 'rest, 4.5 min left');
  assert.equal(DK.breakOk(DK.phase(T, T0 + 29 * 60000)), false, 'rest, 1 min left');
  assert.equal(DK.breakOk(DK.phase(T, T0 + 61 * 60000)), false, 'over');
  const v = { me: 'ayan', other: { here: true }, together: Object.assign({ sid: 1, by: 'ayan', joined: ['ayan', 'partner'], done: {}, ended: 0 }, T) };
  const o = { name: 'Claire', btn: 'b', pri: 'p', small: 's' };
  assert.match(DK.ui(v, o, T0 + 26 * 60000), /<p data-dk-break><a [^>]*href="universe.html\?arrive=1&amp;break=1"/);
  assert.match(DK.ui(v, o, T0 + 5 * 60000), /<p data-dk-break hidden>/);
  assert.doesNotMatch(DK.ui(Object.assign({}, v, { together: Object.assign({}, v.together, { mode: 'quiet' }) }), o, T0 + 26 * 60000), /data-dk-break/);
});
test('the room page offers once from ?break=1, sends only the game and the length', () => {
  const h = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
  const fn = h.slice(h.indexOf('function breakAsk()'), h.indexOf('function start() {'));
  assert.match(fn, /breakWant = false/); assert.match(fn, /act\('offer', \{ game: [^}]*mins: 2 \}\)/);
  assert.doesNotMatch(fn, /subj|minutes|together/);
  assert.match(h, /OLUMusic\.onView\(V\); breakAsk\(\);/);
});
