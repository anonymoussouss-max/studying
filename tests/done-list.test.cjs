'use strict';
// Idea #7 (14 Dec 2026): the Done today list next to the plan. Synthetic data only.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const a = html.indexOf('/* ---------- (14 Dec 2026) Done list (idea #7)'), b = html.indexOf('window.KgDone = { items, card };');
const src = html.slice(a, html.indexOf('})();', b) + 5);
function load({ sessions = [], L = {}, veil = false, onBreak = false } = {}) {
  const store = { 'ame-habit-v1': JSON.stringify({ sessions }) };
  const M = { L: Object.assign({ lectures: [], attempts: [], log: [] }, L), esc: s => String(s).replace(/</g, '&lt;'), today: () => '2026-12-14', onBreak: () => onBreak };
  const win = { MoonLab: M, __kgTableCtl: () => '<ctl>', kgVeil: () => veil, StudyPlan: { studyDate: () => '2026-12-14' } };
  vm.runInNewContext(src, { window: win, localStorage: { getItem: k => store[k] ?? null }, JSON, Math, String, Date, isNaN });
  return win;
}
const S = (topic, minutes, h, date = '2026-12-14', subject = 'Maths') => ({ date, subject, topic, task: subject + ' block', minutes, endedAt: new Date(`${date}T${h}:00:00`).getTime() });

test('lists today\'s sessions in order, lecture notes, reviews and questions tried; nothing from other days', () => {
  const w = load({ sessions: [S('BMS 18', 50, '15'), S('Rotation <L4>', 90, '11', '2026-12-14', 'Physics'), S('old', 60, '12', '2026-12-13')],
    L: { lectures: [{ topic: 'BMS 18', made: '2026-12-14' }, { topic: 'Rotation L3', made: '2026-12-01', lastRev: '2026-12-14' }, { topic: 'missed', made: '2026-12-14', notesOnly: true }],
      attempts: [{ d: '2026-12-14', ok: true }, { d: '2026-12-14', ok: false }, { d: '2026-12-14', src: 'resolve' }, { d: '2026-12-13' }], log: [{ d: '2026-12-14', t: 'pyq', n: 3 }, { d: '2026-12-14', t: 'boss' }] } });
  const xs = w.KgDone.items();
  assert.strictEqual(xs.length, 5, JSON.stringify(xs));
  assert.match(xs[0], /^Physics · Rotation &lt;L4> · 90 min .*ended 11:00 AM/); assert.match(xs[1], /^Maths · BMS 18 · 50 min/);
  assert.strictEqual(xs[2], 'Lecture notes saved · BMS 18'); assert.strictEqual(xs[3], 'Lecture reviewed · Rotation L3'); assert.strictEqual(xs[4], '5 questions tried');
  const h = w.__kgTableCtl();
  assert.ok(h.startsWith('<details class="kg-tq kg-done" data-kg="done" open><summary class="kg-tq-h">✅ DONE TODAY · 5</summary>') && h.endsWith('</details><ctl>'), h);
});

test('the veil hides minutes; empty days and breaks show nothing', () => {
  assert.ok(!/min/.test(load({ sessions: [S('BMS 18', 50, '15')], veil: true }).KgDone.items()[0]));
  assert.strictEqual(load().__kgTableCtl(), '<ctl>');
  assert.strictEqual(load({ sessions: [S('BMS 18', 50, '15')], onBreak: true }).__kgTableCtl(), '<ctl>');
});

test('a topic that already names the subject is not prefixed twice; the habit desk hands over live sessions', () => {
  assert.match(load({ sessions: [S('Diploma exam preparation', 45, '13', '2026-12-14', 'Diploma')] }).KgDone.items()[0], /^Diploma exam preparation · 45 min/);
  assert.ok(html.includes("sessionsOn:iso=>h.sessions.filter(s=>s&&s.date===iso)"));
});
