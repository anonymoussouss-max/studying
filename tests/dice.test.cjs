// Rose dice: the server rolls once per request and starts that game, so both screens reveal the same one.
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../universe/core.js');
function room(both = true) { const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; O.presence(S, 'ayan', +1, 1); if (both) O.presence(S, 'partner', +1, 1); return S; }

test('one roll starts one game, and both players see the same roll', () => {
  let S = O.apply(room(), 'ayan', { id: 'd1', type: 'dice' }, 10).S;
  assert.ok(S.round && S.round.status === 'active' && S.round.game === S.dice.game);
  const a = O.viewFor(S, 'ayan', 11), b = O.viewFor(S, 'partner', 11);
  assert.equal(a.dice.id, 'd1'); assert.equal(b.dice.game, a.dice.game); assert.equal(b.dice.title, O.GAME[a.dice.game].title);
});

test('a simultaneous click joins the roll, and a retry changes nothing', () => {
  const S = O.apply(room(), 'ayan', { id: 'd1', type: 'dice' }, 10).S;
  const b = O.apply(S, 'partner', { id: 'd2', type: 'dice' }, 12); assert.ok(b.stale); assert.equal(b.S, S);
  const c = O.apply(S, 'ayan', { id: 'd1', type: 'dice' }, 13); assert.ok(c.dup); assert.equal(c.S.round.id, S.round.id);
});

test('alone, the rose only picks games that can be played alone; a long-settled roll is not shown again', () => {
  for (let i = 0; i < 40; i++) { const S = O.apply(room(false), 'ayan', { id: 's' + i, type: 'dice' }, 10).S; assert.ok(O.GAME[S.dice.game].solo, S.dice.game); }
  const S = O.apply(room(), 'ayan', { id: 'd1', type: 'dice' }, 10).S;
  assert.equal(O.viewFor(S, 'partner', 10 + 61000).dice, null);
});

test('rolling with a game already on the table is refused', () => {
  let S = O.apply(room(), 'ayan', { id: 'r', type: 'round.start', game: 'museum' }, 5).S;
  assert.throws(() => O.apply(S, 'ayan', { id: 'd1', type: 'dice' }, 10000));
});
