// Gu powers in Our Little Universe (dual-desk spec, part X): one interface for both catalogues, modes, loadouts, limits
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const O = require('../universe/core.js'), GE = require('../universe/gu-effects.js');
const claire = fs.readFileSync(path.join(__dirname, '..', 'claire.html'), 'utf8');
function room() { const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; O.presence(S, 'ayan', +1, 1); O.presence(S, 'partner', +1, 1); return S; }
const go = (S, m, act, t) => O.apply(S, m, act, t).S;

test('collection size sets equip slots and activations (1–4: 1/1, 5–14: 2/1, 15–29: 3/2, 30+: 4/2)', () => {
  assert.deepEqual([0, 1, 4, 5, 14, 15, 29, 30, 100].map(n => [GE.load(n).slots, GE.load(n).acts]), [[0, 0], [1, 1], [1, 1], [2, 1], [2, 1], [3, 2], [3, 2], [4, 2], [4, 2]]);
});

test('modes: anyone choosing Classic means no powers; Cooperative needs both', () => {
  let S = room();
  assert.equal(GE.mode(S), 'cultivation');
  S = go(S, 'ayan', { id: 'm1', type: 'gu.mode', mode: 'coop' }, 5); assert.equal(GE.mode(S), 'cultivation');
  S = go(S, 'partner', { id: 'm2', type: 'gu.mode', mode: 'coop' }, 6); assert.equal(GE.mode(S), 'coop');
  S = go(S, 'partner', { id: 'm3', type: 'gu.mode', mode: 'classic' }, 7); assert.equal(GE.mode(S), 'classic');
  S = go(S, 'ayan', { id: 'r1', type: 'round.start', game: 'question' }, 8);
  assert.throws(() => O.apply(S, 'ayan', { id: 'g1', type: 'gu.use', key: 'm11:Sets' }, 9), /Classic mode/, 'Classic turns off Ayan\'s Gu too');
});

test('Claire publishes only a count and her equipped Gu, capped by her slots; only Claire can', () => {
  let S = room();
  assert.throws(() => O.apply(S, 'ayan', { id: 'p0', type: 'gu.claire.publish', n: 3, equip: [{ id: 'c001' }] }, 2), /only Claire/);
  S = go(S, 'partner', { id: 'p1', type: 'gu.claire.publish', n: 6, equip: [{ id: 'c001', stage: 3, task: 'secret essay' }, { id: 'c001' }, { id: 'nope' }, { id: 'c012', stage: 1 }, { id: 'c002' }] }, 3);
  assert.deepEqual(S.claireGu.equip, [{ id: 'c001', stage: 3 }, { id: 'c012', stage: 1 }], 'two slots at 6 Gu; no duplicates, no unknown ids');
  const v = O.viewFor(S, 'ayan', 4);
  assert.equal(v.claireGu.n, 5, 'only the bracket (1, 5, 15, 30) of her collection'); assert.ok(!('at' in v.claireGu), 'nor when it changed'); assert.ok(!JSON.stringify(v).includes('secret essay'), 'never the tasks behind them');
});

test('First Wick rerolls the rose dice once, before the rolled game begins; one activation per match', () => {
  let S = room();
  S = go(S, 'partner', { id: 'p1', type: 'gu.claire.publish', n: 1, equip: [{ id: 'c001', stage: 1 }] }, 2);
  S = go(S, 'ayan', { id: 'd1', type: 'dice' }, 10);
  const first = S.round.game;
  assert.throws(() => O.apply(S, 'ayan', { id: 'u0', type: 'gu.claire.use', gid: 'c001' }, 11), /Claire's Gu/, 'outside cooperative mode only Claire uses her Gu');
  S = go(S, 'partner', { id: 'u1', type: 'gu.claire.use', gid: 'c001' }, 12);
  assert.notEqual(S.round.game, first); assert.equal(S.dice.game, S.round.game); assert.equal(S.round.id, 'd1');
  assert.match(S.round.cguLog[0].what, /rerolled/);
  assert.throws(() => O.apply(S, 'partner', { id: 'u2', type: 'gu.claire.use', gid: 'c001' }, 13), /Already used|activation/);
  // a game picked by hand has no dice to reroll: ordinary play
  let T = room(); T = go(T, 'partner', { id: 'p1', type: 'gu.claire.publish', n: 1, equip: [{ id: 'c001' }] }, 2);
  T = go(T, 'ayan', { id: 'r1', type: 'round.start', game: 'question' }, 10);
  assert.equal(GE.claireList(T, T.round, 'partner', 11)[0].ok, false);
});

test('a timed Gu adds its seconds to a running round timer; an ascended one adds a small bonus once; cooperative lets Ayan use it', () => {
  let S = room();
  S = go(S, 'partner', { id: 'p1', type: 'gu.claire.publish', n: 15, equip: [{ id: 'c012', stage: 3 }, { id: 'c032', stage: 1 }] }, 2);
  S = go(S, 'ayan', { id: 'm1', type: 'gu.mode', mode: 'coop' }, 3); S = go(S, 'partner', { id: 'm2', type: 'gu.mode', mode: 'coop' }, 3); // the game is dealt in cooperative mode
  S = go(S, 'ayan', { id: 'r1', type: 'round.start', game: 'question' }, 10);
  S = go(S, 'ayan', { id: 't1', type: 'round.timer', mins: 2 }, 11);
  const until = S.round.timer.until;
  S = go(S, 'partner', { id: 'u1', type: 'gu.claire.use', gid: 'c012' }, 12);
  assert.equal(S.round.timer.until, until + 10000, 'five seconds, plus five for being fully refined');
  assert.throws(() => O.apply(S, 'partner', { id: 'u2', type: 'gu.claire.use', gid: 'c032' }, 13), /One power per turn/);
  S.round.moves = { ayan: 1 }; // Ayan (the other person) made a move: a new turn
  S = go(S, 'ayan', { id: 'u3', type: 'gu.claire.use', gid: 'c032' }, 15);
  assert.equal(S.round.timer.until, until + 20000, 'Focus Bat: ten seconds, used by Ayan in cooperative mode');
  assert.throws(() => O.apply(S, 'partner', { id: 'u4', type: 'gu.claire.use', gid: 'c012' }, 16), /Already used|activations/);
});

test('powers that no room game supports are never offered as usable', () => {
  let S = room();
  S = go(S, 'partner', { id: 'p1', type: 'gu.claire.publish', n: 1, equip: [{ id: 'c002' }] }, 2);
  S = go(S, 'ayan', { id: 'r1', type: 'round.start', game: 'question' }, 10);
  const it = GE.claireList(S, S.round, 'partner', 11)[0];
  assert.equal(it.ok, false); assert.match(it.why, /play goes on as usual/);
});

test('Claire\'s desk: one reward per task, her shelf is her loadout, and the companions only propose', () => {
  assert.match(claire, /if \(x\.done && !x\.claimed\) \{ x\.claimed = true;/);
  assert.match(claire, /type: 'gu\.claire\.publish', n, equip/);
  assert.match(claire, /data-a="aiyes"/);
  assert.match(claire, /this is Claire\\'s own desk, not Ayan\\'s/);
});
