// First shared visit: the ready gate and the guided tour. Disposable identities only.
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../universe/core.js');
function room() { const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; return S; }
const both = (S, t) => { O.presence(S, 'ayan', +1, t); O.presence(S, 'partner', +1, t); return S; };
let n = 0; const go = (S, m, type, o, t) => O.apply(S, m, Object.assign({ id: 'a' + (++n), type }, o || {}), t);
const step = (S, m, type, o, t) => go(S, m, type, o, t).S;
const fp = S => JSON.stringify({ round: S.round, chat: S.chat, mems: S.mems, keeps: S.keeps, night: S.night, notes: S.notes, gifts: S.gifts, music: S.music, guests: S.guests, gu: S.gu, evenings: S.evenings, recent: S.recent, dice: S.dice });

test('a solo visit leaves the tour on offer; ready needs both people, counted per identity', () => {
  let S = room(); O.presence(S, 'ayan', +1, 1); O.presence(S, 'ayan', +1, 1); // two Ayan devices
  S = step(S, 'ayan', 'tour.ready', { on: true }, 2); assert.equal(S.tour, null);
  assert.deepEqual(O.viewFor(S, 'ayan', 3).tourGate.ready, { ayan: true, partner: false });
  const again = go(S, 'ayan', 'tour.ready', { on: true }, 4); assert.equal(again.stale, true, 'a second Ayan tab is the same person');
  assert.equal(O.viewFor(S, 'ayan', 5).tourDone, false);
});
test('either can ready first; undo works; the second ready creates exactly one tour', () => {
  let S = both(room(), 1); S = step(S, 'partner', 'tour.ready', {}, 2); S = step(S, 'partner', 'tour.ready', { on: false }, 3);
  assert.equal(O.viewFor(S, 'ayan', 4).tourGate.ready.partner, false);
  S = step(S, 'partner', 'tour.ready', {}, 5); S = step(S, 'ayan', 'tour.ready', {}, 6); assert.ok(S.tour); const id = S.tour.id;
  const late = go(S, 'partner', 'tour.ready', {}, 7); assert.equal(late.stale, true); assert.equal(late.S.tour.id, id);
});
test('a ready signal from an earlier visit is not current', () => {
  let S = both(room(), 1); S = step(S, 'ayan', 'tour.ready', {}, 2);
  O.presence(S, 'partner', -1, 3); O.tick(S, 3 + O.GRACE + 1); O.presence(S, 'partner', +1, 3 + O.GRACE + 2); // a new shared visit
  S = step(S, 'partner', 'tour.ready', {}, 3 + O.GRACE + 3); assert.equal(S.tour, null, 'Ayan has to say ready again');
});
test('Later closes the gate for this visit; the menu reopens it', () => {
  let S = both(room(), 1); S = step(S, 'ayan', 'tour.later', {}, 2); assert.equal(O.viewFor(S, 'partner', 3).tourGate.later, true);
  S = step(S, 'partner', 'tour.open', {}, 4); assert.equal(O.viewFor(S, 'partner', 5).tourGate.later, false);
});
test('stops: designated actor, shared result, mixed ack/skip advances, skip hands the try over; the tour touches nothing live', () => {
  let S = both(room(), 1); const before = fp(S);
  S = step(S, 'ayan', 'tour.ready', {}, 2); S = step(S, 'partner', 'tour.ready', {}, 3);
  assert.throws(() => go(S, 'ayan', 'tour.do', { step: 0 }, 4), /Claire tries this one/);
  assert.throws(() => go(S, 'ayan', 'tour.ack', { step: 0 }, 4), /try it first/);
  S = step(S, 'partner', 'tour.do', { step: 0 }, 5); assert.equal(go(S, 'partner', 'tour.do', { step: 0 }, 5).stale, true);
  assert.ok(O.viewFor(S, 'ayan', 6).tour.res[0], 'Ayan sees the tea');
  S = step(S, 'ayan', 'tour.ack', { step: 0 }, 7); assert.equal(S.tour.step, 0); S = step(S, 'partner', 'tour.ack', { step: 0, how: 'skip' }, 8); assert.equal(S.tour.step, 1);
  // stop 2: Ayan skips, so Claire may roll; both see Midnight Radio
  S = step(S, 'ayan', 'tour.ack', { step: 1, how: 'skip' }, 9); S = step(S, 'partner', 'tour.do', { step: 1 }, 10);
  assert.equal(O.viewFor(S, 'ayan', 11).tour.res[1].game, 'radio'); S = step(S, 'partner', 'tour.ack', { step: 1 }, 12); assert.equal(S.tour.step, 2);
  S = step(S, 'ayan', 'tour.do', { step: 2 }, 13); S = step(S, 'ayan', 'tour.ack', { step: 2 }, 14); S = step(S, 'partner', 'tour.ack', { step: 2 }, 15);
  assert.throws(() => go(S, 'ayan', 'tour.do', { step: 3 }, 16), /own screen/); S = step(S, 'ayan', 'tour.ack', { step: 3 }, 16); S = step(S, 'partner', 'tour.ack', { step: 3 }, 17);
  S = step(S, 'partner', 'tour.do', { step: 4 }, 18); S = step(S, 'ayan', 'tour.ack', { step: 4 }, 19); S = step(S, 'partner', 'tour.ack', { step: 4 }, 20); assert.equal(S.tour.step, 5);
  S = step(S, 'ayan', 'tour.ack', { step: 5 }, 21); assert.equal(S.tour.away.ayan, true); assert.equal(S.tourDone, false);
  S = step(S, 'partner', 'tour.ack', { step: 5 }, 22); assert.equal(S.tour, null); assert.equal(S.tourDone, true);
  assert.equal(fp(S), before, 'no rounds, chat, memories, keepsakes, notes, music, guests, Gu or evening count');
});
test('leave pauses; return restores the same stop; a disconnect keeps the stop; replay after completion', () => {
  let S = both(room(), 1); S = step(S, 'ayan', 'tour.ready', {}, 2); S = step(S, 'partner', 'tour.ready', {}, 3);
  S = step(S, 'partner', 'tour.do', { step: 0 }, 4); S = step(S, 'partner', 'tour.leave', {}, 5);
  assert.throws(() => go(S, 'partner', 'tour.ack', { step: 0 }, 6), /return to the tour/);
  S = step(S, 'ayan', 'tour.ack', { step: 0 }, 6); assert.equal(S.tour.step, 0, 'waits for Claire');
  O.presence(S, 'partner', -1, 7); O.tick(S, 7 + O.GRACE + 5); O.presence(S, 'partner', +1, 7 + O.GRACE + 9);
  S = step(S, 'partner', 'tour.open', {}, 7 + O.GRACE + 10); assert.equal(S.tour.step, 0); assert.ok(S.tour.res[0]);
  S = step(S, 'partner', 'tour.ack', { step: 0 }, 7 + O.GRACE + 11); assert.equal(S.tour.step, 1);
  S.tour = null; S.tourDone = true; assert.equal(O.viewFor(S, 'ayan', 9e9).tourDone, true);
  S = step(S, 'ayan', 'tour.open', {}, 9e9); assert.equal(O.viewFor(S, 'ayan', 9e9).tourGate.open, true, 'Replay guided tour reopens the gate');
});
