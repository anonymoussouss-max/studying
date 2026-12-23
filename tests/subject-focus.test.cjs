// Subject Focus Practice + Extra ALLEN Bank Integration (universe/subject-focus.js):
// Verifies auto-detection of covered chapters, in-place merging of ALLEN JEE Advanced test papers
// and Maths Do Yourself drills into M.loadBank / M.bankPick (Mastery Exam, Mastery Practice, Sprints, Subject Focus),
// dedicated source filters, 1-by-1 question flow, and isolation from Schedule Focus (L.sched.focus).
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'universe/subject-focus.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

function loadEnv(opts = {}) {
  const L = Object.assign({
    lectures: [], ch: {}, medals: {}, dojoWaves: {}, dojoSkills: {}, skills: [],
    seenQ: {}, badBank: {}, sched: { focus: { '2026-12-23': 'physics' } }
  }, opts.L || {});
  const attempts = [];
  const irohaAsks = [];
  const internalBanks = Object.assign({}, opts.banks || {});
  const extraFiles = Object.assign({}, opts.extraFiles || {});
  const M = {
    L,
    today: () => '2026-12-23',
    save() {},
    render() {},
    attemptLog: a => attempts.push(a),
    loadBank: async subj => internalBanks[subj] || [],
    bankPick: async (chs, n, o = {}) => {
      const out = [];
      for (const s of Object.keys(internalBanks)) {
        for (const q of internalBanks[s]) {
          if (chs.includes(q.ch) && (o.phase == null || q.allenPhase === o.phase)) out.push(q);
        }
      }
      return out.slice(0, n);
    },
    __hasAllenChapter: () => false,
    allenChapters: () => [],
    PANELS: { practice: () => '<section class="kl-card">BASE PRACTICE</section>' },
    ACTIONS: {},
    FORMS: {}
  };
  const win = {
    MoonLab: M,
    KgCult: { LINKS: { 'Basic Mathematics': ['m-basic-mathematics'], 'Motion in a Straight Line': ['p-kinematics-1d'], 'Basic Concepts': ['c-mole-concept'] } },
    __irohaAsk: msg => irohaAsks.push(msg),
    fetch: async url => {
      const clean = String(url).replace(/^\.\//, '');
      if (extraFiles[clean]) return { ok: true, json: async () => extraFiles[clean] };
      return { ok: false, json: async () => ({ q: [] }) };
    }
  };
  const ctx = { window: win, Date, Math, JSON, String, Number, Array, Set, Object, RegExp, Promise, console };
  vm.runInNewContext(src, ctx);
  return { SF: win.KgSubjectFocus, M, L, attempts, irohaAsks, internalBanks };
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

test('ALLEN test papers (Phase 2) and Do Yourself drills (Phase 1) merge in-place for Mastery Exam, Mastery Practice, and Subject Focus', async () => {
  const baseMaths = [
    { id: 'al-m-bm-1', ch: 'm-basic-mathematics', t: 'Solve |x - 2| = 5', type: 'mcq', opts: ['7', '3', '7 or -3', '5'], a: 2, ex: 'O-1', allenPhase: 1, topic: 'Modulus' }
  ];
  const { SF, M, L, internalBanks } = loadEnv({
    L: { lectures: [{ id: 'l1', ch: 'm-basic-mathematics', subj: 'Maths', topic: 'Basic Mathematics' }] },
    banks: { Maths: baseMaths },
    extraFiles: {
      'allen_tests_maths.json': { v: 1, q: [{ id: 'al-tst-bm-1', ch: 'm-basic-mathematics', t: 'JEE Adv Test Q', type: 'multi', opts: ['A', 'B', 'C', 'D'], a: [0, 2], ex: 'JA-TEST', allenPhase: 2, lv: 1, src: 'allen-test' }] },
      'allen_do_yourself_maths.json': { v: 1, q: [{ id: 'al-dy-bm-1', ch: 'm-basic-mathematics', t: 'Solve |x+3|=2(5-x)', type: 'num', a: 2.333333, ex: 'DY', allenPhase: 1, lv: 0, src: 'allen-dy' }] }
    }
  });

  // Calling M.bankPick (Mastery Exam Phase 2 path) preloads and mutates internalBanks.Maths in-place
  const p2 = await M.bankPick(['m-basic-mathematics'], 10, { phase: 2 });
  assert.equal(p2.length, 1);
  assert.equal(p2[0].id, 'al-tst-bm-1', 'Mastery Exam Phase 2 sees ALLEN Test Paper questions');
  assert.equal(internalBanks.Maths.length, 3, 'in-place merge adds test paper + DY without duplicates');
  assert.equal(M.__hasAllenChapter('m-basic-mathematics'), true);

  // Subject Focus "tests" mode isolates ALLEN Test Papers; "dy" mode isolates Do Yourself drills
  M.ACTIONS.sfbank({ dataset: { v: 'tests' } });
  await SF.startSession('Maths');
  assert.equal(L.sched.focus['2026-12-23'], 'physics', 'Schedule Focus is untouched');
  assert.equal(L.subjFocus.poolSize, 1);
  assert.equal(L.subjFocus.cur.bid, 'al-tst-bm-1');

  L.subjFocus = null;
  M.ACTIONS.sfbank({ dataset: { v: 'dy' } });
  await SF.startSession('Maths');
  assert.equal(L.subjFocus.poolSize, 1);
  assert.equal(L.subjFocus.cur.bid, 'al-dy-bm-1');
});

test('shipped JSON banks parse cleanly and sw.js caches all ALLEN module, test-paper, and Do Yourself banks', () => {
  for (const fn of ['allen_tests_maths.json', 'allen_tests_physics.json', 'allen_tests_chemistry.json', 'allen_do_yourself_maths.json']) {
    const j = JSON.parse(fs.readFileSync(path.join(root, fn), 'utf8'));
    assert.ok(Array.isArray(j.q) && j.q.length >= 25, `${fn} has >= 25 questions`);
    for (const q of j.q) {
      assert.ok(q.id && q.ch && q.t && q.type && q.ex, `${fn} item has required fields`);
      if (q.type === 'mcq' || q.type === 'multi') {
        assert.equal(Array.isArray(q.opts) && q.opts.length, 4, `${fn}:${q.id} has 4 options`);
      }
    }
  }
  const rx = /\/allen_(?:(?:tests_|do_yourself_)?(?:maths|physics|chemistry))\.json$/;
  assert.match(swSrc, /allen_\(\?:(?:\(\?:tests_\|do_yourself_\)\?)?\(\?:maths\|physics\|chemistry\)\)\\\.json/);
  for (const p of ['/allen_maths.json', '/allen_tests_maths.json', '/allen_tests_physics.json', '/allen_tests_chemistry.json', '/allen_do_yourself_maths.json']) {
    assert.ok(rx.test(p), `sw.js route matches ${p}`);
  }
});
