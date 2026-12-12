// What the Our Little Universe simulation (tools/simulate-universe.cjs) found, 12 Dec 2026, kept as tests.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const O = require('../universe/core.js');

const T0 = Date.parse('2026-12-14T21:00:00+05:30');
function room() {
  let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan', cup: 'celadon' }, partner: { role: 'partner', name: 'Claire', cup: 'rose' } };
  let n = 0; O.presence(S, 'ayan', +1, T0); O.presence(S, 'partner', +1, T0);
  return { get S() { return S; }, act(m, type, o) { S = O.apply(S, m, Object.assign({ id: 'f' + (++n), type }, o), T0).S; }, play(m, o) { this.act(m, 'play', o); } };
}

test('Would You Rather: stopping early still names who read the other better', () => {
  const R = room(); R.act('ayan', 'round.start', { game: 'wyr' }); const r = R.S.round;
  R.play(r.A, { do: 'pick', i: 0, w: 1 }); R.play(r.B, { do: 'pick', i: 1, w: 1 }); // A guessed right, B did not
  R.play(r.B, { do: 'finish' });
  assert.equal(R.S.round.data.winner, r.A); assert.match(R.S.round.data.result, /reads the other better/);
});

test('Category Sprint: the relaxed timer runs from the room clock, not the device clock', () => {
  const R = room(); R.act('ayan', 'round.start', { game: 'sprint' });
  assert.equal(R.S.round.timer.until, T0 + 90000);
});

test('Category Sprint: the page can draw a round stopped before both sent answers', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
  const m = /sprint\(r, I\) \{[\s\S]*?\n {4}twenty\(/.exec(html); assert.ok(m, 'sprint view found');
  assert.match(m[0], /else if \(d\.answers\)/, 'the results list is drawn only when there are answers');
});

test('Rising Numbers: a round that lost cards on the way does not claim all six went down in order', () => {
  const R = room(); R.act('ayan', 'round.start', { game: 'rising' }); const r = R.S.round, h = r.secret.hand;
  // lay out of order once on purpose: the person holding the highest card goes first
  const first = Math.max(...h[r.A]) > Math.max(...h[r.B]) ? r.A : r.B; while (R.S.round.secret.hand[first].length) R.play(first, { do: 'lay' });
  while (R.S.round.step !== 'done') { const hh = R.S.round.secret.hand; R.play(hh[r.A].length ? r.A : r.B, { do: 'lay' }); }
  if (R.S.round.data.lost.length && R.S.round.data.lives > 0) assert.doesNotMatch(R.S.round.data.result, /All six played in rising order/);
});
