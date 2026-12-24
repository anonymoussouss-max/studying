// Subject Focus Practice + Extra ALLEN Bank Integration (universe/subject-focus.js):
// Verifies auto-detection of covered chapters, Easy->Hard adaptive ramp & Easy/Medium/Hard/All difficulty controls,
// in-place merging of ALLEN JEE Advanced test papers, Maths Do Yourself drills, and ALLEN Races & Sheets across part files,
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

test('Subject Focus defaults to Easy -> Hard ramp and supports explicit Easy / Medium / Hard difficulty controls', async () => {
  const bank = [
    { id: 'al-dy-1', ch: 'm-basic-mathematics', t: 'Easy DY Q', type: 'num', a: 1, ex: 'DY', allenPhase: 1, lv: 0, src: 'allen-dy' },
    { id: 'al-jm-1', ch: 'm-basic-mathematics', t: 'Medium JM Q', type: 'num', a: 2, ex: 'JM', allenPhase: 1, lv: 1 },
    { id: 'al-tst-1', ch: 'm-basic-mathematics', t: 'Hard Test Q', type: 'num', a: 3, ex: 'JA-TEST', allenPhase: 2, lv: 1, src: 'allen-test' }
  ];
  const { SF, M, L } = loadEnv({
    L: { lectures: [{ id: 'l1', ch: 'm-basic-mathematics', subj: 'Maths', topic: 'Basic Mathematics' }] },
    banks: { Maths: bank }
  });

  assert.equal(SF.ui.diff, 'ramp', 'defaults to Easy -> Hard ramp');
  assert.equal(SF.questionDifficulty(bank[0]), 'easy');
  assert.equal(SF.questionDifficulty(bank[1]), 'medium');
  assert.equal(SF.questionDifficulty(bank[2]), 'hard');

  // Ramp starts on Easy (warm-up)
  await SF.startSession('Maths');
  assert.equal(L.subjFocus.cur.bid, 'al-dy-1', 'Q1 in ramp mode picks Easy first');
  assert.equal(L.subjFocus.cur.diff, 'easy');

  // After 2 right answers, ramp moves to Medium
  L.subjFocus.right = 2; L.subjFocus.streak = 2;
  const qMed = SF.pickNextQuestion(L.subjFocus, bank);
  assert.equal(qMed.bid, 'al-jm-1', 'ramp picks Medium at right=2');

  // After 5 right answers and streak >= 2, ramp pushes to Hard
  L.subjFocus.right = 5; L.subjFocus.streak = 2;
  const qHard = SF.pickNextQuestion(L.subjFocus, bank);
  assert.equal(qHard.bid, 'al-tst-1', 'ramp picks Hard at right=5, streak=2');

  // Explicit mid-session switch to Medium deals a Medium question
  L.subjFocus.cur.checked = false;
  await M.ACTIONS.sflivediff({ dataset: { v: 'medium' } });
  assert.equal(L.subjFocus.diff, 'medium');
  assert.equal(L.subjFocus.cur.bid, 'al-jm-1');
  assert.equal(L.subjFocus.poolSize, 1);

  // Explicit setup filter for Hard only includes Hard
  assert.equal(SF.filterPool(bank, ['m-basic-mathematics'], 'allen', 'all', 'hard').length, 1);
  assert.equal(SF.filterPool(bank, ['m-basic-mathematics'], 'allen', 'all', 'easy').length, 1);
});

test('ALLEN test papers (Phase 2), Do Yourself drills (Phase 1), and compact Races & Sheets hydrate and merge in-place across part files', async () => {
  const baseMaths = [
    { id: 'al-m-bm-1', ch: 'm-basic-mathematics', t: 'Solve |x - 2| = 5', type: 'mcq', opts: ['7', '3', '7 or -3', '5'], a: 2, ex: 'O-1', allenPhase: 1, topic: 'Modulus' }
  ];
  const { SF, M, L, internalBanks } = loadEnv({
    L: { lectures: [{ id: 'l1', ch: 'm-basic-mathematics', subj: 'Maths', topic: 'Basic Mathematics' }] },
    banks: { Maths: baseMaths },
    extraFiles: {
      'allen_tests_maths.json': { v: 1, q: [{ id: 'al-tst-bm-1', ch: 'm-basic-mathematics', t: 'JEE Adv Test Q', type: 'multi', opts: ['A', 'B', 'C', 'D'], a: [0, 2], ex: 'JA-TEST', allenPhase: 2, lv: 1, src: 'allen-test' }] },
      'allen_tests_maths_2.json': { v: 1, q: [{ id: 'al-tst-bm-adv-01', ch: 'm-basic-mathematics', t: 'Hard Nested Mod Q', type: 'num', a: 64, ex: 'JA-TEST', allenPhase: 2, lv: 1, src: 'allen-test' }] },
      'allen_do_yourself_maths.json': { v: 1, q: [{ id: 'al-dy-bm-1', ch: 'm-basic-mathematics', t: 'Solve |x+3|=2(5-x)', type: 'num', a: 2.333333, ex: 'DY', allenPhase: 1, lv: 0, src: 'allen-dy' }] },
      'allen_do_yourself_maths_2.json': { v: 1, q: [{ id: 'al-dy-bm-2', ch: 'm-basic-mathematics', t: 'Solve |x-1|=4', type: 'num', a: 5, ex: 'DY', allenPhase: 1, lv: 0, src: 'allen-dy' }] },
      'allen_races_maths_p1.json': { v: 1, q: [
        { id: 'ar-m-0001', ch: 'm-basic-mathematics', t: 'Race MCQ', a: 1, o: ['1', '2', '3', '4'], tp: 'Maths Race 1' },
        { id: 'ar-m-0002', ch: 'm-basic-mathematics', t: 'Race Multi', a: [0, 2], o: ['A', 'B', 'C', 'D'], y: 'multi', p: 2, lv: 1, tp: 'Maths Race 2' },
        { id: 'ar-m-0003', ch: 'm-basic-mathematics', t: 'Race Num', a: 42, y: 'num', p: 2, lv: 1, tp: 'Maths Race 3' }
      ] }
    }
  });

  const p2 = await M.bankPick(['m-basic-mathematics'], 10, { phase: 2 });
  assert.equal(p2.length, 4, 'Mastery Exam Phase 2 sees ALLEN Test Papers (parts 1 & 2) + Phase-2 Races');
  assert.equal(internalBanks.Maths.length, 8, 'in-place merge adds test paper parts + DY parts + hydrated race items without duplicates');
  assert.equal(M.__hasAllenChapter('m-basic-mathematics'), true);

  const raceMcq = internalBanks.Maths.find(q => q.id === 'ar-m-0001');
  assert.equal(raceMcq.type, 'mcq');
  assert.deepEqual(raceMcq.opts, ['1', '2', '3', '4']);
  assert.equal(raceMcq.ex, 'RACE');
  assert.equal(raceMcq.src, 'allen-race');
  assert.equal(raceMcq.allenPhase, 1);
  assert.equal(raceMcq.topic, 'Maths Race 1');

  M.ACTIONS.sfbank({ dataset: { v: 'tests' } });
  await SF.startSession('Maths');
  assert.equal(L.sched.focus['2026-12-23'], 'physics', 'Schedule Focus is untouched');
  assert.equal(L.subjFocus.poolSize, 2, 'Tests mode combines allen_tests_maths.json + allen_tests_maths_2.json');

  L.subjFocus = null;
  M.ACTIONS.sfbank({ dataset: { v: 'dy' } });
  await SF.startSession('Maths');
  assert.equal(L.subjFocus.poolSize, 2, 'DY mode combines part 1 + part 2');

  L.subjFocus = null;
  M.ACTIONS.sfbank({ dataset: { v: 'races' } });
  M.ACTIONS.sfdiff({ dataset: { v: 'all' } });
  await SF.startSession('Maths');
  assert.equal(L.subjFocus.poolSize, 3, 'Races mode isolates ALLEN Races & Sheets');
});

test('all 18 shipped JSON banks parse cleanly, Basic Mathematics races have zero Probability leaks, and sw.js caches all part files', () => {
  const bankFiles = [
    'allen_tests_maths.json',
    'allen_tests_maths_2.json',
    'allen_tests_physics.json',
    'allen_tests_physics_2.json',
    'allen_tests_physics_3.json',
    'allen_tests_chemistry.json',
    'allen_tests_chemistry_2.json',
    'allen_do_yourself_maths.json',
    'allen_do_yourself_maths_2.json'
  ];
  const raceFiles = [
    'allen_races_maths_p1.json',
    'allen_races_maths_p2.json',
    'allen_races_maths_p3.json',
    'allen_races_physics_p1.json',
    'allen_races_physics_p2.json',
    'allen_races_physics_p3.json',
    'allen_races_physics_p4.json',
    'allen_races_chemistry_p1.json',
    'allen_races_chemistry_p2.json'
  ];
  let total = 0;
  const seenIds = new Set();
  for (const fn of bankFiles) {
    const j = JSON.parse(fs.readFileSync(path.join(root, fn), 'utf8'));
    assert.ok(Array.isArray(j.q) && j.q.length >= 25, `${fn} has >= 25 questions`);
    for (const q of j.q) {
      assert.ok(q.id && q.ch && q.t && q.type && q.ex, `${fn} item has required fields`);
      assert.ok(!seenIds.has(q.id), `unique question id ${q.id}`);
      seenIds.add(q.id);
      if (q.type === 'mcq' || q.type === 'multi') {
        assert.equal(Array.isArray(q.opts) && q.opts.length, 4, `${fn}:${q.id} has 4 options`);
      }
      total++;
    }
  }
  assert.ok(total >= 520, `expected >= 520 total curated test/DY questions, got ${total}`);

  const bmHard = JSON.parse(fs.readFileSync(path.join(root, 'allen_tests_maths_2.json'), 'utf8')).q;
  assert.equal(bmHard.length, 40, 'allen_tests_maths_2.json ships 40 Hard Basic Mathematics questions');
  for (const q of bmHard) {
    assert.equal(q.ch, 'm-basic-mathematics', `${q.id} belongs to m-basic-mathematics`);
    assert.equal(q.allenPhase, 2, `${q.id} is Phase 2`);
    assert.equal(q.lv, 1, `${q.id} is hard tier`);
    assert.ok(q.sol && q.sol.length > 10, `${q.id} includes a step-by-step solution`);
  }

  let raceTotal = 0;
  for (const fn of raceFiles) {
    const j = JSON.parse(fs.readFileSync(path.join(root, fn), 'utf8'));
    assert.ok(Array.isArray(j.q) && j.q.length >= 100, `${fn} has >= 100 questions`);
    for (const q of j.q) {
      assert.ok(q.id && q.ch && q.t && q.a !== undefined, `${fn} item has required fields`);
      assert.ok(!seenIds.has(q.id), `unique question id ${q.id}`);
      seenIds.add(q.id);
      const ty = q.type || q.y || (Array.isArray(q.opts || q.o) ? 'mcq' : 'num');
      if (ty === 'mcq' || ty === 'multi') {
        const opts = q.opts || q.o;
        assert.equal(Array.isArray(opts) && opts.length, 4, `${fn}:${q.id} has 4 options`);
      }
      raceTotal++;
    }
  }
  assert.equal(raceTotal, 1367, `expected all 1367 Race/Sheet questions across 9 part files, got ${raceTotal}`);

  const raceP3 = JSON.parse(fs.readFileSync(path.join(root, 'allen_races_maths_p3.json'), 'utf8')).q;
  assert.equal(raceP3.filter(q => q.ch === 'm-basic-mathematics').length, 0, 'allen_races_maths_p3.json has zero m-basic-mathematics leaks');

  const rx = /\/allen_(?:(?:tests_|do_yourself_|races_)?(?:maths|physics|chemistry))(?:_p?\d+)?\.json$/;
  assert.ok(swSrc.includes("const CACHE = 'kaguya-desk-q150';"), 'sw.js cache bumped to q150');
  assert.ok(swSrc.includes('allen_(?:(?:tests_|do_yourself_|races_)?(?:maths|physics|chemistry))(?:_p?\\d+)?\\.json'), 'sw.js includes all ALLEN part-file routes');
  for (const p of ['/allen_maths.json', ...bankFiles.map(f => '/' + f), ...raceFiles.map(f => '/' + f)]) {
    assert.ok(rx.test(p), `sw.js route matches ${p}`);
  }
});
