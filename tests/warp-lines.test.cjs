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
  assert.ok(QUOTES[0].startsWith('People ask whether I know a warp drive can be made.'), 'v3 bank, in its preference order (1)');
  assert.strictEqual(QUOTES[159], 'My desire to succeed is great. Greater still must be my willingness to discover exactly where I am wrong.', '160');
  assert.ok(QUOTES.every(q => typeof q === 'string' && q.trim() === q && q.length > 0), 'non-empty');
  assert.ok(!QUOTES.includes('Let my ambition be limitless and my conclusions remain honest.'), 'the old bank is gone');
  const ids = TIERS.flat(); assert.strictEqual(ids.length, 160); assert.strictEqual(new Set(ids).size, 160);
  for (let i = 1; i <= 160; i++) assert.ok(ids.includes(i), 'missing ' + i);
  assert.strictEqual(JSON.stringify(TIERS.map(t => t.length)), '[20,30,40,40,30]'); assert.strictEqual(TIERS[0][0], 1); assert.strictEqual(TIERS[4][29], 160);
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
  assert.ok(/const KEYS = \[[^\]]*'kg-motto-v3'/.test(html) && !html.includes('kg-motto-v2'), 'a fresh key, synced and backed up with the desk');
});

test('favourites lean early in each rotation but tiers still mix', () => {
  const pos = [0, 0, 0, 0, 0]; let early = 0;
  for (let n = 0; n < 200; n++) { const { out } = run(null, 160); TIERS.forEach((t, ti) => t.forEach(id => { pos[ti] += out.indexOf(id); })); if (out.slice(0, 20).some(id => !TIERS[0].includes(id))) early++; }
  const avg = pos.map((p, ti) => p / (200 * TIERS[ti].length));
  for (let i = 1; i < 5; i++) assert.ok(avg[i - 1] < avg[i], 'tier ' + i + ' after ' + (i - 1) + ': ' + avg.map(Math.round));
  assert.ok(early > 0, 'some randomness: other tiers reach the opening twenty');
});

test('long quotes break at sentences and stay up longer; shown once a study day on opening the writing table, never during focus', () => {
  assert.deepStrictEqual(JSON.parse(JSON.stringify(lines(QUOTES[1]))), ['There is a difference between the universe refusing me and my ignorance failing to find a way.', 'I have no right to confuse the two.']);
  assert.strictEqual(lines(QUOTES[19]).length, 1);
  assert.ok(readMs(QUOTES[68]) > readMs(QUOTES[19])); assert.ok(readMs('x') >= 8000 && readMs('x'.repeat(900)) <= 22000);
  assert.ok(!mottoSrc.includes('setTimeout(show, 900)'), 'no longer on every page load');
  assert.ok(mottoSrc.includes("const check = () => { const now = B.classList.contains('kt-p-table'); if (now && !atTable) setTimeout(() => { if (B.classList.contains('kt-p-table')) show(); }, 700); atTable = now; };"), 'on opening the writing table');
  assert.ok(mottoSrc.includes("if (st && st.day === day()) return null; // today's quote was already shown") && mottoSrc.includes('r.st.day = day();'), 'once a study day, kept in the synced rotation');
  assert.ok(mottoSrc.includes('st.i -= 1; st.last = st.i > 0 ? st.order[st.i - 1] : null; delete st.day;'), 'a quote given back can still be shown today');
  assert.ok(mottoSrc.includes('if (!r) { showing = false; return; }'));
  assert.ok(mottoSrc.includes("const day = () => { const n = new Date(); if (n.getHours() < 12) n.setDate(n.getDate() - 1); return n.getFullYear()"), 'the quote day turns at noon with the schedule, not at midnight');
  assert.ok(!/getHours\(\) < 4/.test(mottoSrc), 'not the 4 AM desk day either');
  assert.ok(mottoSrc.includes("if (B.classList.contains('kt-p-table')) setTimeout(show, 60000); }, 20000);"), 'with the table open, the new day brings its quote just after noon');
  // the quote's day turns at noon: 12:30 AM is still last night, 12:30 PM is the new study day
  {
    const body = /const day = \(\) => \{([\s\S]*?)\};/.exec(mottoSrc)[1];
    const at = iso => { const F = class extends Date { constructor(...a) { super(...(a.length ? a : [iso])); } }; return new Function('Date', 'return () => {' + body + '}')(F)(); };
    assert.strictEqual(at('2026-12-16T00:30:00'), '2026-12-15', '12:30 AM is still the previous study day');
    assert.strictEqual(at('2026-12-16T11:59:00'), '2026-12-15', 'before noon is still the previous study day');
    assert.strictEqual(at('2026-12-16T12:00:00'), '2026-12-16', 'noon starts the new study day');
    assert.strictEqual(at('2026-12-16T23:59:00'), '2026-12-16', 'late evening is the same study day');
  }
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

test('the narrator reads the day\'s quote: motto-voice/NNN.mp3, stops when the quote closes, silent with the desk muted', () => {
  assert.ok(mottoSrc.includes("const VOICE = id => 'motto-voice/' + String(id).padStart(3, '0') + '.mp3';"));
  assert.ok(mottoSrc.includes("function prep(id) { try { if (localStorage.getItem('ame-mute-v1') === '1') return null;"), 'the sound switch silences it');
  assert.ok(mottoSrc.includes("\n    (drop ? f => f() : requestAnimationFrame)(() => { el.classList.toggle('ink', ink); el.classList.add('on'); timer = setTimeout("), 'the voice starts with the words');
  assert.ok(/play\(a\); \/\/ [^\n]*\n    \(drop \? f => f\(\)/.test(mottoSrc), 'the voice plays right before the words');
  assert.ok(mottoSrc.includes("voice = a; hall(a);") && mottoSrc.includes("cv.buffer = IR; dry.gain.value = 1.62; wet.gain.value = 0.9;"), 'a hall reverb around the voice');
  assert.ok(mottoSrc.includes("if (AC.state !== 'running') { AC.resume().catch(() => {}); return null; }"), 'never routes into a paused audio context (that would mute the voice)');
  assert.ok(mottoSrc.includes("if (voice) { try { voice.pause(); } catch (e) {} voice = null; }"), 'closing the quote stops the voice');
  assert.ok(mottoSrc.includes("const later = () => { if (talking()) voice.addEventListener('ended'"), 'the quote stays up until the voice ends');
  const gen = fs.readFileSync(path.join(__dirname, '..', 'tools', 'motto-voice.cjs'), 'utf8');
  assert.ok(gen.includes("const key = process.env.FISH_API_KEY;") && !/console\.\w+\([^\n]*(\+ ?key\b|\$\{key\})/.test(gen), 'the key only comes from the environment and is never printed');
  assert.ok(gen.includes("SPEED = 0.84") && gen.includes("prosody: { speed: SPEED"), 'slower than the default');
  assert.ok(gen.includes("reference_id: VOICE") && gen.includes("'e0d7279559794041979dcd8d4409d713'"));
  assert.ok(gen.includes("String(i + 1).padStart(3, '0') + '.mp3'"), 'same names as the page plays');
});

test('the beat: it winds up, the voice comes in on the drop, the drop loops under the voice, then it fades', () => {
  assert.ok(mottoSrc.includes("const BEAT = { url: 'motto-voice/beat.mp3', start: 3.4, drop: 6.96, loopEnd: 14.3, gain: 0.1 };"));
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'motto-voice', 'beat.mp3')), 'the beat file ships with the site');
  assert.ok(mottoSrc.includes("src.loop = true; src.loopStart = BEAT.drop; src.loopEnd = BEAT.loopEnd;") && mottoSrc.includes("src.start(t, BEAT.start); beat = { src, g }; return t + BEAT.drop - BEAT.start;"));
  assert.ok(mottoSrc.includes("const a = prep(r.id), drop = await beatIn();") && mottoSrc.includes("while (drop && AC.currentTime < drop - 0.008)"), 'the voice loads during the wind-up; words and voice wait for the drop on the audio clock');
  assert.ok(mottoSrc.includes("if (!showing || el.dataset.id !== String(r.id)) { beatOut(1.2); return; }"), 'closed during the wind-up: the beat stops');
  assert.ok(mottoSrc.includes("a.addEventListener('ended', () => beatOut(3));") && mottoSrc.includes("voice = null; } beatOut(1.2); }"), 'fades after the voice, and when the quote closes');
  assert.ok(mottoSrc.includes("if (localStorage.getItem('ame-mute-v1') === '1' || !ctx()) return 0;"), 'no beat with the sound off or audio not running: the voice starts at once');
  assert.ok(mottoSrc.includes("OUT = AC.createDynamicsCompressor();"), 'a limiter so voice and beat never clip');
});
