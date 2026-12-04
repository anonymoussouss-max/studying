// A petal for Claire: one gift per id, waits for a shared visit, only the chosen words travel, she opens it herself.
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../universe/core.js');
function room() { const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; return S; }
test('a petal left while apart waits through a solo visit and arrives on the next shared visit, once', () => {
  let S = room(); O.presence(S, 'ayan', +1, 1);
  S = O.apply(S, 'ayan', { id: 'gift-1', type: 'petal', words: 'Thinking of you', mark: 3, minutes: 40, gentle: true }, 10).S;
  S = O.apply(S, 'ayan', { id: 'gift-1', type: 'petal', words: 'Thinking of you' }, 11).S; // retry from another device
  assert.equal(S.gifts.length, 1);
  assert.deepEqual(Object.keys(S.gifts[0]).sort(), ['at', 'deliveredAt', 'from', 'id', 'st', 'to', 'visit', 'words'], 'no study fields are stored');
  const T = 20 + O.GRACE + 1000; O.presence(S, 'ayan', -1, 20); O.tick(S, T); O.presence(S, 'partner', +1, T); O.tick(S, T); // Claire alone
  assert.equal(O.viewFor(S, 'partner', T + 1).gifts.length, 0, 'a solo visit leaves it waiting');
  O.presence(S, 'ayan', +1, T + 10); O.tick(S, T + 10); // together
  const v = O.viewFor(S, 'partner', T + 11).gifts; assert.equal(v.length, 1); assert.equal(v[0].st, 'delivered'); assert.equal(v[0].words, undefined, 'folded until she opens it');
  S = O.apply(S, 'partner', { id: 'o1', type: 'petal.open', petal: 'gift-1' }, T + 20).S;
  assert.equal(O.viewFor(S, 'partner', T + 21).gifts[0].words, 'Thinking of you');
  assert.equal(O.viewFor(S, 'ayan', T + 21).gifts[0].st, 'opened');
});
test('when you are already together the petal arrives now; only the recipient can open it', () => {
  let S = room(); O.presence(S, 'ayan', +1, 1); O.presence(S, 'partner', +1, 1); O.tick(S, 2);
  S = O.apply(S, 'ayan', { id: 'g2', type: 'petal', words: '' }, 5).S;
  assert.equal(S.gifts[0].st, 'delivered');
  assert.throws(() => O.apply(S, 'ayan', { id: 'o', type: 'petal.open', petal: 'g2' }, 6));
});
