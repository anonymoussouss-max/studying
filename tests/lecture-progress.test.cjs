'use strict';
// Lecture progress (8 Dec 2026): every chapter's "lectures done" can be set by hand. Raising a count adds the owed revision
// (Maths also TAH/KCLS and KTK) of each newly counted lecture; lowering it removes the untouched follow-ups of the uncounted
// lectures and keeps started ones. Synthetic fixtures only. Run: node --test tests/lecture-progress.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const ctx = { Date, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => (k === 'kg-lab-v1' ? '{}' : null), setItem() {} } };
ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); const SP = ctx.StudyPlan;
const a = html.indexOf('  function lectureRecount('), b = html.indexOf('  // Lecture progress (8 Dec 2026)');
const recount = new Function('SP', 'const M = {};' + html.slice(a, b) + '; return lectureRecount;')(() => SP);
const D = '2026-12-08', NOW = Date.parse(D + 'T12:00:00');
const fixture = () => ({ courses: {
  m11: { subj: 'maths', chapters: [['Basic Mathematics', 23], ['Sets', 4]], done: [5, 0] },
  p11: { subj: 'physics', chapters: [['Vectors', 10]], done: [2] } }, revs: [], hw: [], pos: {}, order: { maths: ['m11'], physics: ['p11'] } });

test('the form is its own section, every chapter is editable, totals stay locked', () => {
  assert.ok(html.includes('<details class="kg-more" data-kg="lecprog"${gone.length ? \' open\' : \'\'}><summary>Lecture progress: fix a wrong finish or catch up'));
  assert.match(html, /\$\{changesHTML\(\)\}\$\{lectureProgressHTML\(\)\}/, 'on the study-day card');
  assert.match(html, /return lectureProgressHTML\(\) \+ settingsHTML\(v\) \+ forecastHTML\(\); \};/, 'on the calendar terrace');
  assert.ok(!/countEditable\(id, x\[0\]\) \? `<li/.test(html), 'no chapter is read-only in the form');
  assert.ok(!html.includes("v['n_' + id"), 'chapter totals are never written from the form');
  assert.match(html, /need\(o\.count == null, 'chapter lecture totals are locked'\)/, 'the companion still cannot change counts or totals');
});

test('watched ahead to lecture 9: lectures 6–8 become owed revision and Maths homework, chained in order', () => {
  const sy = fixture(), r = recount(sy, { d_m11_0: '8' }, { owe: true, today: D, now: NOW });
  assert.strictEqual(sy.courses.m11.done[0], 8);
  assert.deepStrictEqual(sy.revs.map(x => x.title), [6, 7, 8].map(n => `Basic Mathematics · lecture ${n}`));
  assert.ok(sy.revs.every(x => !x.done && x.stage === 'reattempt' && x.made === D && x.owed));
  assert.strictEqual(sy.hw.length, 6);
  const ids = [...sy.revs, ...sy.hw].map(x => x.id); assert.strictEqual(new Set(ids).size, ids.length, 'ids never repeat in a bulk change');
  for (const rv of sy.revs) { const t = sy.hw.find(h => h.lec === rv.title && h.stage === 'tah'), k = sy.hw.find(h => h.lec === rv.title && h.stage === 'ktk');
    assert.strictEqual(t.after, rv.id); assert.strictEqual(k.after, t.id); assert.strictEqual(t.status, 'open'); }
  assert.strictEqual(r.added, 3); assert.ok(r.addedMaths); assert.deepStrictEqual(r.raised, ['maths']);
  assert.deepStrictEqual(SP.nextLecture(sy, 'maths').lec, 9, 'lecture 9 is next');
});

test('physics gets owed revision only; unticking the box adds nothing; an existing revision is not duplicated', () => {
  let sy = fixture(); recount(sy, { d_p11_0: '4' }, { owe: true, today: D, now: NOW });
  assert.deepStrictEqual(sy.revs.map(x => x.title), ['Vectors · lecture 3', 'Vectors · lecture 4']); assert.strictEqual(sy.hw.length, 0);
  sy = fixture(); const r = recount(sy, { d_m11_0: '9' }, { owe: false, today: D, now: NOW });
  assert.strictEqual(sy.courses.m11.done[0], 9); assert.strictEqual(sy.revs.length + sy.hw.length, 0); assert.strictEqual(r.added, 0);
  sy = fixture(); sy.revs.push({ id: 'rvx', subj: 'maths', title: 'Basic Mathematics · lecture 6', done: true, stage: 'reattempt' });
  recount(sy, { d_m11_0: '6' }, { owe: true, today: D, now: NOW }); assert.strictEqual(sy.revs.length, 1); assert.strictEqual(sy.hw.length, 0);
});

test('lowering a count removes untouched follow-ups and keeps started ones', () => {
  const sy = fixture(); recount(sy, { d_m11_0: '8' }, { owe: true, today: D, now: NOW });
  sy.hw.find(h => h.lec === 'Basic Mathematics · lecture 7' && h.stage === 'tah').status = 'started';
  const r = recount(sy, { d_m11_0: '5' }, { owe: true, today: D, now: NOW + 1000 });
  assert.strictEqual(sy.courses.m11.done[0], 5);
  assert.deepStrictEqual(sy.revs.map(x => x.title), ['Basic Mathematics · lecture 7'], 'only the started lecture stays');
  assert.ok(sy.hw.every(h => h.lec === 'Basic Mathematics · lecture 7'));
  assert.strictEqual(r.removed, 2); assert.strictEqual(r.kept, 1); assert.deepStrictEqual(r.raised, []);
});

test('counts are clamped to the chapter total and unchanged or blank inputs do nothing', () => {
  const sy = fixture(), r = recount(sy, { d_m11_0: '5', d_m11_1: '', d_p11_0: '99' }, { owe: false, today: D, now: NOW });
  assert.deepStrictEqual([...sy.courses.m11.done], [5, 0]); assert.strictEqual(sy.courses.p11.done[0], 10);
  assert.deepStrictEqual(r.changed, ['Vectors 2 → 10']);
});

test('saving lets go of a lecture in progress the new counts no longer point to, and marks the newest finish', () => {
  assert.match(html, /if \(p && !\(n && n\.course === p\.course && n\.ci === p\.ci && n\.lec === \+p\.lec\)\) delete sy\.pos\[s\];/);
  assert.match(html, /for \(const s of r\.raised\) \(sy\.lastFin = [^;]+\)\[s\] = Date\.now\(\);/);
  assert.ok(html.includes("audit('lecture counts', (r.changed.join('; ')"));
});

test('form fields on day parchment use the light field colour, not dark ink on the dark plaster', () => {
  assert.ok(html.includes('html:not([data-kd-time="night"]):has(>body.kt-on) body #kg-main#kg-main :is(#habit-desk,#moon-lab) :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea){background:var(--g-field)!important;color:var(--g-ink)!important}'));
});

test('a revision left for an uncounted lecture (lecture 21 while 20 are done) goes on save; a started one stays', () => {
  const sy = fixture(); sy.courses.m11.done[0] = 20;
  sy.revs.push({ id: 'rv1', subj: 'maths', title: 'Basic Mathematics · lecture 21', done: false, stage: 'reattempt', spent: 5 }, { id: 'rv0', subj: 'maths', title: 'Basic Mathematics · lecture 20', done: false, stage: 'reattempt' });
  SP.cycleAfterLecture(sy, 'maths', 'Basic Mathematics · lecture 21', 'rv1', D);
  sy.revs.push({ id: 'rv2', subj: 'physics', title: 'Vectors · lecture 5', done: true, stage: 'reattempt' });
  const r = recount(sy, { d_m11_0: '20' }, { owe: true, today: D, now: NOW });
  assert.deepStrictEqual(r.changed, [], 'no count changed');
  assert.deepStrictEqual(sy.revs.map(x => x.id), ['rv0', 'rv2'], 'lecture 21 revision removed, lecture 20 and the done physics one stay');
  assert.strictEqual(sy.hw.length, 0); assert.strictEqual(r.removed, 1); assert.strictEqual(r.kept, 1);
  assert.ok(html.includes("if (!r.changed.length && !r.removed) return toast"));
  assert.ok(html.includes('data-kg="uncounted"><b>Follow-ups for lectures that aren\'t counted:</b>'));
});

test('the writing table offers to remove a leftover revision and opens Lecture counts', () => {
  assert.ok(html.includes("un += uncounted(syl()).filter(g => !g.started).map(g => b('kgdlecleft', g.subj + '|' + g.title, '✕ Remove “' + esc(g.title) + '” revision · not counted'"));
  assert.ok(html.includes("un += b('kgdlecprog', null, '📚 Lecture counts'"));
  assert.ok(html.includes("kgdlecleft: b => { const sy = syl(), g = uncounted(sy).find(x => !x.started && x.subj + '|' + x.title === b.dataset.v);"), 'started follow-ups are never removed from the table');
});

test('the habit desk heading names the day\'s real focus (the Planner or a manual pick), not only the weekday default', () => {
  assert.ok(html.includes("focus=wk&&(window.__kgDayFocus?.()||wk);"));
  assert.ok(html.includes("window.__kgDayFocus = () => { try { return { maths: 'Mathematics', physics: 'Physics', chem: 'Chemistry' }[view().info.focus] || null; } catch (_) { return null; } };"));
});
