// New voiced quotes, lecture lengths on the tomorrow card, and the weekly "what moved" note. Run: node --test tests/desk-suggestions.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
function load(dayIso, hour) {
  const NOW = new Date(dayIso + 'T' + String(hour).padStart(2, '0') + ':00:00').getTime();
  class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
  const store = { 'kg-lab-v1': '{}' };
  const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } } };
  ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); return { SP: ctx.StudyPlan, store };
}

test('two new voiced quotes: audio files exist, cues run in order inside the audio, and the fan-edit clip is not among them', () => {
  const q = html.slice(html.indexOf("    ['54', 'Reverend Insanity'"), html.indexOf('  const SRC = n =>'));
  for (const [id, len] of [['54', 42], ['56', 18.9]]) {
    assert.ok(fs.existsSync(path.join(root, 'fang-yuan', `fy-${id}.m4a`)), id);
    const cues = [...q.split(`['${id}',`)[1].split(']]],')[0].matchAll(/\[([\d.]+), ([\d.]+), /g)].map(m => [+m[1], +m[2]]);
    assert.ok(cues.length >= 6, id);
    cues.forEach(([a, b], i) => { assert.ok(a < b && b <= len + 0.01, id + ' cue ' + i); if (i) assert.ok(a >= cues[i - 1][1] - 0.01, id + ' order ' + i); });
  }
  assert.ok(!/cling to mercy/.test(html), 'the "POV" fan edit stays out');
  assert.ok(q.includes("'56', 'Fang Yuan'") && q.includes('Walk your own path.'));
});

test('movedWeek counts the seven days ending on the given day', () => {
  const { SP } = load('2026-12-06', 15);
  const log = { '2026-11-29': [{ subj: 'chem', title: 'old' }], '2026-11-30': [{ subj: 'chem', title: 'A' }], '2026-12-02': [{ subj: 'chem', title: 'A' }, { subj: 'physics', title: 'B' }], '2026-12-06': [] };
  const w = JSON.parse(JSON.stringify(SP.movedWeek(log, '2026-12-06')));
  assert.strictEqual(w.count, 3); assert.strictEqual(w.lectures, 2); assert.strictEqual(w.top, 'chem');
  assert.strictEqual(SP.movedWeek({}, '2026-12-06').count, 0);
});

test("today's real plan records the packages that moved; previews and other days don't", () => {
  const { SP, store } = load('2026-12-01', 16);
  const L = { syl: SP.seedSyllabus(), sched: { wake: { '2026-12-01': 840 }, hours: { '2026-12-01': 10 } } };
  SP.templateDay(L, '2026-12-01', 2, -1, { actual14: {}, noCExam: true });
  assert.strictEqual(store['kg-moved-v1'], undefined, 'a preview writes nothing');
  SP.templateRows(L, '2026-12-02', 3, -1, { actual14: {}, noCExam: true });
  assert.strictEqual(store['kg-moved-v1'], undefined, 'another day writes nothing');
  const t = SP.templateDay(L, '2026-12-01', 2, -1, { actual14: {}, noCExam: true });
  SP.templateRows(L, '2026-12-01', 2, -1, { actual14: {}, noCExam: true });
  const log = JSON.parse(store['kg-moved-v1'] || '{}');
  assert.strictEqual(log['2026-12-01'].length, t.moved.length);
  assert.ok(t.moved.length >= 1, 'a 2 PM wake on a 10h day moves a package');
  assert.ok(!/^Watch /.test(log['2026-12-01'][0].title));
});

test('the tomorrow card names each lecture with its length, and the weekly note shows only on Sundays without changing anything', () => {
  assert.ok(html.includes("'Lectures: ' + lec.map(r =>"));
  assert.ok(html.includes('Moves whole to the next day: '));
  assert.ok(html.includes("new Date(td + 'T12:00:00').getDay() !== 0"));
  assert.ok(html.includes('Nothing changes on its own.'));
  assert.ok(!/MOVED_KEY[^\n]*\b(sched|hours)\s*=/.test(src), 'the log never sets hours');
});
