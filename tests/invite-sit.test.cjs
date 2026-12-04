// Invitations under the cup (both ways) and sitting together. Run: node --test tests/invite-sit.test.cjs
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../universe/core.js');
function room() { const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; return S; }
test('an invitation goes each way, once per id, undated, and can be opened, saved or put away by its recipient', () => {
  let S = room();
  S = O.apply(S, 'ayan', { id: 'i1', type: 'invite', words: 'One song next time?' }, 10).S;
  S = O.apply(S, 'ayan', { id: 'i1', type: 'invite', words: 'One song next time?' }, 11).S; // retry
  S = O.apply(S, 'partner', { id: 'i2', type: 'invite', words: 'Tea together tomorrow?' }, 12).S;
  assert.equal(S.invites.length, 2);
  assert.deepEqual(O.viewFor(S, 'partner', 13).invites.find(g => g.id === 'i1'), { id: 'i1', from: 'ayan', to: 'partner', words: 'One song next time?', at: 10, st: 'new' });
  assert.equal(O.viewFor(S, 'ayan', 13).invites.find(g => g.id === 'i2').st, 'new', 'it arrives at once, no shared visit needed');
  S = O.apply(S, 'partner', { id: 's1', type: 'invite.set', inv: 'i1', st: 'saved' }, 20).S;
  assert.equal(O.viewFor(S, 'ayan', 21).invites.find(g => g.id === 'i1').st, 'saved', 'the sender sees it was saved');
  S = O.apply(S, 'ayan', { id: 's2', type: 'invite.set', inv: 'i2', st: 'away' }, 22).S;
  assert.throws(() => O.apply(S, 'ayan', { id: 's3', type: 'invite.set', inv: 'i1', st: 'open' }, 23), 'only the recipient');
  assert.throws(() => O.apply(S, 'ayan', { id: 's4', type: 'invite', words: '  ' }, 24), 'not empty');
});
test('sitting together: tea, a waiting note and getting up; nothing about study is needed or stored', () => {
  let S = room();
  S = O.apply(S, 'ayan', { id: 'a', type: 'sit', op: 'wait', text: 'Here with tea, no rush' }, 10).S;
  S = O.apply(S, 'partner', { id: 'b', type: 'sit', op: 'tea' }, 20).S;
  const v = O.viewFor(S, 'partner', 21).sit;
  assert.equal(v.on, true); assert.equal(v.wait.text, 'Here with tea, no rush'); assert.equal(v.tea.partner, 20);
  S = O.apply(S, 'ayan', { id: 'c', type: 'sit', op: 'end' }, 30).S;
  assert.equal(O.viewFor(S, 'ayan', 31).sit.on, false);
  assert.equal(O.apply(S, 'ayan', { id: 'd', type: 'sit', op: 'end' }, 32).stale, true);
});
test('a plot keepsake keeps only a small clamped drawing, and still needs both to agree', () => {
  let S = room(); const p = Array.from({ length: 400 }, (_, i) => [i, i === 5 ? 'x' : 500]);
  S = O.apply(S, 'ayan', { id: 'k1', type: 'keep.propose', kind: 'plot', title: 'A transit I measured', body: 'Depth ≈ 1%', plot: { p, base: 480, dip: 9999, file: 'secret.csv' } }, 10).S;
  const k = S.keeps[0]; assert.equal(k.plot.p.length, 299, 'at most 300, bad points dropped'); assert.equal(k.plot.base, 480); assert.equal(k.plot.dip, null);
  assert.deepEqual(Object.keys(k.plot).sort(), ['base', 'dip', 'p']);
  assert.equal(O.viewFor(S, 'partner', 11).keeps[0].approved, false);
});
