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
  for (const [W, at, used] of [[895, 1010, 50], [660, 900, 150]]) {
    const a = day(W, used, null, at), b = day(W, used, at, at);
    const fut = t => sig(study(t).filter(r => r.e > at).map(r => Object.assign({}, r, { s: Math.max(r.s, at) })));
    assert.deepStrictEqual(JSON.stringify(fut(b)), JSON.stringify(fut(a)), `wake ${W}, re-plan ${at}: nothing moves`);
  }
  const on = day(895, 50, 1010, 1010); assert.strictEqual(on.shift.carried, 0); assert.strictEqual(on.shift.left.length, 0);
  // 45 min behind on a full day: the missed practice doesn't fit by 10 PM, so it is named, and nothing else moves
  const behind = day(660, 150, 900, 900); assert.strictEqual(behind.shift.carried, 45);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(behind.shift.left)), [{ role: 'K', subj: 'maths', min: 45 }]);
});

test('behind: what wasn\'t done is carried, the lecture stays whole, and nothing moves into meals or past the limit', () => {
  const W = 895, at = 1010, b = day(W, 0, at, at), a = day(W, 0, null, at);
  assert.ok(b.shift.carried > 0, 'something was carried');
  const lec = study(b).filter(r => r.part === 'lec' && r.s >= at);
  assert.strictEqual(lec.length, 1, 'one lecture block'); assert.strictEqual(lec[0].e - lec[0].s, 144, 'the whole lecture');
  assert.strictEqual(lec[0].s, 17 * 60, 'right after lunch');
  assert.ok(b.shift.left.some(x => x.role === 'G'), 'the missed German has no room before the limit, so it is named');
  assert.deepStrictEqual(JSON.stringify(fixed(b)), JSON.stringify(fixed(a)), 'meals, tea, the commitment and bed keep their times');
});

test('across wake times, moments and logged study: no overlap with fixed rows, no study after the limit, lectures whole', () => {
  for (const W of [660, 720, 780, 840, 895]) for (const off of [60, 180, 300, 420]) for (const used of [0, 45, 200]) for (const dip of [0, 300]) {
    const at = W + off; if (at > 1350) continue;
    const a = day(W, used, null, at, dip), b = day(W, used, at, at, dip), lim = b.shift.limit, tag = `wake ${W} at ${at} used ${used} dip ${dip}`;
    assert.ok(lim >= 1320 && lim <= 1410, tag + ': limit between 10 PM and 11:30 PM');
    const fx = b.rows.filter(r => (r.kind === 'life' || r.kind === 'sleep') && !/^(brk-|cx-break)/.test(r.id || ''));
    for (const r of study(b).filter(r => r.s >= at)) {
      assert.ok(!fx.some(f => f.s < r.e && r.s < f.e), `${tag}: ${r.title} overlaps a fixed row`);
      if (r.role !== 'C') assert.ok(r.e <= lim, `${tag}: ${r.title} ends after the limit`);
    }
    assert.deepStrictEqual(JSON.stringify(fixed(b)), JSON.stringify(fixed(a)), tag + ': fixed rows keep their times');
    // every lecture of the plan after the moment is either whole once, or carried to the next study day
    for (const r of study(b).filter(r => r.part === 'lec' && r.s >= at)) {
      const same = study(b).filter(x => x.part === 'lec' && x.s >= at && x.subj === r.subj);
      assert.strictEqual(same.length, 1, `${tag}: ${r.subj} lecture split`);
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
  assert.match(html, /if \(sc\.shift\[d\] != null\) was\.push\(sc\.shift\[d\]\); sc\.shift\[d\] = c;/);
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
