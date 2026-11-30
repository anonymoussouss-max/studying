// Iroha's mode chip: off → tutor → teach → off. Run: node --test tests/teach-mode.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const block = /\n  const TUTOR_KEY = "kg-tutor";[\s\S]*?\n  window\.__kgTutorNote = [^\n]*\n/.exec(html)[0];
const TUTOR_NOTE = JSON.parse('"' + /const TUTOR_NOTE = "([^\n]*)";/.exec(html)[1] + '"');
const TEACH_NOTE = JSON.parse('"' + /const TEACH_NOTE = "([^\n]*)";/.exec(html)[1] + '"');
const ASSESS_NOTE = JSON.parse('"' + /const ASSESS_NOTE = "([^\n]*)";/.exec(html)[1] + '"');

function load(initial) {
  const store = {}; if (initial != null) store['kg-tutor'] = initial;
  const said = [], el = () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } });
  const ctx = { window: {}, said, store,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    document: { createElement: el }, ichips: { prepend() {}, btns: [] }, iAdd: (r, t) => said.push(t), iSend() {} };
  ctx.ichips.prepend = b => ctx.ichips.btns.push(b);
  vm.runInNewContext(block, ctx);
  const btn = ctx.ichips.btns.find(b => b.id === 'iroha-tutor');
  return { ctx, btn, note: () => ctx.window.__kgTutorNote() };
}

test('three states: off, tutor ("1", as before), teach ("2")', () => {
  assert.strictEqual(load(null).note(), ASSESS_NOTE);
  assert.strictEqual(load('0').note(), ASSESS_NOTE);
  const t = load('1'); assert.strictEqual(t.note(), TUTOR_NOTE, 'stored "1" still means tutor mode'); assert.match(t.btn.textContent, /tutor: on/);
  const k = load('2'); assert.strictEqual(k.note(), TEACH_NOTE); assert.match(k.btn.textContent, /teach: on/); assert.strictEqual(k.btn.attrs['aria-pressed'], 'true');
});

test('the chip cycles off → tutor → teach → off and stores each state', () => {
  const m = load(null); assert.match(m.btn.textContent, /tutor: off/); assert.strictEqual(m.btn.attrs['aria-pressed'], 'false');
  m.btn.onclick(); assert.strictEqual(m.ctx.store['kg-tutor'], '1'); assert.strictEqual(m.note(), TUTOR_NOTE);
  m.btn.onclick(); assert.strictEqual(m.ctx.store['kg-tutor'], '2'); assert.strictEqual(m.note(), TEACH_NOTE); assert.match(m.ctx.said[1], /Teach mode on/);
  m.btn.onclick(); assert.strictEqual(m.ctx.store['kg-tutor'], '0'); assert.strictEqual(m.note(), ASSESS_NOTE);
});

test("tutor mode's note is unchanged", () => {
  assert.strictEqual(require('crypto').createHash('sha256').update(TUTOR_NOTE).digest('hex'), '9245d2f24e2d10a3e2b72e20626319b5fbbaaed759796c50070db0218854ac43', 'TUTOR_NOTE text changed');
  assert.ok(TUTOR_NOTE.startsWith('\n\n[not typed by me: TUTOR MODE is on. Teach Socratically.'));
  assert.ok(TUTOR_NOTE.endsWith('unless I press Show solution or say yes to your offer.]'));
});

test('TEACH_NOTE: one idea, ask first, mark explicitly, misconceptions, connect to exam, recall test, readable maths', () => {
  for (const s of ['Teach ONE idea at a time', '150 words', 'JEE physics, chemistry and maths', 'predict-or-apply questions, then stop and wait',
    'Mark every answer explicitly', '✓ or ✗', 'name the exact misconception', 'right physics in the wrong exam wording, or wrong physics',
    'one-line anchor', 'Connect:', 'exact phrases the marker looks for', 'Pure-recall items', 'let me set the problem up first',
    'exam-presentable working', 'only works by coincidence', 'cold recall test', 'redo of only the items I missed',
    "If you can't read an attempt, say so and don't grade it", 'never draw it with ASCII art', 'never ^, _ or LaTeX', 'Show solution'])
    assert.ok(TEACH_NOTE.includes(s), s);
});

test('teach mode never cuts sleep, meals, reading or bedtime', () => {
  assert.ok(TEACH_NOTE.includes('Never suggest cutting sleep, meals, reading or the 1:30 AM bedtime'));
  assert.ok(TEACH_NOTE.includes('never push study into wind-down'));
  assert.ok(!/cut (your |my )?(sleep|meals?|reading|bedtime)/i.test(TEACH_NOTE.replace(/Never suggest cutting[^.]*\./, '')), 'no suggestion to cut protected time');
});

test('teach mode counts as study for the desk actions', () => {
  assert.match(html, /return \/\^\[12\]\$\/\.test\(localStorage\.getItem\('kg-tutor'\) \|\| ''\);/);
  assert.match(html, /\/tutor\|teach\/i/);
});
