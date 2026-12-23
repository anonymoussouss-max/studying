// Spaced Repetition Classroom ask/repair sync guard (universe/planner.js):
// Verifies skill-name resolution, Q1./Q2. period-terminated question capture, and repair verbatim-question preservation.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const plannerSrc = fs.readFileSync(path.join(root, 'universe/planner.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function loadPatchedCore(skills = []) {
  const start = html.indexOf('window.KgReviewCore = (() => {');
  const end = html.indexOf('})();', start) + 5;
  assert.ok(start > -1 && end > start, 'KgReviewCore found in index.html');
  const coreSrc = html.slice(start, end);
  const askCalls = [];
  const win = {
    MoonLab: { L: { skills } },
    __kgRepairing: false,
    __kgAsk: async (who, text) => { askCalls.push({ who, text }); return { reply: 'NONE' }; }
  };
  const ctx = {
    window: win,
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    Date, AbortController, setTimeout, clearTimeout, JSON, Math, String, Array, Set, Object, RegExp, Number
  };
  vm.runInNewContext(coreSrc + '\n' + plannerSrc, ctx);
  return { C: win.KgReviewCore, win, askCalls };
}

test('checkAsk resolves readable skill names and lecture titles instead of refusing with skill not in block', () => {
  const skills = [
    { id: 'sk-m13', name: 'Logarithmic equations and inequalities', pct: 20 },
    { id: 'sk-p06', name: 'Motion in a Straight Line Lec 6', pct: 78 }
  ];
  const { C } = loadPatchedCore(skills);
  const ws = {
    id: 'w1',
    sk: ['sk-m13', 'sk-p06'],
    items: [
      { lec: 'l13', title: 'Basic Mathematics Lecture 13', skills: ['sk-m13'] },
      { lec: 'l06', title: 'Motion in a Straight Line 06', skills: ['sk-p06'] }
    ],
    qs: []
  };
  const r1 = C.checkAsk(ws, { block: 'w1', skill: 'Logarithmic equations', q: 'Solve for x: log2(x) + log2(x - 2) = 3.' }, 1);
  assert.equal(r1.err, undefined);
  assert.equal(r1.skill, 'sk-m13');

  // Even an unmatched label falls back to the weakest untested skill in the block rather than refusing
  const r2 = C.checkAsk(ws, { block: 'w1', skill: 'Unrelated Label', q: 'Solve for x: log2(x) + log2(x - 2) = 3.' }, 1);
  assert.equal(r2.err, undefined);
  assert.equal(r2.skill, 'sk-m13');
});

test('proseQuestion captures period-terminated Q1./Q2. math problems from chat replies', () => {
  const { C } = loadPatchedCore();
  const reply = 'First one, straight in. Mind the domain before you do anything else.\n\nQ1. Solve for x: log₂(x) + log₂(x − 2) = 3.';
  const q = C.proseQuestion(reply);
  assert.match(q, /Solve for x: log₂\(x\) \+ log₂\(x − 2\) = 3\./);
});

test('hidden repair pass preserves the verbatim chat question instead of accepting a hallucinated substitute', async () => {
  const skills = [{ id: 'sk-m13', name: 'Maths · Lecture 13', pct: 0 }];
  const { C, win, askCalls } = loadPatchedCore(skills);
  const ws = {
    id: 'w1',
    sk: ['sk-m13'],
    items: [{ lec: 'l13', title: 'Basic Mathematics 13', skills: ['sk-m13'] }],
    qs: [],
    lastSaid: 'First one, straight in.\n\nQ1. Solve for x: log₂(x) + log₂(x − 2) = 3.'
  };
  win.__kgRepairing = true;
  const r = C.checkAsk(ws, { block: 'w1', skill: 'sk-m13', q: 'Q1. Find all real x satisfying √(x + 3) > x − 3.' }, 1);
  assert.equal(r.err, undefined);
  assert.match(r.q, /log₂\(x\) \+ log₂\(x − 2\) = 3/);

  await win.__kgAsk('iroha', '[desk check, not shown in my chat. If her reply asked a new question for the block, output ONLY this line: <<act ...>>]');
  assert.equal(askCalls.length, 1);
  assert.match(askCalls[0].text, /copy the EXACT question text verbatim/);
});
