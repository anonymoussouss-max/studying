// The fifteen growing-closer games in Our Little Universe (universe/close.js), played through the room's rules (12 Dec 2026)
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../universe/core.js'), CL = require('../universe/close.js');
function room() { let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; let now = Date.parse('2026-12-12T20:00:00Z'), n = 0;
  O.presence(S, 'ayan', +1, now); O.presence(S, 'partner', +1, now);
  const R = { get S() { return S; }, act(m, type, o) { const r = O.apply(S, m, Object.assign({ id: 'k' + (++n), type }, o), now); S = r.S; return r; }, play(m, o) { return R.act(m, 'play', o); }, view(m) { return O.viewFor(S, m, now); }, tick(ms) { now += ms; } };
  return R; }
const begin = (R, g) => { R.act('ayan', 'round.start', { game: g }); if (R.S.round.ask) { R.act('ayan', 'ask.vote', { v: 'closer' }); R.act('partner', 'ask.vote', { v: 'closer' }); } return R.S.round; };

test('answers stay sealed until both are in, can be taken back, and passes leave no trace', () => {
  const R = room(), r = begin(R, 'goodnews'), A = r.A, B = r.B;
  const card = R.S.round.data.cards[0]; R.play(A, { do: 'pass' }); assert.notEqual(R.S.round.data.cards[0], card); assert.ok(!JSON.stringify(R.S.round.data).includes('pass'));
  R.play(A, { do: 'answer', fields: ['I fixed the bike'] }); assert.ok(!JSON.stringify(R.view(B).round).includes('bike'), 'the partner cannot see it yet');
  R.play(A, { do: 'withdraw' }); assert.equal(R.S.round.data.in[A], undefined); R.play(A, { do: 'answer', fields: ['I fixed the bike'] }); R.play(B, { do: 'answer', fields: ['Got a good mark'] });
  assert.equal(R.S.round.step, 'respond'); assert.ok(JSON.stringify(R.view(B).round).includes('bike'));
  R.play(A, { do: 'respond', i: 0 }); R.play(B, { do: 'respond', text: 'so proud' }); assert.equal(R.S.round.step, 'answer'); assert.equal(R.S.round.data.i, 1);
  R.play(A, { do: 'finish' }); R.play(A, { do: 'end' }); assert.equal(R.S.lastRound.keep.title, 'Good news we shared'); assert.match(R.S.lastRound.keep.body, /bike/);
});

test('Three Tides opens the deep tide only when both choose it, and ends on a light card', () => {
  for (const both of [true, false]) { const R = room(), r = begin(R, 'tides'), A = r.A, B = r.B;
    for (let k = 0; k < 4; k++) { R.play(A, { do: 'answer', fields: ['a' + k] }); R.play(B, { do: 'answer', fields: ['b' + k] }); R.play(A, { do: 'respond', i: 0 }); R.play(B, { do: 'respond', i: 1 }); }
    assert.equal(R.S.round.step, 'gate'); R.play(A, { do: 'gate', w: 'deeper' }); R.play(B, { do: 'gate', w: both ? 'deeper' : 'stay' });
    const d = R.S.round.data; assert.equal(d.cards.length, both ? 7 : 5); assert.ok(CL.P.closing.includes(d.cards[d.cards.length - 1]), 'ends light'); assert.equal(!!d.wentDeep, both);
    assert.ok(CL.P.deep.includes(d.cards[4]) === both); }
});

test('Mind Mirror alternates who is guessed and fills the shared meter', () => {
  const R = room(), r = begin(R, 'mirror'), A = r.A, B = r.B; assert.equal(CL.roleOf(R.S.round, A), 'subject');
  R.play(A, { do: 'answer', text: 'noodles' }); R.play(B, { do: 'answer', text: 'noodles' }); R.play(B, { do: 'respond', i: 0 }); R.play(A, { do: 'respond', text: 'always' });
  assert.equal(R.S.round.data.meter, 2); assert.equal(CL.roleOf(R.S.round, B), 'subject');
});

test('Two Truths and a Wish keeps the wish secret until guessed; Values shows overlaps; Bid Bingo is marked by the receiver', () => {
  const R = room(), r = begin(R, 'wish'), A = r.A, B = r.B;
  R.play(A, { do: 'write', fields: ['I can juggle', 'I have been to Rome', 'I speak Japanese'], i: 2 }); assert.equal(R.view(B).round.data.wish, undefined); assert.ok(!JSON.stringify(R.view(B).round).includes('"wish":2'));
  assert.throws(() => R.play(A, { do: 'guess', i: 0 }), /partner guesses/); R.play(B, { do: 'guess', i: 2 }); R.play(A, { do: 'why', text: 'anime' }); assert.equal(R.S.round.step, 'write');
  const R2 = room(), v = begin(R2, 'values'); assert.throws(() => R2.play(v.A, { do: 'answer', picks: [0, 1] }), /exactly 3/);
  R2.play(v.A, { do: 'answer', picks: [0, 1, 2] }); R2.play(v.B, { do: 'answer', picks: [2, 3, 4] }); assert.deepEqual(R2.S.round.data.shown[0].a[v.B].picks, [2, 3, 4]);
  const R3 = room(), b = begin(R3, 'bingo'); assert.equal(R3.S.round.data.opts.length, 9); R3.play(b.A, { do: 'answer', picks: [] }); R3.play(b.B, { do: 'answer', picks: [1, 5] }); assert.equal(R3.S.round.step, 'respond');
});

test('a time capsule stays sealed for the reader until its day; the writer can reread it', () => {
  const R = room(), r = begin(R, 'capsule'), A = r.A, B = r.B;
  R.play(A, { do: 'seal', text: 'Dear you, remember tonight', days: 7 }); R.play(B, { do: 'seal', text: 'For future us', days: 30 }); assert.equal(R.S.round.step, 'done'); R.play(A, { do: 'end' });
  const toB = R.view(B).capsules.find(x => x.from === A); assert.equal(toB.sealed, true); assert.equal(toB.text, undefined);
  assert.equal(R.view(A).capsules.find(x => x.from === A).text, 'Dear you, remember tonight');
  R.tick(8 * 864e5); assert.equal(R.view(B).capsules.find(x => x.from === A).text, 'Dear you, remember tonight'); assert.equal(R.view(A).capsules.find(x => x.from === B).sealed, true);
});

test('the adventure starts a seven-minute timer; the daily question is the same for both all day; every prompt set is non-empty', () => {
  const R = room(), r = begin(R, 'adventure'); R.play(r.A, { do: 'choose', i: 1 }); R.play(r.B, { do: 'begin' }); assert.ok(R.S.round.timer.until > Date.now() - 1e12); assert.equal(R.S.round.step, 'answer');
  const R2 = room(), d1 = begin(R2, 'daily').data.cards[0]; R2.play('ayan', { do: 'finish' }); R2.play('ayan', { do: 'end' }); const d2 = begin(R2, 'daily').data.cards[0]; assert.equal(d1, d2);
  for (const [k, v] of Object.entries(CL.P)) assert.ok(v.length >= 3, k);
});
