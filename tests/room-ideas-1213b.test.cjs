'use strict';
// Our Little Universe, 13 Dec 2026 ideas 1–3: "open when…" letters, the next visit with a shared list, each person's clock. Synthetic room only.
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../universe/core.js');
function room() {
  let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan', cup: 'celadon' }, partner: { role: 'partner', name: 'Moon', cup: 'rose' } }; let now = Date.parse('2026-12-13T16:00:00+05:30'), n = 0;
  const R = { get S() { return S; }, act(m, type, o) { const r = O.apply(S, m, Object.assign({ id: 'x' + (++n), type }, o), now); S = r.S; return r; }, view(m) { return O.viewFor(S, m, now); }, tick(ms) { now += ms; } };
  O.presence(S, 'ayan', +1, now); O.presence(S, 'partner', +1, now); return R;
}
test('an open-when letter stays sealed for its reader until opened; the writer can take back only an unopened one', () => {
  const R = room(); R.act('ayan', 'ow.write', { when: 'you can’t sleep', text: 'Count the stars with me.' });
  let v = R.view('partner').openWhen; assert.equal(v.length, 1); assert.equal(v[0].sealed, true); assert.equal(v[0].text, undefined); assert.equal(v[0].when, 'you can’t sleep');
  assert.equal(R.view('ayan').openWhen[0].text, 'Count the stars with me.');
  assert.throws(() => R.act('ayan', 'ow.open', { ow: v[0].id }), /not your letter/);
  R.act('partner', 'ow.open', { ow: v[0].id }); v = R.view('partner').openWhen; assert.equal(v[0].text, 'Count the stars with me.'); assert.ok(v[0].openedAt);
  assert.throws(() => R.act('ayan', 'ow.remove', { ow: v[0].id }), /unopened/);
  R.act('ayan', 'ow.write', { when: 'you miss me', text: 'Second one' }); const id2 = R.view('ayan').openWhen[1].id; R.act('ayan', 'ow.remove', { ow: id2 }); assert.equal(R.view('partner').openWhen.length, 1);
  assert.throws(() => R.act('ayan', 'ow.write', { when: 'whenever', text: 'x y' }), /pick when/);
});
test('the next visit: either sets the date, both share one list, ticks and removals', () => {
  const R = room(); R.act('partner', 'meet.date', { date: '2027-01-20' }); assert.equal(R.view('ayan').meet.date, '2027-01-20'); assert.equal(R.view('ayan').meet.by, 'partner');
  assert.throws(() => R.act('ayan', 'meet.date', { date: '20 Jan' }), /pick a date/);
  R.act('ayan', 'meet.add', { text: 'Make chai together' }); R.act('partner', 'meet.add', { text: 'Sunrise walk' });
  const L = R.view('partner').meet.list; assert.deepEqual(L.map(x => x.text), ['Make chai together', 'Sunrise walk']);
  R.act('partner', 'meet.done', { item: L[0].id, on: true }); assert.equal(R.view('ayan').meet.list[0].done, true);
  R.act('ayan', 'meet.del', { item: L[1].id }); assert.equal(R.view('ayan').meet.list.length, 1);
  R.act('ayan', 'meet.date', { date: null }); assert.equal(R.view('partner').meet.date, null);
});
test('each person reports their own time zone; bad ones are refused', () => {
  const R = room(); R.act('ayan', 'tz.set', { zone: 'Asia/Kolkata', off: 330 }); R.act('partner', 'tz.set', { zone: 'Europe/London', off: 0 });
  assert.deepEqual(Object.fromEntries(Object.entries(R.view('ayan').tzs).map(([k, v]) => [k, v.zone])), { ayan: 'Asia/Kolkata', partner: 'Europe/London' });
  assert.throws(() => R.act('ayan', 'tz.set', { zone: '<script>', off: 0 }), /time zone/);
  assert.equal(R.act('ayan', 'tz.set', { zone: 'Asia/Kolkata', off: 330 }).stale, true, 'the same zone again changes nothing');
});
test('an older room without the new fields still works', () => {
  const R = room(); delete R.S.openWhen; delete R.S.meet; delete R.S.tzs; const v = R.view('ayan'); assert.deepEqual(v.openWhen, []); assert.equal(v.meet.date, null);
  R.act('ayan', 'meet.add', { text: 'Picnic' }); R.act('ayan', 'ow.write', { when: 'you’re sad', text: 'Hi love' }); R.act('ayan', 'tz.set', { zone: 'UTC', off: 0 }); assert.equal(R.view('partner').openWhen.length, 1);
});
