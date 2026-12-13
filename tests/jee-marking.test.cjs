// JEE Main marking on the timed sprint (13 Dec 2026). Run: node --test tests/jee-marking.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = html.match(/  const jeeMarks = qs => [^\n]*\n  const jeeLine = qs => [^\n]*\n/)[0];
const ctx = {}; vm.runInNewContext(src + 'this.jeeMarks = jeeMarks; this.jeeLine = jeeLine;', ctx);

test('+4 right, −1 wrong, 0 blank; wrong guesses are counted as what blank would have saved', () => {
  const qs = [{ x: '3', ok: true }, { x: '1', ok: true, conf: 'guess' }, { x: '7', ok: false, conf: 'guess' }, { x: '2', ok: false, conf: 'sure' }, { x: '' }, { x: '  ' }, {}, { x: '0', ok: true }];
  assert.strictEqual(JSON.stringify(ctx.jeeMarks(qs)), JSON.stringify({ pts: 10, max: 32, r: 3, w: 2, b: 3, gw: 1 }));
  assert.strictEqual(ctx.jeeLine(qs), '<p class="kl-small">JEE Main marking: <b>10/32</b> · 3 right (+12), 2 wrong (−2), 3 blank · leaving your 1 wrong guess blank would have saved 1 mark</p>');
  assert.match(ctx.jeeLine([{ x: '1', ok: false }, { x: '2', ok: false, conf: 'guess' }, { x: '3', ok: false, conf: 'guess' }]), /<b>-3\/12<\/b>[\s\S]*your 2 wrong guesses blank would have saved 2 marks/);
  assert.strictEqual(ctx.jeeMarks([]).max, 0);
});

test('the finished sprint shows it; an open sprint says how it will be scored', () => {
  assert.ok(html.includes("${s.state === 'done' ? jeeLine(s.qs) : '<p class=\"kl-small\">Scored like JEE Main too: +4 right, −1 wrong, 0 if you leave it blank.</p>'}"));
});

test('the sprint is 10 problems in 25 minutes (ayan OK\'d the change on 13 Dec 2026)', () => {
  assert.ok(html.includes("sprint: v => startSet('sprint', [v.ch], 10, 25, { hard: v.level === 'hard' }),"));
  assert.ok(html.includes('<h3>10 problems, 25 minutes</h3>'));
  assert.ok(!html.includes('<h3>8 problems, 20 minutes</h3>'));
  const NEWS = html.match(/const NEWS = \[\{ v: '([\d-]+)'/); assert.ok(NEWS && NEWS[1] >= '2026-12-14', 'a What\'s new note for it');
});
