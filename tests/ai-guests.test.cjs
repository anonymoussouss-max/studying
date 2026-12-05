// AI guests in the pavilion: explanations once per game, chat only after both agree. Synthetic identities only.
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../universe/core.js'), CT = require('../universe/content.js');
const T0 = Date.parse('2026-12-01T14:00:00Z');
function room() { const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; return S; }
let k = 0; const A = (S, mid, a, now) => O.apply(S, mid, Object.assign({ id: 'x' + (++k) }, a), now || T0);

test('every game has a detailed how-to for the guests to explain from', () => {
  for (const g of O.GAMES) { assert.ok(CT.HOW[g.id], g.id); assert.ok(CT.HOW[g.id].length > 120, g.id + ' is too short'); }
  assert.match(CT.HOW.ferry, /doesn’t press anything/);
});

test('a game is explained once, only by a guest on a cushion, and can be asked again', () => {
  let S = room();
  assert.throws(() => A(S, 'ayan', { type: 'guest.say', who: 'iroha', kind: 'explain', game: 'ferry', text: 'Hello' }), /cushion/);
  S = A(S, 'ayan', { type: 'guests', who: 'iroha' }).S; assert.equal(S.guests, 'iroha');
  assert.throws(() => A(S, 'ayan', { type: 'guest.say', who: 'kaguya', kind: 'explain', game: 'ferry', text: 'Hi' }), /cushion/);
  S = A(S, 'ayan', { type: 'guest.say', who: 'iroha', kind: 'explain', game: 'ferry', text: 'The map holder steers.', ai: true }).S;
  assert.equal(S.explained.ferry.who, 'iroha'); assert.equal(S.explained.ferry.ai, true);
  const last = S.chat[S.chat.length - 1]; assert.equal(last.guest, 'iroha'); assert.equal(last.game, 'ferry');
  const again = A(S, 'partner', { type: 'guest.say', who: 'iroha', kind: 'explain', game: 'ferry', text: 'Twice' }); assert.equal(again.stale, true);
  S = A(S, 'partner', { type: 'guest.say', who: 'iroha', kind: 'explain', game: 'ferry', text: 'Once more, slowly.', again: true }).S;
  assert.equal(S.explained.ferry.text, 'Once more, slowly.');
  assert.throws(() => A(S, 'ayan', { type: 'guest.say', who: 'iroha', kind: 'explain', game: 'nope', text: 'x' }), /unknown game/);
  // either of you can remove a guest line
  S = A(S, 'partner', { type: 'chat.del', msg: last.id }).S; assert.equal(S.chat.find(c => c.id === last.id).del, true);
});

test('guests join the chat only while invited and after every member agrees; either can withdraw', () => {
  let S = room(); S = A(S, 'ayan', { type: 'guests', who: 'both' }).S;
  const say = (S2, m) => A(S2, m || 'ayan', { type: 'guest.say', who: 'kaguya', kind: 'chat', text: 'Hi you two' });
  assert.throws(() => say(S), /both agreed/);
  S = A(S, 'ayan', { type: 'ai.consent', on: true }).S; assert.equal(O.viewFor(S, 'ayan', T0).aiReads, false); assert.throws(() => say(S), /both agreed/);
  S = A(S, 'partner', { type: 'ai.consent', on: true }).S; assert.equal(O.viewFor(S, 'partner', T0).aiReads, true);
  S = say(S).S; assert.equal(S.chat[S.chat.length - 1].guest, 'kaguya');
  S = A(S, 'partner', { type: 'ai.consent', on: false }).S; assert.equal(O.viewFor(S, 'ayan', T0).aiReads, false); assert.throws(() => say(S), /both agreed/);
  S = A(S, 'partner', { type: 'ai.consent', on: true }).S; S = A(S, 'ayan', { type: 'guests', who: 'none' }).S;
  assert.equal(O.viewFor(S, 'ayan', T0).aiReads, false, 'sending them home stops chat reading');
});
