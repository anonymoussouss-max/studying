// Our Little Universe, 13 Dec 2026 ideas: #72 rivalry, #71 question of the day, #73 Gu stage banner (opt-in). Synthetic room only.
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../universe/core.js'), AB = require('../universe/abilities.js');
const T0 = Date.parse('2026-12-04T22:00:00+05:30');
function room() {
  let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan', cup: 'celadon' }, partner: { role: 'partner', name: 'Moon', cup: 'rose' } };
  let now = T0, n = 0;
  const R = { get S() { return S; }, get now() { return now; }, tick(ms) { now += ms; O.tick(S, now); }, in(m) { O.presence(S, m, +1, now); },
    act(m, type, o, id) { const r = O.apply(S, m, Object.assign({ id: id || 't' + (++n), type }, o), now); S = r.S; return r; }, view(m) { return O.viewFor(S, m, now); } };
  R.in('ayan'); R.in('partner'); return R;
}
const startChess = R => { R.act('ayan', 'round.start', { game: 'chess' }); const r = R.S.round; if (r && r.ask) { R.act('ayan', 'ask.vote', { v: 'closer' }); R.act('partner', 'ask.vote', { v: 'closer' }); } return R.S.round; };
test('#72 rivalry: a won game counts for the winner, both see the same table; games with no winner add nothing', () => {
  const R = room(); const r = startChess(R); assert.ok(r && r.game === 'chess');
  R.act('ayan', 'play', { do: 'helper', who: 'kaguya' }); R.act('partner', 'play', { do: 'helper', who: 'iroha' });
  R.act(r.B, 'play', { do: 'resign' });
  assert.equal(R.S.round, null);
  const v = R.view('partner').rival.chess; assert.equal(v.w[r.A], 1); assert.equal(v.d, 0); assert.equal(v.last.w, r.A);
  assert.deepEqual(R.view('ayan').rival, R.view('partner').rival);
  const r2 = startChess(R); R.act('ayan', 'play', { do: 'helper', who: 'kaguya' }); R.act('partner', 'play', { do: 'helper', who: 'iroha' });
  R.act('ayan', 'play', { do: 'offerdraw' }); R.act('partner', 'play', { do: 'acceptdraw' });
  assert.equal(R.view('ayan').rival.chess.d, 1, 'a draw counts as level');
  startChess(R); R.act('ayan', 'round.abandon', {}); assert.equal(R.view('ayan').rival.chess.d + R.view('ayan').rival.chess.w[r.A], 2, 'an abandoned game adds nothing');
});
test('#71 question of the day: sealed until both answer, then both show; editing allowed until then; a half-answered day never opens', () => {
  const R = room(); let v = R.view('ayan'); assert.ok(v.qod.q && v.qod.mine === null && !v.qod.partnerIn && v.qod.both === null);
  assert.throws(() => R.act('ayan', 'qod.answer', { text: '  ' }));
  R.act('ayan', 'qod.answer', { text: 'the rain' }); R.act('ayan', 'qod.answer', { text: 'the rain, really' });
  v = R.view('partner'); assert.equal(v.qod.partnerIn, true); assert.equal(v.qod.both, null); assert.ok(!JSON.stringify(v).includes('the rain'), 'sealed from her');
  R.act('partner', 'qod.answer', { text: 'tea' });
  v = R.view('ayan'); assert.deepEqual(v.qod.both, { ayan: 'the rain, really', partner: 'tea' });
  assert.throws(() => R.act('ayan', 'qod.answer', { text: 'change' }), /sealed/);
  // next day: yesterday moves to past; a day only one answered stays sealed for good
  R.tick(864e5); v = R.view('partner'); assert.equal(v.qod.mine, null); assert.equal(v.qod.past.length, 1); assert.equal(v.qod.past[0].ans.partner, 'tea');
  R.act('partner', 'qod.answer', { text: 'only me' }); R.tick(864e5); R.act('ayan', 'qod.answer', { text: 'new day' });
  v = R.view('ayan'); assert.ok(!JSON.stringify(v).includes('only me'));
  assert.notEqual(R.view('ayan').qod.q, undefined);
});
test('#73 Gu banner: off by default; only Ayan turns it on; Claire sees new or grown Gu (name and stage only) once', () => {
  const R = room(), [a, b] = AB.filter(x => !x.p);
  R.act('ayan', 'gu.publish', { earned: [{ k: a.k, stage: 'obtained' }] });
  R.act('ayan', 'gu.publish', { earned: [{ k: a.k, stage: 'learning' }] });
  assert.equal(R.view('partner').guGrow, null, 'off by default');
  assert.throws(() => R.act('partner', 'gu.banner', { on: true }), /only Ayan/);
  R.act('ayan', 'gu.banner', { on: true });
  R.act('ayan', 'gu.publish', { earned: [{ k: a.k, stage: 'learning' }] }); assert.equal(R.view('partner').guGrow, null, 'no change, no banner');
  R.act('ayan', 'gu.publish', { earned: [{ k: a.k, stage: 'proof' }, { k: b.k, stage: 'obtained' }] }, 'g1');
  const g = R.view('partner').guGrow; assert.equal(g.items.length, 2); assert.deepEqual(Object.keys(g.items[0]).sort(), ['k', 'n', 'stage']);
  assert.equal(R.view('ayan').guGrow, null, 'Ayan does not get his own banner');
  R.act('partner', 'gu.grow.seen', { grow: g.id }); assert.equal(R.view('partner').guGrow, null);
  R.act('ayan', 'gu.publish', { earned: [{ k: a.k, stage: 'learning' }, { k: b.k, stage: 'obtained' }] }); assert.equal(R.view('partner').guGrow, null, 'a stage going down is not growth');
  R.act('ayan', 'gu.publish', { earned: [{ k: a.k, stage: 'proven' }, { k: b.k, stage: 'obtained' }] }); assert.ok(R.view('partner').guGrow);
  R.act('ayan', 'gu.banner', { on: false }); assert.equal(R.view('partner').guGrow, null);
});
