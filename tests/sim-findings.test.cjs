'use strict';
// Bugs the study-day simulation found (12 Dec 2026, tools/simulate-days.cjs): a food break that cut a lecture short, a food break at
// lunch time that moved into the lecture before lunch, a re-plan that left free time while work went to another day, and a review
// session that never counted due deck cards. Synthetic fixtures only. Run: node --test tests/sim-findings.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const NOW = new Date('2026-11-24T12:00:00').getTime();
class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => (k === 'kg-lab-v1' ? '{}' : null), setItem() {} } };
ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); const SP = ctx.StudyPlan;
const TUE = '2026-11-24', C0 = { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true };
const day = (sched, now = -1, c = {}) => SP.templateDay({ syl: SP.seedSyllabus(), sched }, TUE, 2, now, Object.assign({}, C0, c));
const study = t => t.rows.filter(r => r.kind === 'study' && r.e > r.s);
const full = t => { const m = /(\d+):(\d\d):(\d\d) video runtime/.exec(t); return m ? Math.ceil((+m[1] * 3600 + +m[2] * 60 + +m[3]) / 60) : null; };
const lectureMinutes = t => { const by = {}; for (const r of study(t)) if (/^Watch .* video runtime/.test(r.title)) by[r.title] = (by[r.title] || 0) + r.e - r.s; return by; };

test('a food break in the middle of a lecture pauses it: the whole lecture is still planned', () => {
  let tried = 0;
  for (const W of [600, 660, 720, 780]) for (const h of [6, 8, 10]) {
    const base = day({ wake: { [TUE]: W }, hours: { [TUE]: h } });
    for (const r of study(base).filter(r => /^Watch .* video runtime/.test(r.title) && r.e - r.s >= 60)) {
      for (const at of [Math.ceil((r.s + 30) / 5) * 5, Math.floor((r.e - 20) / 5) * 5]) { const t = day({ wake: { [TUE]: W }, hours: { [TUE]: h }, food: { [TUE]: [{ at, len: 20 }] } });
      const got = lectureMinutes(t)[r.title]; if (got == null) continue; tried++;
      assert.ok(Math.abs(got - full(r.title)) <= 1, `wake ${W}, ${h} h, food break at ${at}: ${r.title.slice(6, 40)} planned ${got} of ${full(r.title)} min`); // 151 → 131, 125 → 105 before
    } }
  }
  assert.ok(tried >= 5, 'the sweep met lectures to interrupt');
});

test('a food break asked for at a meal time is that meal: nothing before it moves or shrinks', () => {
  for (const W of [600, 660, 720, 780, 840]) for (const h of [6, 8, 10]) {
    const sc = { wake: { [TUE]: W }, hours: { [TUE]: h } }, base = day(sc), lunch = base.rows.find(r => r.id === 'lunch'); if (!lunch) continue;
    const t = day(Object.assign({}, sc, { food: { [TUE]: [{ at: lunch.s, len: 20 }] } }));
    assert.deepStrictEqual(study(t).map(r => [r.s, r.e, r.title]), study(base).map(r => [r.s, r.e, r.title]), `wake ${W}, ${h} h: a food break at lunch changed the plan`);
  }
});

test('a re-plan brings independent work forward rather than leave free time and send it to another day (a lecture\'s follow-up still waits for its lecture)', () => {
  for (const W of [660, 720, 780]) for (const h of [8, 10]) for (const off of [90, 150, 210]) {
    const at = W + off, sc = { wake: { [TUE]: W }, hours: { [TUE]: h }, food: { [TUE]: [{ at, len: 20 }] }, shift: { [TUE]: { at, used: 0, fresh: ['maths', 'physics', 'chem'] } } };
    const t = day(sc, at), left = (t.shift && t.shift.left || []).filter(w => w.min >= 15);
    const free = t.rows.filter(r => r.kind === 'rest' && r.s >= at && r.e <= 1320 && /nothing owed/.test(r.title));
    for (const f of free) for (const w of left) if (w.role === 'F' && w.min <= f.e - f.s) assert.fail(`wake ${W}, ${h} h, re-plan at ${at}: ${f.e - f.s} min free at ${f.s} while ${w.min} min of independent work went to another day`);
  }
});

test('the review session counts due deck cards, so a deck-only day still starts and runs to the end', () => {
  const m = /const srDueN = \(\) => \{([^\n]*)\};/.exec(html); assert.ok(m, 'srDueN is where it was');
  const srDueN = new Function('L', 'today', m[1].replace(/^\s*/, ''));
  const L = { cards: [{ id: 'c1', due: '2026-11-20' }, { id: 'c2', due: '2026-11-24' }, { id: 'c3', due: '2026-12-01' }], attempts: [{ id: 'a1', ok: false, due: '2026-11-23' }, { id: 'c1', ok: false, due: '2026-11-23' }] };
  assert.strictEqual(srDueN(L, () => '2026-11-24'), 3, 'two due cards and one due miss (a miss sharing a card id counts once)');
  assert.strictEqual(srDueN({ cards: L.cards, attempts: [] }, () => '2026-11-24'), 2, 'deck cards alone are due');
  assert.match(html, /due = L\.cards\.filter\(c => c\.due && c\.due <= d\)/, 'a card without a date is not served as due');
});

test('a lecture spread around fixed rows has no piece under 15 minutes and no free time inside it, planned or re-planned', () => {
  const check = (t, tag, from = 0) => { const rows = t.rows.filter(r => r.e > r.s).sort((a, b) => a.s - b.s), by = {};
    for (const r of rows) if (r.kind === 'study' && r.s >= from && /^Watch .* video runtime/.test(r.title)) (by[r.title] = by[r.title] || []).push(r);
    for (const k in by) { const p = by[k]; if (p.length < 2) continue;
      for (const r of p) assert.ok(r.e - r.s >= 15, `${tag}: a ${r.e - r.s}-minute piece of ${k.slice(6, 40)}`); // 7:45-8:00 PM, 9:00-9:14 PM before
      for (let i = 1; i < p.length; i++) assert.ok(rows.filter(y => y.s >= p[i - 1].e && y.e <= p[i].s).every(y => y.kind === 'life'), `${tag}: free time inside ${k.slice(6, 40)}`); } };
  for (const W of [600, 630, 660, 690, 720, 750, 780, 810, 840, 870]) for (const h of [6, 8, 10]) {
    for (const ha of [null, W + 20, W + 90]) { const sc = { wake: { [TUE]: W }, hours: { [TUE]: h } }; if (ha) sc.hoursAt = { [TUE]: ha }; check(day(sc, ha == null ? -1 : ha), `wake ${W}, ${h} h from ${ha}`, ha || 0);
    for (const off of [60, 180, 300]) { const at = W + off; check(day(Object.assign({}, sc, { shift: { [TUE]: { at, used: 0, fresh: ['maths', 'physics', 'chem'] } } }), at), `wake ${W}, ${h} h, re-plan at ${at}`, at); } }
  }
});
