// The study journal in the pavilion: Ayan's numbers stay on Ayan's device; Claire sees only a page Ayan tucked in. Synthetic identities only.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const O = require('../universe/core.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
const T0 = Date.parse('2026-12-01T14:00:00Z');
function room() { const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; return S; }
let k = 0; const A = (S, mid, a) => O.apply(S, mid, Object.assign({ id: 'p' + (++k) }, a), T0);

test('only Ayan leaves pages; each is addressed to Claire and a retry with the same send id adds nothing', () => {
  let S = room();
  assert.throws(() => A(S, 'partner', { type: 'page', text: 'hi' }), /only Ayan/);
  assert.throws(() => A(S, 'ayan', { type: 'page', text: '   ' }), /empty/);
  const act = { id: 'send-1', type: 'page', title: 'Something I learned', text: 'A tiny dip in a star’s light means a world passed in front of it.' };
  S = O.apply(S, 'ayan', act, T0).S; assert.equal(S.pages.length, 1); assert.equal(S.pages[0].to, 'partner');
  const again = O.apply(S, 'ayan', act, T0 + 5000); assert.equal(again.S.pages.length, 1, 'same send id: still one page');
});

test('Claire’s view holds only the page: before sending there is nothing, after sending just title and words', () => {
  let S = room();
  const before = O.viewFor(S, 'partner', T0); assert.deepEqual(before.pages, []);
  S = A(S, 'ayan', { type: 'page', title: 'A small win', text: 'I finished the lecture I kept coming back to.' }).S;
  const v = O.viewFor(S, 'partner', T0), json = JSON.stringify(v);
  assert.deepEqual(Object.keys(v.pages[0]).sort(), ['from', 'id', 'st', 'text', 'title']);
  for (const word of ['chain', 'olu-journal', 'todayMin', 'bookmark', 'weekDays']) assert.ok(!json.includes(word), word + ' leaked into Claire’s view');
  S = A(S, 'partner', { type: 'page.open', page: v.pages[0].id }).S;
  assert.equal(O.viewFor(S, 'ayan', T0).pages[0].st, 'opened');
  assert.equal(A(S, 'partner', { type: 'page.open', page: v.pages[0].id }).stale, true);
  assert.throws(() => A(S, 'ayan', { type: 'page.open', page: v.pages[0].id }), /not yours/);
});

test('the desk writes the journal summary with its own rules, and the pavilion reads it only on Ayan’s side', () => {
  const desk = read('index.html'), pav = read('universe.html');
  const i = desk.indexOf('function journalSnap()'), seg = desk.slice(i, i + 2200);
  assert.ok(i > 0 && seg.includes('C.history(h,d,iso)') && seg.includes('C.minutes(h,d,x)') && seg.includes('const iso=today()'), 'canonical history, minutes and study day');
  assert.ok(desk.includes("localStorage.setItem('olu-journal-v1',JSON.stringify(journalSnap()))"));
  assert.ok(pav.includes("const jSnap = () => { if (ME() !== 'ayan') return null;"), 'Claire’s side never reads it');
  assert.ok(!/fetch\([^)]*olu-journal/.test(pav) && !/act\([^)]*olu-journal/.test(pav), 'never sent anywhere');
  const ai = pav.slice(pav.indexOf('// ---------- AI guests'), pav.indexOf('function explainBox'));
  assert.ok(!/jSnap|olu-journal|V\.pages/.test(ai), 'not in the guests’ context');
  assert.ok(pav.includes('Study history unavailable on this device.') && pav.includes('Nothing tucked here yet.'));
  assert.ok(pav.includes("window.open('index.html#today', '_blank')"), 'the desk opens beside the pavilion');
});
