'use strict';
// A real desk (12 Dec 2026): pinboard on Today and a bookshelf of chapters. Synthetic data only.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script id="kg-desk-objects-script">([\s\S]*?)<\/script>/)[1];
function load(L, habit = {}) {
  const M = { L, PANELS: { today: () => '<section>today</section>', inbox: () => '<button type="button" data-a="kginb" data-v="done:a">Done</button>' }, SECTIONS: { library: [['inbox', 'Inbox']] }, ACTIONS: { kginb() {} }, FORMS: {},
    esc: s => String(s), today: () => '2026-12-12', add: (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }, save() {}, render() {}, chName: id => ({ 'p-motion-in-a-straight-line': 'Motion in a Straight Line' })[id] || '' };
  const ctx = { window: { MoonLab: M, __kgTableCtl: () => '<section>today</section>' }, localStorage: { getItem: () => JSON.stringify(habit) }, document: { addEventListener() {}, activeElement: null }, JSON, Math, String, Object, Array, console };
  vm.runInNewContext(src, ctx); M.table = ctx.window.__kgTableCtl; return M;
}
const syl = { courses: { p11: { subj: 'physics', cls: 11, chapters: [['Units and Dimensions', 6], ['Motion in a Straight Line', 15], ['Vectors', 8]] } },
  pos: { physics: { course: 'p11', ci: 1, lec: 11 } }, revs: [{ title: 'Motion in a Straight Line · lecture 10', done: false }, { title: 'Motion in a Straight Line · lecture 9', done: true }],
  hw: [{ lec: 'Motion in a Straight Line · lecture 9', status: 'done' }, { lec: 'Motion in a Straight Line · lecture 10', status: 'open' }] };
test('the bookshelf fills each chapter from your place in the course', () => {
  const M = load({ syl }), b = M.books();
  assert.strictEqual(JSON.stringify(b.map(x => [x.name, x.watched, x.count])), JSON.stringify([['Units and Dimensions', 6, 6], ['Motion in a Straight Line', 10, 15], ['Vectors', 0, 8]]));
  assert.strictEqual(b[1].revised, 1); assert.strictEqual(b[1].hwDone, 1); assert.strictEqual(b[1].hwAll, 2);
  assert.match(M.PANELS.shelf(), /✓ Units and Dimensions/);
});
test('opening a book gathers its lecture notes, cards, doubts and mistakes', () => {
  const L = { syl, lectures: [{ id: 'l1', ch: 'p-motion-in-a-straight-line', topic: 'MISL lecture 8', due: '2026-12-15' }], cards: [{ ch: 'p-motion-in-a-straight-line', q: 'Slope of x-t?', due: '2026-12-13' }],
    doubts: [{ ch: '', t: 'Motion in a Straight Line: area under a-t?' }] };
  const M = load(L, { mistakes: [{ topic: 'Motion in a Straight Line', question: 'sign of g' }] });
  M.ACTIONS.kgbook({ dataset: { v: 'p11|Motion in a Straight Line' } });
  const page = M.PANELS.shelf();
  for (const w of ['Watched <b>10 of 15</b>', 'MISL lecture 8', 'Slope of x-t?', 'area under a-t?', 'sign of g']) assert.ok(page.includes(w), w);
});
test('the pinboard sits on Today: priorities, pinned inbox notes and due cards you can flip', () => {
  const L = { cards: [{ q: 'v = ?', a: 'dx/dt', due: '2026-12-11' }, { q: 'later', a: 'x', due: '2026-12-20' }], inbox: [{ id: 'a', t: 'bring calculator', pin: true }] };
  const M = load(L); M.FORMS.kgpins({ p0: 'Finish MISL 11', p1: '', p2: 'German unit 2' });
  const t = M.table();
  assert.ok(t.indexOf('PINBOARD') < t.indexOf('today'));
  for (const w of ['value="Finish MISL 11"', 'bring calculator', 'Due now · 1 card', '<summary>v = ?</summary>dx/dt', 'data-srs="1"']) assert.ok(t.includes(w), w);
  assert.ok(!t.includes('later')); assert.match(t, /data-tqf="kgpins"/);
  M.ACTIONS.kginb({ dataset: { v: 'unpin:a' } }); assert.strictEqual(L.inbox[0].pin, false);
  assert.match(M.PANELS.inbox(), /data-v="pin:a">📌 Pin/);
});

test('a card missed 5 times is offered for a rewrite or a 2-week pause; a rewrite starts it fresh', () => {
  assert.match(html, /c\.n = \(c\.n \|\| 0\) \+ 1; if \(!ok && g !== 'shaky'\) c\.miss = \(c\.miss \|\| 0\) \+ 1;/);
  const L = { cards: [{ id: 'k1', q: 'Big messy card', a: 'everything', miss: 5, st: 0, due: '2026-12-12' }, { id: 'k2', q: 'fine', a: 'x', miss: 2, due: '2026-12-12' }], inbox: [] };
  const M = load(L);
  assert.match(M.PANELS.inbox(), /KEEPS FAILING · 1/);
  M.ACTIONS.kgleech({ dataset: { v: 'fix:k1' } }); assert.match(M.PANELS.inbox(), /data-f="kgleech"/);
  M.FORMS.kgleech({ id: 'k1', q: 'One small step', a: 'one fact' });
  assert.strictEqual(L.cards[0].miss, 0); assert.strictEqual(L.cards[0].q, 'One small step');
  L.cards[1].miss = 6; M.ACTIONS.kgleech({ dataset: { v: 'pause:k2' } });
  assert.strictEqual(L.cards[1].paused, true); assert.ok(!/KEEPS FAILING/.test(M.PANELS.inbox()));
});

test('after missed days the overdue wall spreads 20 a day, oldest first, with a 14-day forecast', () => {
  const cards = []; for (let i = 0; i < 47; i++) cards.push({ id: 'c' + i, q: 'q' + i, a: 'a', due: '2026-12-' + String(1 + (i % 11)).padStart(2, '0') });
  const L = { cards, inbox: [] }, M = load(L);
  const t = M.table(); assert.match(t, /Backlog: <b>47<\/b>/); assert.match(t, /Spread over 3 days/); assert.match(t, /Next 14 days: 47 · 0/);
  M.ACTIONS.kgspread();
  const by = {}; for (const c of cards) by[c.due <= '2026-12-12' ? 'today' : c.due] = (by[c.due <= '2026-12-12' ? 'today' : c.due] || 0) + 1;
  assert.strictEqual(JSON.stringify(by), JSON.stringify({ today: 20, '2026-12-13': 20, '2026-12-14': 7 }));
  assert.ok(cards.filter(c => c.due <= '2026-12-12').every(c => c.due <= '2026-12-05')); // the oldest 20 (1-5 Dec) stay for today
});

test('the warm-up offers cards from the chapter you are in, or a recall prompt from its last lecture', () => {
  const syl = { pos: { physics: { chapter: 'Motion in a Straight Line' } } };
  let M = load({ syl, cards: [{ ch: 'p-motion-in-a-straight-line', q: 'Slope of v-t?', a: 'acceleration', due: '2026-12-20' }], inbox: [] });
  assert.match(M.table(), /Warm-up before your next lecture[\s\S]*Slope of v-t\?/);
  M = load({ syl, cards: [], lectures: [{ ch: 'p-motion-in-a-straight-line', topic: 'MISL lecture 10' }], inbox: [] });
  assert.match(M.table(), /From memory: the main idea of MISL lecture 10\?/);
});

test('the pinboard starts the day with what you planned last night (first choice first) until you pin your own', () => {
  const L = { tomorrow: { for: '2026-12-12', items: ['Maths lec 21', '', 'Chem DPP'], first: 2, made: '2026-12-11' } };
  const M = load(L), t = M.table();
  assert.ok(t.indexOf('value="Chem DPP"') > 0 && t.indexOf('value="Chem DPP"') < t.indexOf('value="Maths lec 21"'), 'first choice first');
  L.tomorrow.skip = true; assert.ok(!M.table().includes('Maths lec 21'), '"Not today" leaves the board empty');
  L.tomorrow.skip = false; M.FORMS.kgpins({ p0: 'Physics first', p1: '', p2: '' });
  assert.ok(M.table().includes('value="Physics first"') && !M.table().includes('Chem DPP'), 'your own pins win');
  L.tomorrow.for = '2026-12-11'; L.pins = null; assert.ok(!M.table().includes('Maths lec 21'), 'only the day it was planned for');
});
