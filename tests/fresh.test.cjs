// Fresh every night: a game never repeats a setup until its whole list has been used, and a round can be re-dealt before anyone plays.
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../universe/core.js'), { C } = require('../universe/content.js');
function room() { const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; O.presence(S, 'ayan', +1, 1); O.presence(S, 'partner', +1, 1); return S; }

test('alibi charges do not repeat until every one has been dealt, then the list starts over', () => {
  let S = room(), t = 10; const seen = [];
  for (let i = 0; i < C.alibi.length; i++) {
    S = O.apply(S, 'ayan', { id: 'a' + i, type: 'round.start', game: 'alibi' }, t++).S; seen.push(S.round.data.charge);
    S = O.apply(S, 'ayan', { id: 'x' + i, type: 'round.abandon' }, t++).S;
  }
  assert.equal(new Set(seen).size, C.alibi.length, 'every charge once');
  S = O.apply(S, 'ayan', { id: 'again', type: 'round.start', game: 'alibi' }, t++).S;
  assert.ok(C.alibi.some(a => a.charge === S.round.data.charge), 'after a full cycle it deals again');
});

test('Deal another gives a different setup before anyone plays, and is refused once the round has started', () => {
  let S = room();
  S = O.apply(S, 'ayan', { id: 'r1', type: 'round.start', game: 'museum' }, 5).S; const first = S.round.data.prompt;
  S = O.apply(S, 'partner', { id: 'd1', type: 'round.redeal' }, 6).S;
  assert.equal(S.round.game, 'museum'); assert.notEqual(S.round.data.prompt, first); assert.equal(S.round.deals, 1);
  S = O.apply(S, 'ayan', { id: 'r2', type: 'round.abandon' }, 7).S;
  S = O.apply(S, 'ayan', { id: 'r3', type: 'round.start', game: 'alibi' }, 8).S;
  S = O.apply(S, S.round.A, { id: 'p1', type: 'play', do: 'plant', i: 1 }, 9).S;
  assert.equal(S.round.acts, 1); assert.throws(() => O.apply(S, 'ayan', { id: 'd2', type: 'round.redeal' }, 10), e => !!e.room);
});

test('the bigger lists have no duplicates', () => {
  const key = x => typeof x === 'string' ? x : JSON.stringify(x);
  for (const k of ['scales', 'dark', 'alibi', 'radioProblems', 'halfway', 'counterfeit', 'creatures', 'tribunal', 'sameMemory', 'museum', 'radioWords'])
    assert.equal(new Set(C[k].map(key)).size, C[k].length, k);
});
