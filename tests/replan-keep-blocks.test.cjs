'use strict';
// "Re-plan from now · keep my blocks" (7 Dec 2026): today's own blocks laid out again from a moment, around the fixed rows;
// nothing dropped unless it would end after 10 PM (or the plan's own later end). Synthetic fixtures only.
// Run: node --test tests/replan-keep-blocks.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const D = '2026-12-07', NOW = new Date(D + 'T12:00:00').getTime();
class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => (k === 'kg-lab-v1' ? '{}' : null), setItem() {} } };
ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); const SP = ctx.StudyPlan;
const day = (W, used, at, now, dip = 0) => SP.templateDay({ syl: SP.seedSyllabus(), sched: { wake: { [D]: W }, hours: { [D]: 8 }, shift: at == null ? {} : { [D]: at } } }, D, 1, now,
  { actual14: {}, loggedAny: true, diplomaToday: dip, noCExam: true, used });
const study = t => t.rows.filter(r => r.kind === 'study' && r.e > r.s);
const fixed = t => t.rows.filter(r => (r.kind === 'life' || r.kind === 'sleep') && !/^(brk-|cx-break)/.test(r.id || '')).map(r => [r.id, r.s, r.e]);
const sig = rs => rs.map(r => [r.role, r.s, r.e]);

test('the rest of the day keeps its blocks; missed work only goes where there is room', () => {
  for (const [W, at, used] of [[895, 1010, 50]]) {
    const a = day(W, used, null, at), b = day(W, used, at, at);
    const fut = t => sig(study(t).filter(r => r.e > at).map(r => Object.assign({}, r, { s: Math.max(r.s, at) })));
    assert.deepStrictEqual(JSON.stringify(fut(b)), JSON.stringify(fut(a)), `wake ${W}, re-plan ${at}: nothing moves`);
  }
  // 70 min logged is the whole 3:15-4:25 PM plan up to the re-plan moment (lunch is 5:00-5:30 PM at this wake, 18 Dec 2026)
  const on = day(895, 70, 1010, 1010); assert.strictEqual(on.shift.carried, 0); assert.strictEqual(on.shift.left.length, 0);
  // 45 min behind on a full day: Courses and German give way first; with study ending at 9:30 PM 30 min of the missed Maths still fits and 15 min is named as left over (18 Dec 2026)
  const behind = day(660, 150, 900, 900); assert.strictEqual(behind.shift.carried, 45);
  assert.ok(behind.shift.left.reduce((n, x) => n + x.min, 0) <= 15, 'at most 15 min of carried work is left over');
  assert.ok(!behind.shift.left.some(x => x.role === 'K' && x.min > 15), 'no whole package block is left over');
  assert.ok(study(behind).every(r => r.e <= 1290), 'nothing after 9:30 PM');
});

test('behind: what wasn\'t done is carried, the lecture stays whole, and nothing moves into meals or past the limit', () => {
  const W = 895, at = 1010, b = day(W, 0, at, at), a = day(W, 0, null, at);
  assert.ok(b.shift.carried > 0, 'something was carried');
  const lec = study(b).filter(r => r.part === 'lec' && r.s >= at), la = study(a).filter(r => r.part === 'lec' && r.s >= at);
  assert.strictEqual(lec.length, 1, 'one lecture block'); assert.strictEqual(lec[0].e - lec[0].s, la[0].e - la[0].s, 'the whole lecture');
  assert.strictEqual(lec[0].s, 17.5 * 60, 'right after lunch (4:00-4:30 PM at this wake, 18 Dec 2026)');
  assert.ok(b.shift.left.length && b.shift.left.every(x => x.role !== 'K'), 'what has no room before 10 PM is named, and it is never package work');
  assert.deepStrictEqual(JSON.stringify(fixed(b)), JSON.stringify(fixed(a)), 'meals, tea, the commitment and bed keep their times');
});

test('across wake times, moments and logged study: no overlap with fixed rows, no study after the limit, lectures whole', () => {
  for (const W of [660, 720, 780, 840, 895]) for (const off of [60, 180, 300, 420]) for (const used of [0, 45, 200]) for (const dip of [0, 300]) {
    const at = W + off; if (at > 1350) continue;
    const a = day(W, used, null, at, dip), b = day(W, used, at, at, dip), lim = b.shift.limit, tag = `wake ${W} at ${at} used ${used} dip ${dip}`;
    assert.strictEqual(lim, 1290, tag + ': study ends by 9:30 PM');
    const fx = b.rows.filter(r => (r.kind === 'life' || r.kind === 'sleep') && !/^(brk-|cx-break)/.test(r.id || ''));
    for (const r of study(b).filter(r => r.s >= at)) {
      assert.ok(!fx.some(f => f.s < r.e && r.s < f.e), `${tag}: ${r.title} overlaps a fixed row`);
      if (r.role !== 'C') assert.ok(r.e <= lim, `${tag}: ${r.title} ends after the limit`);
    }
    assert.deepStrictEqual(JSON.stringify(fixed(b)), JSON.stringify(fixed(a)), tag + ': fixed rows keep their times');
    // every lecture of the plan after the moment is either whole once, or carried to the next study day
    for (const r of study(b).filter(r => r.part === 'lec' && r.s >= at)) {
      const same = study(b).filter(x => x.part === 'lec' && x.s >= at && x.subj === r.subj), was = study(a).filter(x => x.part === 'lec' && x.s >= at && x.subj === r.subj);
      assert.ok(same.length <= Math.max(1, was.length), `${tag}: ${r.subj} lecture split more than planned`);
    }
    // time order holds without gaps or overlaps
    const rs = b.rows.filter(r => r.e > r.s).sort((x, y) => x.s - y.s);
    for (let i = 1; i < rs.length; i++) assert.ok(rs[i].s >= rs[i - 1].e, `${tag}: rows overlap at ${rs[i].s}`);
  }
});

test('the button and its undo; setting a wake time starts the day over and clears it', () => {
  assert.match(html, /data-a="kgdshift" data-v="now">↻ Re-plan from now · keep my blocks<\/button>/);
  // Undo steps back one re-plan at a time; "Again from now" keeps the earlier one to return to
  assert.match(html, /if \(b\.dataset\.v === 'undo'\) \{ const p = was\.pop\(\); if \(p != null\) sc\.shift\[d\] = p; else delete sc\.shift\[d\];/);
  assert.match(html, /if \(sc\.shift\[d\] != null\) was\.push\(sc\.shift\[d\]\); const sy0 = syl\(\) \|\| \{\}; sc\.shift\[d\] = \{ at: c, used: \+SP\(\)\.gentleUsed\(d\) \|\| 0, fresh: /);
  assert.match(html, /if \(S\(\)\.shiftWas\) delete S\(\)\.shiftWas\[d\];/);
  // the note says what happens to what doesn't fit, without promising a carry-over that doesn't exist
  assert.match(html, /An unfinished lecture or revision comes back on the next study day/);
  assert.match(html, /kgdwake: b => \{[^\n]*if \(S\(\)\.shift\) delete S\(\)\.shift\[d\];/);
  // a moment before the wake time is ignored
  const t = day(895, 0, 800, 1010);
  assert.strictEqual(t.shift, null);
});

test('the button sits beside "I just woke up" on the table, and on the desk\'s Change today card', () => {
  assert.match(html, /b\('kgdwake', 'now', 'I just woke up'\)\}\$\{b\('kgdshift', 'now', '↻ Re-plan from now'/);
  assert.match(html, /sc\.shift && sc\.shift\[d\] != null \? b\('kgdshift', 'undo', 'Undo re-plan'/);
  assert.match(html, /data-a="kgdfood">🍽 Food break now<\/button><button type="button" class="kl-ghost" data-a="kgdshift" data-v="now"/);
});

// Codex round 2: study logged after a re-plan doesn't rewrite it, and a block is never moved earlier than planned
const dayH = (W, h, shift, now, used) => SP.templateDay({ syl: SP.seedSyllabus(), sched: { wake: { [D]: W }, hours: { [D]: h }, shift: shift == null ? {} : { [D]: shift } } }, D, 1, now,
  { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true, used });
test('study logged after the re-plan keeps the carried lecture where it was put', () => {
  const at = 870, a = dayH(600, 6, { at, used: 0 }, at, 0), b = dayH(600, 6, { at, used: 0 }, at + 60, 60);
  const fut = t => JSON.stringify(t.rows.filter(r => r.kind === 'study' && r.s >= at).map(r => [r.role, r.part || '', r.s, r.e]));
  assert.strictEqual(fut(b), fut(a), 'the same blocks at the same times');
  assert.ok(a.rows.some(r => r.part === 'lec' && r.s === at), 'the missed lecture starts at the moment of the re-plan');
});
test('on a day on track, free time stays free and nothing starts earlier than planned', () => {
  const W = 600, at = 840, base = dayH(W, 6, null, at, 0);
  const done = base.rows.filter(r => r.kind === 'study' && r.role !== 'C' && r.s < at).reduce((n, r) => n + Math.min(r.e, at) - r.s, 0);
  const a = dayH(W, 6, null, at, done), b = dayH(W, 6, { at, used: done }, at, done);
  const fut = t => JSON.stringify(t.rows.filter(r => r.kind === 'study' && r.e > at).map(r => [r.role, Math.max(r.s, at), r.e]));
  assert.strictEqual(fut(b), fut(a));
  assert.ok(base.rows.some(r => r.kind === 'rest' && r.s >= at && r.e - r.s >= 30), 'the fixture has free time after the moment');
});

test('a log re-plans on its own only when 15 min or more behind', () => {
  assert.match(html, /if \(behind < 15 \|\| now - Math\.max\(at, 0\) < 10\) return;/);
  assert.match(html, /M\.ACTIONS\.kgdshift\(\{ dataset: \{ v: 'now', auto: '1' \} \}\);/);
  assert.match(html, /toast\(`Logged \$\{m\} min\. It counts like a timed session\.`\);[\s\S]{0,700}?setTimeout\(\(\)=>window\.__kgAutoShift\?\.\(\),0\);/);
  assert.match(html, /h\.sessions\.push\(s\);h\.active=null;h\.shh=false;delete h\.shhAway;setTimeout\(\(\)=>window\.__kgAutoShift\?\.\(\),300\);/);
});
