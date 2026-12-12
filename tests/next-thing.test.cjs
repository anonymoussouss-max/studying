// Next-thing card (13 Dec 2026): the home card names the study block running now or the next one, with its time and first item.
// Run: node --test tests/next-thing.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const grab = re => { const m = html.match(re); assert.ok(m, String(re)); return m[0]; };
const src = [grab(/  const SUBJN = \{ maths: 'Maths'[^\n]*\n/), grab(/  const short = t => String\(t \|\| ''\)\.split\(' · '\)\.slice\(0, 2\)[^\n]*\n/),
  grab(/  const clock = m => [^\n]*\n/), grab(/  const inDur = m => [^\n]*\n/), grab(/  const bare = t => [^\n]*\n/), grab(/  function blockLine\(r, now\) \{[^\n]*\n[^\n]*\n/)].join('');
const ctx = { esc: s => String(s).replace(/</g, '&lt;') }; vm.runInNewContext(src + 'this.blockLine = blockLine; this.clock = clock;', ctx);

test('block line: now with its end time, or next with its start and how long until it', () => {
  const r = { kind: 'study', subj: 'physics', s: 765, e: 861, title: 'Watch Motion in a Straight Line · lecture 8 of 15 · 1:35:16 video runtime' };
  assert.strictEqual(ctx.blockLine(r, 800), 'Now · Physics block until 2:21 PM · Watch Motion in a Straight Line · lecture 8 of 15');
  assert.strictEqual(ctx.blockLine(r, 700), 'Next · Physics block at 12:45 PM (in 1 h 5 min) · Watch Motion in a Straight Line · lecture 8 of 15');
  assert.strictEqual(ctx.blockLine(Object.assign({}, r, { subj: 'chem', s: 1300, e: 1320 }), 1290), 'Next · Chemistry block at 9:40 PM (in 10 min) · Watch Motion in a Straight Line · lecture 8 of 15');
  assert.strictEqual(ctx.blockLine(Object.assign({}, r, { subj: 'maths', title: 'Sunday · Maths (provisional pick: not enough recorded PCM time yet to compare shares)' }), 700), 'Next · Maths block at 12:45 PM (in 1 h 5 min) · Sunday · Maths');
  assert.strictEqual(ctx.blockLine(null, 800), '');
  assert.strictEqual(ctx.clock(1450), '12:10 AM');
});

test('the card uses it: Start this block / Start now, the form opens filled with that block, a bookmark still wins', () => {
  for (const w of ["if (!bm && !rv && blkRow && SUBJN[blkRow.subj]) pt = [blkRow.subj, bare(blkRow.title)];",
    "if (blk) return { k: 'block', line: blk, b: go(blkRow.s <= now ? 'Start this block' : 'Start now') + plan() };",
    "line: 'Pick up here · ' + mark + (blk ? `<br><span class=\"kqp-blk\">${blk}</span>` : '')"]) assert.ok(html.includes(w), w);
});
