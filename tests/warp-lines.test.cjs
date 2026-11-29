// Warp-drive lines on opening and at the writing table, and the one-time line for an obtained Gu. Run: node --test tests/warp-lines.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const mottoSrc = /<script id="kg-motto-script">([\s\S]*?)<\/script>/.exec(html)[1];
const cultSrc = /<script id="kg-cult-script">([\s\S]*?)<\/script>/.exec(html)[1];
const w1 = {}; vm.runInNewContext(mottoSrc, { window: w1, Math, JSON, Array, Date });
const w2 = {}; vm.runInNewContext(cultSrc, { window: w2, Object, Math, String, JSON, Set, Array, Number, Date });
const { LINES, next } = w1.KgMotto, K = w2.KgCult;

test('50 distinct warp-drive lines, none about eternal life, none trading sleep or meals for study', () => {
  assert.strictEqual(LINES.length, 50);
  assert.strictEqual(new Set(LINES).size, 50);
  for (const l of LINES) {
    assert.ok(l.length > 10 && l.length < 160, l);
    assert.ok(!/eternal life|immortal/i.test(l), l);
    assert.ok(!/\b(sleep|skip (a )?meal|all[- ]nighter|no rest)\b/i.test(l), l);
  }
});

test('the deck shows every line once before any repeats, and a new deck never opens with the last line', () => {
  let st = null; const seen = [];
  for (let i = 0; i < 50; i++) { const r = next(st); seen.push(r.line); st = r.st; }
  assert.strictEqual(new Set(seen).size, 50);
  for (let k = 0; k < 20; k++) { const r = next(st, () => 0.999); assert.notStrictEqual(r.line, seen[49]); }
  assert.ok(LINES.includes(next({ order: [1, 2], i: 9 }).line), 'a broken saved state starts a fresh deck');
});

test('the lines show on opening and when the writing table opens, never during focus', () => {
  assert.ok(mottoSrc.includes("setTimeout(show, 900)"));
  assert.ok(mottoSrc.includes("classList.contains('kt-p-table')"));
  assert.ok(/body\.habit-shh #kg-motto,body\.kg-flow-on #kg-motto\{display:none\}/.test(html));
});

test('a Gu line is written once, trimmed, and can never be replaced', () => {
  const s = { vows: {} };
  assert.strictEqual(K.vowSave(s, 'maths:Sets', '   ', 1), false);
  assert.strictEqual(K.vowSave(s, 'maths:Sets', '  The  first brick   of the ship. ', 5), true);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(s.vows['maths:Sets'])), { line: 'The first brick of the ship.', at: 5, replies: {} });
  assert.strictEqual(K.vowSave(s, 'maths:Sets', 'Something else', 6), false);
  assert.strictEqual(s.vows['maths:Sets'].line, 'The first brick of the ship.');
  K.vowSave(s, 'maths:Limits', 'x'.repeat(500), 7);
  assert.strictEqual(s.vows['maths:Limits'].line.length, 200);
});

test('Iroha and Kaguya each answer once; a second reply or an unknown voice is ignored', () => {
  const s = { vows: {} }; K.vowSave(s, 'physics:Units', 'Measure twice, fly once.', 1);
  assert.strictEqual(K.vowReply(s, 'physics:Units', 'iroha', 'Good.'), true);
  assert.strictEqual(K.vowReply(s, 'physics:Units', 'iroha', 'Changed my mind.'), false);
  assert.strictEqual(K.vowReply(s, 'physics:Units', 'kaguya', ''), false);
  assert.strictEqual(K.vowReply(s, 'physics:Units', 'kaguya', 'yay!!'), true);
  assert.strictEqual(K.vowReply(s, 'physics:Units', 'someone', 'hi'), false);
  assert.strictEqual(K.vowReply(s, 'physics:None', 'iroha', 'hi'), false, 'no line, no reply');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(s.vows['physics:Units'].replies)), { iroha: 'Good.', kaguya: 'yay!!' });
});

test('the line opens only for an obtained Gu, asks before writing, and lives in the backed-up cultivation store', () => {
  assert.ok(cultSrc.includes("if (!g || g.acq !== 'obtained') return alert('This Gu is not obtained yet.')"));
  assert.ok(cultSrc.includes("Write this line permanently? You can\\'t edit it afterwards."));
  assert.ok(/BK_KEYS = [^\n]*'kg-cult-v1'/.test(html));
  assert.ok(!/data-a="cvowedit"|F\.cvowedit/.test(html), 'no edit path');
});
