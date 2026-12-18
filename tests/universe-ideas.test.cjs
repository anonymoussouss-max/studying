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

// ---- 18 Dec 2026: our songs, tonight's mood (with quiet evening), a round's moment saved to the wall, slow-turn games ----
test('our songs: either adds a track with a note; a repeated title replaces the note; only the one who added it can take it off', () => {
  const R = room();
  R.act('ayan', 'song.add', { title: 'Yellow', note: 'our drive home' });
  R.act('partner', 'song.add', { title: 'Fix You', note: '' });
  assert.equal(R.view('ayan').songs.length, 2); assert.equal(R.view('ayan').songs[0].note, 'our drive home');
  assert.equal(R.view('partner').songs.length, 2);
  R.act('ayan', 'song.add', { title: 'yellow', note: 'the first one, again' });
  assert.equal(R.S.songs.length, 2); assert.equal(R.S.songs.find(s => s.title === 'yellow').note, 'the first one, again');
  const other = R.S.songs.find(s => s.title === 'Fix You');
  assert.throws(() => R.act('ayan', 'song.del', { song: other.id }), /only the one who added it/);
  R.act('partner', 'song.del', { song: other.id }); assert.equal(R.S.songs.length, 1);
  assert.throws(() => R.act('ayan', 'song.add', { title: '', note: 'x' }), /give the song a name/);
});

test("tonight's mood is shared; quiet evening keeps the wheel and the dice to gentle games", () => {
  const R = room();
  R.act('ayan', 'mood.set', { mood: 'quiet' });
  assert.equal(R.view('partner').nightMood.mood, 'quiet');
  R.act('partner', 'mood.set', { mood: 'her' }); assert.equal(R.view('ayan').nightMood.mood, 'her', 'the latest pick is for both');
  R.act('partner', 'mood.set', { mood: 'quiet' });
  for (let i = 0; i < 8; i++) {
    const Q = room(); Q.act('ayan', 'mood.set', { mood: 'quiet' });
    Q.act('ayan', 'spin', { mood: 'quiet', basis: null }, 'qsp' + i);
    assert.ok(O.QUIET.has(Q.S.wheel.game), 'quiet spin ' + i + ' gave ' + Q.S.wheel.game);
  }
  const D = room(); D.act('ayan', 'mood.set', { mood: 'quiet' }); D.act('partner', 'dice', {}, 'qdice');
  assert.ok(O.QUIET.has(D.S.round.game), 'quiet dice gave ' + D.S.round.game);
  assert.throws(() => R.act('ayan', 'mood.set', { mood: 'nope' }), /unknown mood/);
  R.act('ayan', 'mood.clear', {}); assert.equal(R.view('ayan').nightMood, null);
});

test('a finished round can be saved straight to the wall as a moment, visible to both', () => {
  const R = room();
  R.act('ayan', 'moment.save', { game: 'chess', title: 'A draw after 40 moves', body: 'Neither of us would give in.' });
  const k = R.view('partner').keeps.find(x => x.kind === 'moment');
  assert.ok(k, 'both see the moment'); assert.equal(k.title, 'A draw after 40 moves'); assert.equal(k.body, 'Neither of us would give in.');
  assert.throws(() => R.act('ayan', 'moment.save', { game: 'chess', title: '', body: '' }), /nothing to keep/);
});

test('slow-turn: while the partner is away a board game can be started and a move left for later; a normal start is still refused', () => {
  const R = room(); O.presence(R.S, 'partner', -1, R.now, 'left');
  assert.throws(() => R.act('ayan', 'round.start', { game: 'chess' }), /needs both of you here/);
  R.act('ayan', 'round.start', { game: 'chess', slow: true });
  const r = R.S.round; assert.equal(r.game, 'chess'); assert.equal(r.slow, true);
  assert.equal(R.view('partner').round && R.view('partner').round.slow, true, 'the partner sees it waiting');
  R.act(r.A, 'play', { do: 'move', from: 'e2', to: 'e4' });
  assert.equal(R.S.round.data.turnColor, 'b', 'the move is kept');
  assert.equal(R.S.round.turn, r.B, 'now it waits for the partner');
  assert.throws(() => R.act(r.A, 'play', { do: 'move', from: 'e4', to: 'e5' }), /your turn|turn/i);
  // and a non-slow round cannot be played once the partner steps away
  const R2 = room(); R2.act('ayan', 'round.start', { game: 'chess' }); O.presence(R2.S, 'partner', -1, R2.now, 'left');
  assert.throws(() => R2.act(R2.S.round.A, 'play', { do: 'move', from: 'e2', to: 'e4' }), /stepped away/);
});
