// Subject Focus Practice (universe/subject-focus.js):
// Verifies auto-detection of covered chapters, strict ALLEN bank scoping, 1-by-1 question flow,
// and complete separation from Schedule Focus (L.sched.focus).
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'universe/subject-focus.js'), 'utf8');

function loadEnv(opts = {}) {
  const L = Object.assign({
    lectures: [], ch: {}, medals: {}, dojoWaves: {}, dojoSkills: {}, skills: [],
    seenQ: {}, badBank: {}, sched: { focus: { '2026-12-23': 'physics' } }
  }, opts.L || {});
  const attempts = [];
  const irohaAsks = [];
  const M = {
    L,
    today: () => '2026-12-23',
    save() {},
    render() {},
    attemptLog: a => attempts.push(a),
    loadBank: async subj => (opts.banks && opts.banks[subj]) || [],
    PANELS: { practice: () => '<section class="kl-card">BASE PRACTICE</section>' },
    ACTIONS: {},
    FORMS: {}
  };
  const win = {
    MoonLab: M,
    KgCult: { LINKS: { 'Basic Mathematics': ['m-basic-mathematics'], 'Motion in a Straight Line': ['p-kinematics-1d'], 'Basic Concepts': ['c-mole-concept'] } },
    __irohaAsk: msg => irohaAsks.push(msg)
  };
  const ctx = { window: win, Date, Math, JSON, String, Number, Array, Set, Object, RegExp, console };
  vm.runInNewContext(src, ctx);
  return { SF: win.KgSubjectFocus, M, L, attempts, irohaAsks };
}

test('coveredChapters only returns chapters already started/done for the selected subject', () => {
  const { SF } = loadEnv({
    L: {
      lectures: [
        { id: 'l1', ch: 'm-basic-mathematics', subj: 'Maths', topic: 'Basic Mathematics Lec 14' },
        { id: 'l2', subj: 'Physics', topic: 'Motion in a Straight Line Lec 6' }
      ],
      ch: { 'c-mole-concept': { done: '2026-12-20', c: 3 } }
    }
  });
  assert.deepEqual(SF.coveredChapters('Maths'), ['m-basic-mathematics']);
  assert.deepEqual(SF.coveredChapters('Physics'), ['p-kinematics-1d']);
  assert.deepEqual(SF.coveredChapters('Chemistry'), ['c-mole-concept']);
});

test('starting Maths Focus pulls strictly from ALLEN questions of covered chapters and never changes Schedule Focus', async () => {
  const banks = {
    Maths: [
      { id: 'al-m-bm-1', ch: 'm-basic-mathematics', t: 'Solve |x - 2| = 5', type: 'mcq', opts: ['7', '3', '7 or -3', '5'], a: 2, ex: 'O-1', allenPhase: 1, topic: 'Modulus' },
      { id: 'al-m-bm-2', ch: 'm-basic-mathematics', t: 'Find log2(8)', type: 'num', a: 3, ex: 'S-1', allenPhase: 2, topic: 'Logarithm' },
      { id: 'al-m-qe-1', ch: 'm-quadratic-equations', t: 'Untouched Quadratic Q', type: 'mcq', opts: ['1', '2', '3', '4'], a: 0, ex: 'O-1', allenPhase: 1 },
      { id: 'base-m-bm-1', ch: 'm-basic-mathematics', t: 'Base non-ALLEN Q', type: 'num', a: 1 }
    ]
  };
  const { SF, M, L, irohaAsks } = loadEnv({
    L: { lectures: [{ id: 'l1', ch: 'm-basic-mathematics', subj: 'Maths', topic: 'Basic Mathematics' }] },
    banks
  });

  await SF.startSession('Maths');
  assert.equal(L.sched.focus['2026-12-23'], 'physics', 'Schedule Focus is untouched');
  assert.ok(L.subjFocus && L.subjFocus.state === 'open');
  assert.deepEqual(L.subjFocus.chs, ['m-basic-mathematics']);
  assert.equal(L.subjFocus.poolSize, 2, 'only ALLEN Basic Mathematics questions included; untouched Quadratic & non-ALLEN excluded');
  assert.equal(L.subjFocus.cur.ch, 'm-basic-mathematics');
  assert.notEqual(L.subjFocus.cur.bid, 'al-m-qe-1');

  // Answer current question correctly
  const cur = L.subjFocus.cur;
  if (cur.type === 'mcq') {
    M.ACTIONS.sfopt({ dataset: { v: String(cur.a) } });
    M.ACTIONS.sfcheck();
  } else {
    M.FORMS.sfans({ x: String(cur.a) });
  }
  assert.equal(L.subjFocus.cur.ok, true);
  assert.equal(L.subjFocus.right, 1);
  assert.equal(L.subjFocus.streak, 1);

  // Ask Iroha forwards the active question
  M.ACTIONS.sfiroha();
  assert.equal(irohaAsks.length, 1);
  assert.match(irohaAsks[0], /Basic Mathematics/);

  // Practice panel renders Subject Focus card above base Practice
  const html = M.PANELS.practice();
  assert.match(html, /data-kg="subject-focus"/);
  assert.match(html, /BASE PRACTICE/);
});
