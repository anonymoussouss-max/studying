// Warp-drive lines on opening and at the writing table, and the one-time line for an obtained Gu. Run: node --test tests/warp-lines.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const mottoSrc = /<script id="kg-motto-script">([\s\S]*?)<\/script>/.exec(html)[1];
const cultSrc = /<script id="kg-cult-script">([\s\S]*?)<\/script>/.exec(html)[1];
const w1 = {}; vm.runInNewContext(mottoSrc, { window: w1, Math, JSON, Array, Date, Object, Number, Set });
const w2 = {}; vm.runInNewContext(cultSrc, { window: w2, Object, Math, String, JSON, Set, Array, Number, Date });
const { QUOTES, TIERS, BY, next, lines, readMs } = w1.KgMotto, K = w2.KgCult;
const run = (st, n, rand) => { const out = []; for (let i = 0; i < n; i++) { const r = next(st, rand); out.push(r.id); st = JSON.parse(JSON.stringify(r.st)); } return { out, st }; };

test('160 distinct quotes, attributed to Ayan, and every one of them in exactly one tier', () => {
  assert.strictEqual(QUOTES.length, 160); assert.strictEqual(new Set(QUOTES).size, 160);
  assert.strictEqual(QUOTES[47], 'Let my ambition be limitless and my conclusions remain honest.', 'numbering follows the collection (48)');
  assert.ok(QUOTES[159].startsWith('Even if my lifetime proves insufficient'), '160');
  const ids = TIERS.flat(); assert.strictEqual(ids.length, 160); assert.strictEqual(new Set(ids).size, 160);
  for (let i = 1; i <= 160; i++) assert.ok(ids.includes(i), 'missing ' + i);
  assert.strictEqual(JSON.stringify(TIERS.map(t => t.length)), '[20,30,40,40,30]'); assert.strictEqual(TIERS[0][0], 48);
  assert.strictEqual(BY, 'Ayan - The Path Beyond Light');
  assert.ok(!/Fang Yuan|Reverend Insanity/.test(mottoSrc.replace(/\/\*[\s\S]*?\*\//g, '')), 'never presented as Fang Yuan or the novel');
});

test('320+ selections: every rotation holds all 160 once, nothing repeats early, and no repeat across the boundary', () => {
  for (const seed of [1, 7, 42, 99, 2026]) {
    let x = seed; const rand = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    const { out } = run(null, 480, rand); // three full rotations
    for (let r = 0; r < 3; r++) { const rot = out.slice(r * 160, r * 160 + 160); assert.strictEqual(new Set(rot).size, 160, 'rotation ' + r); }
    for (let i = 1; i < out.length; i++) assert.notStrictEqual(out[i], out[i - 1], 'back to back at ' + i);
    assert.notStrictEqual(out[160], out[159]); assert.notStrictEqual(out[320], out[319]);
  }
  // the boundary holds even when the new deal would open with the last quote
  let { st } = run(null, 160); const last = st.last;
  for (let k = 0; k < 30; k++) assert.notStrictEqual(next(st, () => 0).id, last);
});

test('the rotation survives a refresh or reopening, and every place advances the same one', () => {
  const store = {}; const take = () => { const r = next(store.k ? JSON.parse(store.k) : null); store.k = JSON.stringify(r.st); return r.id; };
  const seen = []; for (let i = 0; i < 400; i++) seen.push(take()); // quarters, table, quarters... all share one key
  assert.strictEqual(new Set(seen.slice(0, 160)).size, 160); assert.strictEqual(new Set(seen.slice(160, 320)).size, 160);
  const st = JSON.parse(store.k); assert.strictEqual(st.rot, 3); assert.strictEqual(st.i, 80);
  assert.ok(QUOTES.length && next({ order: [1, 2], i: 9 }).id >= 1, 'a broken saved state starts a fresh rotation');
  assert.ok(mottoSrc.includes("navigator.locks.request('kg-motto'"), 'two tabs take one at a time');
  assert.ok(/const KEYS = \[[^\]]*'kg-motto-v2'/.test(html), 'synced and backed up with the desk');
});

test('favourites lean early in each rotation but tiers still mix', () => {
  const pos = [0, 0, 0, 0, 0]; let early = 0;
  for (let n = 0; n < 200; n++) { const { out } = run(null, 160); TIERS.forEach((t, ti) => t.forEach(id => { pos[ti] += out.indexOf(id); })); if (out.slice(0, 20).some(id => !TIERS[0].includes(id))) early++; }
  const avg = pos.map((p, ti) => p / (200 * TIERS[ti].length));
  for (let i = 1; i < 5; i++) assert.ok(avg[i - 1] < avg[i], 'tier ' + i + ' after ' + (i - 1) + ': ' + avg.map(Math.round));
  assert.ok(early > 0, 'some randomness: other tiers reach the opening twenty');
});

test('long quotes break at sentences and stay up longer; shown once per fresh page load (never again on changing places), never during focus', () => {
  assert.deepStrictEqual(JSON.parse(JSON.stringify(lines(QUOTES[11]))), ['If the road beyond light exists, I shall search for it.', 'If it does not, I shall seek to understand why.']);
  assert.strictEqual(lines(QUOTES[13]).length, 1);
  assert.ok(readMs(QUOTES[141]) > readMs(QUOTES[13])); assert.ok(readMs('x') >= 8000 && readMs('x'.repeat(900)) <= 22000);
  assert.ok(mottoSrc.includes('setTimeout(show, 900)') && !mottoSrc.includes("p === 'kt-p-table'") && mottoSrc.split('setTimeout(show, 900)').length === 2, 'once per page load, not on changing places');
  assert.ok(html.includes('body.habit-shh #kg-motto,body.kg-flow-on #kg-motto{display:none}'));
  assert.ok(mottoSrc.includes("if (busy() || showing) return;"), 'nothing is used up while a session runs');
  assert.ok(html.includes('html[data-kd-time="night"] #kg-motto{') && html.includes('(prefers-reduced-motion:no-preference){#kg-motto.ink'));
});

test('the real Reverend Insanity audio clips are untouched and keep their own rotation', () => {
  const clips = html.match(/^    \['\d\d', '(Fang Yuan|Reverend Insanity)', \[\[/gm) || [];
  assert.strictEqual(clips.length, 15);
  assert.ok(html.includes("['02', 'Fang Yuan', [[0.1, 3.7, 'As long as I want to go, there will be a road for me to step on.']"));
  assert.ok(html.includes("[15.6, 18.9, 'Walk your own path.']]]"));
  assert.ok(!/kg-motto/.test(html.slice(html.indexOf('Fang Yuan quote popup'), html.indexOf('Fang Yuan quote popup') + 4000)));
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
