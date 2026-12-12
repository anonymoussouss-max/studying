'use strict';
// Notes that work for you (12 Dec 2026): one search across notes, a quick-capture inbox, cards made from your notes.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script id="kg-notes-script">([\s\S]*?)<\/script>/)[1];
function load(L, habit = {}) {
  const store = { 'ame-habit-v1': JSON.stringify(habit) }, M = { L, PANELS: {}, SECTIONS: { library: [['mistakes', 'Mistakes']] }, ACTIONS: {}, FORMS: {}, esc: s => String(s), uid: (() => { let n = 0; return () => 'id' + (++n); })(),
    today: () => '2026-12-12', add: (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }, save() {}, render() {}, chapterOptions: () => '', go() {} };
  const ctx = { window: { MoonLab: M }, localStorage: { getItem: k => store[k] ?? null }, document: { addEventListener() {}, getElementById: () => null }, addEventListener() {}, getSelection: () => '', setTimeout, clearTimeout, JSON, Date, Math, String, Object, Array, console };
  vm.runInNewContext(src, ctx); return M;
}
test('one search finds lecture notes, cards, doubts, inbox items, session notes and mistakes, never journal or chat', () => {
  const L = { lectures: [{ id: 'l1', topic: 'Motion in a Straight Line · lecture 8', details: 'x-t graph slope gives velocity' }], cards: [{ q: 'Slope of v-t graph?', a: 'acceleration' }],
    doubts: [{ t: 'why is area under v-t displacement', done: false }], inbox: [{ id: 'i1', t: 'ask about relative velocity', k: 'doubt', at: '2026-12-12' }], inotes: [], skills: [] };
  const M = load(L, { sessions: [{ date: '2026-12-11', win: 'Kinematics practice', discovery: 'remember the slope of x-t graph is velocity' }], mistakes: [{ topic: 'Kinematics', question: 'sign of g', fix: 'take up as positive' }], journal: [{ t: 'slope secret' }] });
  const kinds = q => M.noteSearch(q).map(h => h.kind.split(' ')[0]).sort().join(',');
  assert.strictEqual(kinds('slope'), 'Card,Lecture,Session');
  assert.strictEqual(kinds('velocity'), 'Inbox,Lecture,Session');
  assert.strictEqual(kinds('sign g'), 'Mistake');
  assert.strictEqual(kinds('area displacement'), 'Doubt');
  assert.match(M.noteSearch('graph velocity')[0].snip, /graph/);
  assert.strictEqual(M.noteSearch('secret').length, 0); // the journal is never searched
  const pal = html.slice(html.indexOf("pal.id = 'kg-pal'"), html.indexOf("pal.id = 'kg-pal'") + 3000);
  assert.match(pal, /window\.__kgNoteHits\(v\)/);
});
test('the inbox sorts a capture into a review card, a doubt, done, or the bin', () => {
  const L = { cards: [], doubts: [], inbox: [{ id: 'a', t: 'F = ma for variable mass?', k: 'doubt', at: '2026-12-12' }, { id: 'b', t: 'formula for range', k: 'card', at: '2026-12-12' }, { id: 'c', t: 'buy notebook', k: 'todo', at: '2026-12-12' }] };
  const M = load(L);
  assert.strictEqual(M.SECTIONS.library[0][0], 'inbox'); assert.match(M.PANELS.inbox(), /INBOX · 3/);
  M.ACTIONS.kginb({ dataset: { v: 'doubt:a' } }); assert.strictEqual(L.doubts[0].t, 'F = ma for variable mass?');
  M.ACTIONS.kginb({ dataset: { v: 'card:b' } }); assert.match(M.PANELS.inbox(), /data-f="kginbox"/);
  M.FORMS.kginbox({ id: 'b', q: 'Range of a projectile?', a: 'u² sin 2θ / g', ch: '' });
  assert.strictEqual(L.cards[0].due, '2026-12-13'); assert.strictEqual(L.cards[0].st, 0);
  M.ACTIONS.kginb({ dataset: { v: 'bin:c' } });
  assert.match(M.PANELS.inbox(), /INBOX · 0/);
});
