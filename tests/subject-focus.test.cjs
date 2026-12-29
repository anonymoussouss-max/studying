// Subject Focus Practice + Extra ALLEN Bank Integration + Adaptive Harder Twin on Miss + Live PDF Question Cropper (universe/subject-focus.js):
// Verifies auto-detection of covered chapters, Easy->Hard adaptive ramp & Easy/Medium/Hard/All difficulty controls,
// in-place bank sanitization (missing-diagram, garbled PDF math/fraction dumps, curve-option dumps, CSS .kg-vec/.kg-hat vector arrows & split exponents),
// live PDF question & diagram auto-cropper (1-column & 2-column ALLEN layouts, kerned glyph merger, joinedAlpha + chapter aliases,
// diagram vault unlocking when chapter PDF is attached, and zero orphan Option (A)-(D) when crop misses),
// adaptive harder same-trap twin remediation on wrong answers (Iroha AI twin + local bank concept/step-up fallback),
// render stability guard (in-place SF updates, no-op Practice redraw skip, #kt-bench & scrollTop lock, deferred hidden HabitDesk refresh),
// auto-gradable preference, one-click Bad Q hiding,
// in-place merging of ALLEN JEE Advanced test papers, Maths Do Yourself drills, and ALLEN Races & Sheets across part files,
// dedicated source filters, 1-by-1 question flow, and isolation from Schedule Focus (L.sched.focus).
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'universe/subject-focus.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const challengeSrc = fs.readFileSync(path.join(root, 'universe/challenge.js'), 'utf8');

function makePdfLine(x0, top, text, charW = 3.9, h = 9.5) {
  const words = [];
  let cx = x0;
  for (const tok of text.split(/\s+/).filter(Boolean)) {
    const w = Math.max(4.5, tok.length * charW);
    words.push({ text: tok, x0: Math.round(cx * 10) / 10, x1: Math.round((cx + w) * 10) / 10, top, bottom: Math.round((top + h) * 10) / 10 });
    cx += w + 2.8;
  }
  return words;
}

const SAMPLE_PDF_PAGES = [
  {
    w: 595.3,
    h: 841.9,
    words: [].concat(
      makePdfLine(251.6, 26.5, 'EXERCISE (O-1)', 6.0, 12),
      makePdfLine(36, 62.5, '1. Find the unit vector in the direction of 3i + 4j.'),
      makePdfLine(48, 78.5, '(A) (3i+4j)/5 (B) (3i-4j)/5 (C) (4i+3j)/5 (D) None'),
      makePdfLine(36, 112.5, '4. Two vectors a and b add to give a resultant c = a + b.'),
      makePdfLine(48, 126.5, 'In which of these cases angle between a and b is'),
      makePdfLine(48, 140.5, 'maximum: (a, b, c represent magnitudes)'),
      makePdfLine(48, 158.5, '(A) c = a + b (B) c^2 = a^2 + b^2'),
      makePdfLine(48, 174.5, '(C) c = a - b (D) can not be determined'),
      makePdfLine(36, 212.5, '5. If |A + B| = |A - B|, then the angle between A and B:'),
      makePdfLine(48, 228.5, '(A) 0° (B) 45° (C) 90° (D) 180°'),
      makePdfLine(310, 62.5, '8. A particle of mass m is at rest at the origin at time t = 0.'),
      makePdfLine(322, 76.5, 'It is subjected to a force F(t) = F0 e^(-bt) in the x'),
      makePdfLine(322, 90.5, 'direction. Its speed v(t) is depicted by which of the'),
      makePdfLine(322, 104.5, 'following curves? [AIEEE - 2012]'),
      makePdfLine(320, 145.0, '(A) F0/mb v(t) t'),
      makePdfLine(440, 145.0, '(B) F0/mb v(t) t'),
      makePdfLine(320, 222.0, '(C) F0/mb v(t) t'),
      makePdfLine(440, 222.0, '(D) F0/mb v(t) t'),
      makePdfLine(310, 282.5, '9. A ball is thrown vertically upwards with speed 20 m/s.'),
      makePdfLine(322, 296.5, 'Find maximum height reached (g = 10 m/s^2).')
    )
  },
  {
    w: 595.3,
    h: 841.9,
    words: [].concat(
      makePdfLine(40, 42.0, 'Illustrations', 5.5, 11),
      makePdfLine(40, 82.0, '1. In the diagram, we have BP = 8, AB = 10,'),
      makePdfLine(54, 98.0, 'CD = 7 and angle APC = 60°. Find the area'),
      makePdfLine(54, 114.0, 'of the circle.'),
      [
        { text: 'A', x0: 368.0, x1: 375.0, top: 87.0, bottom: 97.0 },
        { text: 'B', x0: 395.0, x1: 402.0, top: 64.0, bottom: 74.0 },
        { text: 'P', x0: 470.0, x1: 477.0, top: 112.0, bottom: 122.0 },
        { text: 'C', x0: 430.0, x1: 437.0, top: 164.0, bottom: 174.0 },
        { text: 'D', x0: 380.0, x1: 387.0, top: 157.0, bottom: 167.0 }
      ],
      makePdfLine(40, 202.0, '2. Solve |x - 3| + |x + 2| = 7 for real values of x.')
    )
  }
];

function loadEnv(opts = {}) {
  const L = Object.assign({
    lectures: [], modules: [], ch: {}, medals: {}, dojoWaves: {}, dojoSkills: {}, skills: [],
    seenQ: {}, badBank: {}, sched: { focus: { '2026-12-23': 'physics' } }
  }, opts.L || {});
  const attempts = [];
  const irohaAsks = [];
  const bareAsks = [];
  const internalBanks = Object.assign({}, opts.banks || {});
  const extraFiles = Object.assign({}, opts.extraFiles || {});
  let renderCount = 0;
  let softRenderCount = 0;
  let habitRefreshCount = 0;
  const M = {
    L,
    section: opts.section || 'study',
    tab: opts.tab || 'practice',
    today: () => '2026-12-23',
    save() {},
    render() { renderCount++; if (opts.onRender) opts.onRender(); },
    softRender() { softRenderCount++; if (opts.onRender) opts.onRender(); return true; },
    notify() {},
    attemptLog: a => attempts.push(a),
    notesFile: opts.notesFile,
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
    PANELS: { practice: opts.basePractice || (() => '<section class="kl-card">BASE PRACTICE</section>') },
    ACTIONS: {},
    FORMS: {}
  };
  const win = {
    MoonLab: M,
    HabitDesk: { refresh() { habitRefreshCount++; return true; } },
    KgCult: { LINKS: { 'Basic Mathematics': ['m-basic-mathematics'], 'Motion in a Straight Line': ['p-kinematics-1d'], 'Basic Concepts': ['c-mole-concept'] } },
    __irohaAsk: msg => irohaAsks.push(msg),
    __kgAsk: opts.kgAsk
      ? async (who, text) => { bareAsks.push({ who, text }); return opts.kgAsk(who, text); }
      : undefined,
    pdfjsLib: opts.pdfjsLib,
    addEventListener: opts.addEventListener,
    fetch: async url => {
      const clean = String(url).replace(/^\.\//, '');
      if (extraFiles[clean]) return { ok: true, json: async () => extraFiles[clean] };
      return { ok: false, json: async () => ({ q: [] }) };
    }
  };
  const ctx = {
    window: win,
    document: opts.document,
    Blob: typeof Blob !== 'undefined' ? Blob : undefined,
    URL: typeof URL !== 'undefined' ? URL : undefined,
    ArrayBuffer, Uint8Array,
    Date, Math, JSON, String, Number, Array, Set, Map, Object, RegExp, Promise, setTimeout, clearTimeout, console
  };
  vm.runInNewContext(src, ctx);
  return {
    SF: win.KgSubjectFocus, M, L, win, attempts, irohaAsks, bareAsks, internalBanks,
    counts: () => ({ renderCount, softRenderCount, habitRefreshCount })
  };
}

function challengeEnv(subj, overrides = {}) {
  const window = {};
  vm.runInNewContext(challengeSrc, { window });
  const bank = window.KgChallenge.bySubject[subj];
  const ch = bank[0].ch;
  const env = loadEnv({ banks: { [subj]: bank }, L: { lectures: [{ ch, subj }], ...overrides } });
  env.win.KgChallenge = window.KgChallenge;
  env.M.ACTIONS.sfsubj({ dataset: { v: subj } });
  return { ...env, bank };
}
function answer(env, value) {
  const q = env.L.subjFocus.cur;
  q.x = String(value ?? q.a);
  env.M.ACTIONS.sfcheck();
}
test('daily focus uses five distinct hard problems, finishes unaided and expires on the next study day', async () => {
  for (const subj of ['Maths', 'Physics', 'Chemistry']) {
    const env = challengeEnv(subj), { M, L, SF } = env;
    assert.match(SF.cardHTML(), new RegExp(subj + ' selected'));
    await M.ACTIONS.sfdaily();
    assert.ok(L.subjFocus, subj + ' ' + SF.ui.err);
    const ids = new Set();
    for (let i = 0; i < 5; i++) {
      const q = L.subjFocus.cur;
      ids.add(q.bid);
      assert.equal(q.diff, 'hard');
      answer(env);
      assert.equal(L.subjFocus.streak, i + 1);
      await M.ACTIONS.sfnext();
    }
    assert.equal(ids.size, 5);
    assert.equal(L.dailyFocus.passed, true);
    assert.match(SF.cardHTML(), /See flawless result/);
    M.ACTIONS.sfend();
    assert.match(SF.cardHTML(), /FLAWLESS/);
    M.today = () => '2026-12-24';
    assert.doesNotMatch(SF.cardHTML(), /FLAWLESS|Flawless today/);
    assert.equal(L.sched.focus['2026-12-23'], 'physics');
  }
});
test('daily practice reads chapter sources, prioritises matching concepts and resets on help, skip and miss', async () => {
  const ch = 'c-mole-concept';
  const env = challengeEnv('Chemistry', {
    lectures: [{ ch, details: 'hydrate analysis sulfate', files: ['scan'] }],
    modules: [{ ch, kind: 'DPP', files: ['dpp'] }, { ch, kind: 'Module', text: 'hydrate aliquot' },
      { ch: 'c-atomic-structure', text: 'other chapter' }]
  });
  const { M, L, SF } = env;
  M.notesFile = { get: async id => id === 'dpp' ? { parts: [{ text: 'BaSO4 sulfate hydrate analysis' }] } : null };
  await M.ACTIONS.sfdaily();
  const sf = L.subjFocus;
  assert.match(sf.cur.t, /CuSO/);
  assert.match(SF.cardHTML(), /1 note · 1 DPP · 1 module source · 5 hard questions · 1 file unreadable/);
  answer(env);
  await M.ACTIONS.sfnext();
  M.ACTIONS.sfiroha();
  answer(env);
  assert.equal(sf.streak, 0);
  await M.ACTIONS.sfnext();
  answer(env);
  await M.ACTIONS.sfnext();
  await M.ACTIONS.sfskip();
  assert.equal(sf.streak, 0);
  answer(env, '999');
  M.ACTIONS.sfselfok();
  assert.equal(sf.streak, 0);
  assert.match(SF.cardHTML(), /Retry this concept/);
  await M.ACTIONS.sftwin();
  assert.equal(sf.cur.diff, 'hard');
  assert.equal(sf.cur.checked, false);
  M.ACTIONS.sfend();
  assert.match(SF.cardHTML(), /INCOMPLETE/);
});
test('Iroha selects real bank IDs from chapter matches without receiving raw notes', async () => {
  const { M, L, win, SF } = challengeEnv('Physics');
  L.lectures[0].details = 'private-only-name braking pursuit limit';
  let prompt;
  win.__kgAsk = async (who, msg) => { prompt = msg; return { reply: '[4,2,0,1,3]' }; };
  await M.ACTIONS.sfdaily();
  assert.match(prompt, /braking/);
  assert.doesNotMatch(prompt, /private-only-name/);
  assert.equal(L.subjFocus.cur.bid, L.subjFocus.sources.priority[0]);
  assert.match(SF.cardHTML(), /Iroha’s picks/);
});
test('the live Mastery Exam picker ranks synthesis first without changing the 4/3/3 split or phase gate', async () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const start = html.indexOf('  M.bankPick = async');
  const code = html.slice(start, html.indexOf('  const qbad', start));
  const { bank, win } = challengeEnv('Maths');
  const ch = bank[0].ch;
  const ordinary = Array.from({ length: 18 }, (_, i) => ({
    ch, id: 'q-' + i, lv: 1, allenPhase: 2, type: ['multi', 'mcq', 'num'][i % 3]
  }));
  const ctx = {
    KgChallenge: win.KgChallenge, M: {}, L: { seenQ: {}, badBank: {} },
    banks: { Maths: ordinary.concat(bank, [{ ...bank[0], id: 'wrong-phase', allenPhase: 1 }]) },
    chap: () => ({ subj: 'Maths' }), loadBank: async () => {}, toQ: x => x, save() {}, today: () => '2026-12-23'
  };
  vm.runInNewContext(code, ctx);
  const picked = await ctx.M.bankPick([ch], 10, { hard: true, mixed: true, phase: 2, jee: true });
  assert.deepEqual(['mcq','multi','num'].map(t => picked.filter(b => b.type === t).length), [4,3,3]);
  assert.equal(picked.filter(b => b.src === 'challenge').length, 5);
  assert.ok(picked.every(b => b.allenPhase === 2));
});
test('a thin bank cannot pass by cycling duplicates or lowering difficulty', async () => {
  const { M, L, bank, SF } = challengeEnv('Maths');
  bank[1].t = bank[0].t;
  await M.ACTIONS.sfdaily();
  assert.match(SF.ui.err, /Only 4 distinct/);
  assert.ok(!L.subjFocus);
});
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
  assert.deepEqual(Array.from(SF.coveredChapters('Maths')), ['m-basic-mathematics']);
  assert.deepEqual(Array.from(SF.coveredChapters('Physics')), ['p-kinematics-1d']);
  assert.deepEqual(Array.from(SF.coveredChapters('Chemistry')), ['c-mole-concept']);
});

test('MT Extra vector-arrow cleaner renders CSS .kg-vec/.kg-hat (zero Windows tofu boxes), repairs algebraic squares & split exponentials, and filters unrecoverable vector soup', async () => {
  const vecQ4 = {
    id: 'al-p-vec-4',
    ch: 'p-vectors',
    t: 'Two vectors a\nr\nand b\nr\nadd to give a resultant c ab =+\nr rr . In which of these cases angle between a\nr\nand b\nr\nis maximum: (a, b, c represent the magnitudes of respective vectors)',
    type: 'mcq',
    opts: ['c = a + b', 'c2 = a2 + b2', 'c = a – b', 'can not be determined'],
    a: 2,
    ex: 'O-1',
    lv: 0
  };
  const unrecoverableVec = {
    id: 'al-p-vec-bad',
    ch: 'p-vectors',
    t: 'If A B C D 0 +=+ -\nr r r r then find the resultant angle.',
    type: 'mcq',
    opts: ['0°', '60°', '90°', '180°'],
    a: 0,
    ex: 'O-1',
    lv: 0
  };
  const { SF, M } = loadEnv({
    L: {
      lectures: [{ id: 'l1', ch: 'p-vectors', subj: 'Physics', topic: 'Vectors' }],
      subjFocus: {
        subj: 'Physics', chs: ['p-vectors'], state: 'open', answered: 3, right: 2, streak: 1, poolSize: 10,
        cur: Object.assign({ bid: 'al-p-vec-4', x: '', ok: null, checked: false }, vecQ4)
      }
    },
    banks: { Physics: [Object.assign({}, vecQ4), unrecoverableVec] }
  });

  const activeHtml = SF.cardHTML();
  assert.ok(activeHtml.includes('Two vectors <span class="kg-vec">a</span> and <span class="kg-vec">b</span> add to give a resultant <span class="kg-vec">c</span> = <span class="kg-vec">a</span> + <span class="kg-vec">b</span>.'));
  assert.ok(!activeHtml.includes('\u20d7') && !activeHtml.includes('\u0302'), 'zero combining-mark tofu glyphs in HTML');
  assert.ok(activeHtml.includes('c² = a² + b²'));
  assert.ok(!activeHtml.includes('r rr'));

  const loaded = await M.loadBank('Physics');
  assert.equal(loaded.some(q => q.id === 'al-p-vec-4'), true, 'repaired vector Q4 is kept');
  assert.equal(loaded.some(q => q.id === 'al-p-vec-bad'), false, 'unrecoverable vector soup is filtered out');
  assert.equal(loaded[0].opts[1], 'c² = a² + b²');

  assert.equal(SF.cleanMathText('Find 3i\nˆ\n+ 4j\nˆ\n+ 5k\nˆ\nand |a\nr|.'), 'Find 3î + 4ĵ + 5k̂ and |a\u20d7|.');
  assert.ok(SF.formatMathHTML(SF.cleanMathText('3i\nˆ\n+ 4j\nˆ\n+ 5k\nˆ')).includes('<span class="kg-hat">k</span>'));
  assert.ok(SF.cleanMathText('F(t) = F0\ne\n−bt in the x\ndirection').includes('e^(−bt)'));
  assert.equal(SF.cleanMathText('In H2O and CO2, O2 reacts with N2.'), 'In H2O and CO2, O2 reacts with N2.');
  assert.equal(SF.cleanMathText('If v1 = 10 and v2 = 20, find a1 and a2.'), 'If v1 = 10 and v2 = 20, find a1 and a2.');
  assert.equal(SF.hasGarbledMath('If a=+5 and b=-3, compute a+b.'), false);
  assert.equal(SF.hasGarbledMath('The resultant satisfies c ab =+ without arrows.'), true);
});

test('PDF question cropper merges kerned PDF glyphs, matches chapter aliases (Motion in a Straight Line -> Kinematics 1D), locates 1-col & 2-col bounding boxes, and never renders orphan Option (A)-(D) without a crop image', async () => {
  const aieeeCurves = {
    id: 'al-p-kin-aieee12',
    ch: 'p-kinematics-1d',
    t: 'A particle of mass m is at rest at the origin at time t = 0. It is subjected to a force F(t) = F0\ne\n−bt in the x\ndirection. Its speed v(t) is depicted by which of the following curves ? [AIEEE - 2012]',
    type: 'mcq',
    opts: ['F mb 0 v(t) t', 'F mb 0 v(t) t', 'F m 0b v(t) t', 'F m 0 b v(t) t'],
    a: 2,
    ex: 'JM',
    lv: 1
  };
  const vecQ4 = {
    id: 'al-p-vec-4',
    ch: 'p-vectors',
    t: 'Two vectors a and b add to give a resultant c = a + b. In which of these cases angle between a and b is maximum: (a, b, c represent magnitudes)',
    type: 'mcq',
    opts: ['c = a + b', 'c^2 = a^2 + b^2', 'c = a - b', 'can not be determined'],
    a: 2,
    ex: 'O-1',
    lv: 0
  };
  const diagCircle = {
    id: 'al-m-diag-1',
    ch: 'm-basic-mathematics',
    t: 'In the diagram,\nwe have BP = 8, AB = 10,\nA\nB\nP\nC\nD\nCD = 7 and ÐAPC = 60°.\nFind the area of the circle.',
    type: 'expr',
    aText: '100pi',
    ex: 'ILL',
    lv: 0
  };

  const { SF, M, L } = loadEnv({
    L: {
      lectures: [
        { id: 'l1', ch: 'p-vectors', subj: 'Physics', topic: 'Vectors' },
        { id: 'l2', ch: 'p-kinematics-1d', subj: 'Physics', topic: 'Motion in a Straight Line' }
      ]
    },
    banks: { Physics: [Object.assign({}, vecQ4), Object.assign({}, aieeeCurves)] }
  });

  // 1) Kerned CorelDRAW/PageMaker glyph merger reconstructs words split into 2-char items ("par" + "ti" + "cle" -> "particle")
  const kernedItems = [
    { str: '8. ', transform: [1, 0, 0, 10, 310, 770], width: 10, height: 10 },
    { str: 'A ', transform: [1, 0, 0, 10, 321, 770], width: 8, height: 10 },
    { str: 'par', transform: [1, 0, 0, 10, 330, 770], width: 13, height: 10 },
    { str: 'ti', transform: [1, 0, 0, 10, 343.2, 770], width: 6, height: 10 },
    { str: 'cle', transform: [1, 0, 0, 10, 349.3, 770], width: 12, height: 10 },
    { str: ' of ', transform: [1, 0, 0, 10, 362, 770], width: 12, height: 10 },
    { str: 'ma', transform: [1, 0, 0, 10, 375, 770], width: 11, height: 10 },
    { str: 'ss', transform: [1, 0, 0, 10, 386.1, 770], width: 9, height: 10 }
  ];
  const merged = SF.mergePdfItemsIntoWords(kernedItems, { height: 842 });
  const mergedText = merged.map(w => w.text).join(' ');
  assert.ok(mergedText.includes('particle') && mergedText.includes('mass'), `merged kerned glyphs into whole words: ${mergedText}`);

  // 2) Without chapter PDF: AIEEE curve-option question is filtered from loadBank & filterPool
  const loaded = await M.loadBank('Physics');
  assert.equal(loaded.some(q => q.id === 'al-p-kin-aieee12'), false, 'curve-option dump excluded from text-only bank');
  assert.equal(SF.filterPool(loaded, ['p-vectors', 'p-kinematics-1d'], 'allen', 'all', 'all').some(q => q.id === 'al-p-kin-aieee12'), false);

  // 3) Alias matching: uploading "ALLEN Motion in a Straight Line.pdf" (without explicit ch='p-kinematics-1d') still matches p-kinematics-1d!
  L.modules.push({ id: 'mod-misl', subj: 'Physics', kind: 'Module', ch: '', title: 'ALLEN Motion in a Straight Line Module', files: ['f-kin-1'] });
  assert.equal(SF.chapterHasPdf('p-kinematics-1d', 'Physics'), true, 'Motion in a Straight Line alias matches p-kinematics-1d');
  const unlockedPool = SF.filterPool(loaded, ['p-vectors', 'p-kinematics-1d'], 'allen', 'all', 'all');
  assert.equal(unlockedPool.some(q => q.id === 'al-p-kin-aieee12'), true, 'curve question unlocked when chapter PDF is attached');

  // 4) Zero orphan Option (A)-(D) rule: when no DOM/crop image is ready, cardHTML NEVER shows "Option (A)" without an image, and auto-skips to solvable Q!
  L.subjFocus = {
    subj: 'Physics', chs: ['p-vectors', 'p-kinematics-1d'], bankMode: 'allen', diff: 'all', exFilter: 'all',
    state: 'open', answered: 0, right: 0, streak: 0, poolSize: 2, usedIds: ['al-p-kin-aieee12'],
    cur: Object.assign({ bid: 'al-p-kin-aieee12', x: '', ok: null, checked: false }, aieeeCurves)
  };
  const cardNoCrop = SF.cardHTML();
  assert.ok(!cardNoCrop.includes('Option (A)'), 'never renders orphan Option (A)-(D) buttons when crop image is not rendered');
  await new Promise(r => setTimeout(r, 15));
  assert.equal(L.subjFocus.cur.bid, 'al-p-vec-4', 'auto-skips un-cropped curve-option question to solvable vector question');

  // 5) Verify 1-column & 2-column ALLEN PDF page locator + crop bounding boxes (including joinedAlpha resilience)
  const pagesMeta = SAMPLE_PDF_PAGES.map(p => {
    const full = p.words.map(w => w.text).join(' ');
    return {
      w: p.w, h: p.h, words: p.words, isAnswerKey: false,
      joinedAlpha: full.toLowerCase().replace(/[^a-z0-9]+/g, ''),
      tokSet: new Set(SF.tokenizeCropStem(full))
    };
  });

  assert.equal(SF.findBestPageForQuestion(pagesMeta, vecQ4.t, null, 'O-1'), 1);
  const boxVec = SF.computeQuestionCropBox(pagesMeta[0].words, pagesMeta[0].w, pagesMeta[0].h, vecQ4.t, 0);
  assert.equal(boxVec.twoCol, true);
  assert.equal(boxVec.col, 'L');
  assert.equal(boxVec.qnum, 4);
  assert.ok(boxVec.box[1] >= 95 && boxVec.box[1] <= 118 && boxVec.box[3] >= 195 && boxVec.box[3] <= 218);

  assert.equal(SF.findBestPageForQuestion(pagesMeta, aieeeCurves.t, null, 'JM'), 1);
  const boxCurve = SF.computeQuestionCropBox(pagesMeta[0].words, pagesMeta[0].w, pagesMeta[0].h, aieeeCurves.t, 0);
  assert.equal(boxCurve.twoCol, true);
  assert.equal(boxCurve.col, 'R');
  assert.equal(boxCurve.qnum, 8);
  assert.ok(boxCurve.box[3] >= 265 && boxCurve.box[3] <= 286, 'crop extends down across all 4 plotted curves above Q9');

  assert.equal(SF.findBestPageForQuestion(pagesMeta, diagCircle.t, null, 'ILL'), 2);
  const boxDiag = SF.computeQuestionCropBox(pagesMeta[1].words, pagesMeta[1].w, pagesMeta[1].h, diagCircle.t, 0);
  assert.equal(boxDiag.twoCol, false, '1-column layout keeps full width for right-side circle diagram');
  assert.ok(boxDiag.box[0] <= 20 && boxDiag.box[2] >= 570 && boxDiag.box[3] >= 185 && boxDiag.box[3] <= 208);
});

test('render stability guard skips no-op Practice redraws, updates Subject Focus in place, preserves scroll & #kt-bench, and defers hidden HabitDesk refreshes', () => {
  const listeners = {};
  const bodyClasses = new Set(['kg-sec-study']);
  let sfNode = { replacedWith: null, replaceWith(next) { this.replacedWith = next; sfNode = next; } };
  let benchMounted = true;
  let benchReattached = 0;
  const benchEl = { id: 'kt-bench' };
  const tabsEl = { after(el) { if (el === benchEl) { benchMounted = true; benchReattached++; } } };
  const de = { scrollTop: 320, scrollHeight: 1600, clientHeight: 800 };
  const labEl = {
    offsetHeight: 1200,
    style: { minHeight: '' },
    contains: el => el === benchEl,
    querySelector: sel => {
      if (sel === '[data-kg="subject-focus"]') return sfNode;
      if (sel === ':scope > .kl-tabs') return tabsEl;
      return null;
    }
  };
  const habitEl = { isConnected: true, offsetHeight: 400, getClientRects: () => [{ width: 400 }] };
  const appendedStyles = [];
  let baseVersion = 'V1';

  const doc = {
    body: { classList: { contains: c => bodyClasses.has(c) } },
    head: { appendChild: el => appendedStyles.push(el) },
    scrollingElement: de,
    documentElement: de,
    createElement: tag => {
      const el = { tagName: tag.toUpperCase(), id: '', textContent: '', firstElementChild: null };
      Object.defineProperty(el, 'innerHTML', {
        set(v) { el._html = v; el.firstElementChild = { html: v, replaceWith(n) { sfNode = n; } }; },
        get() { return el._html || ''; }
      });
      return el;
    },
    getElementById: id => {
      if (id === 'moon-lab') return labEl;
      if (id === 'kt-bench') return benchMounted ? benchEl : null;
      if (id === 'habit-desk') return habitEl;
      if (id === 'kg-sf-stable-css') return appendedStyles.find(s => s.id === id) || null;
      return null;
    },
    querySelector: sel => {
      if (sel === '#moon-lab [data-kg="subject-focus"]') return sfNode;
      return null;
    }
  };

  const { M, win, counts } = loadEnv({
    document: doc,
    addEventListener: (k, fn) => { (listeners[k] = listeners[k] || []).push(fn); },
    basePractice: () => `<section class="kl-card">BASE ${baseVersion}</section>`,
    onRender: () => {
      M.PANELS.practice();
      benchMounted = false;
      de.scrollTop = 460;
    }
  });

  assert.ok(appendedStyles.some(s => s.id === 'kg-sf-stable-css' && s.textContent.includes('overflow-anchor:none') && s.textContent.includes('.kg-vec')));

  M.render();
  assert.equal(counts().renderCount, 1);
  assert.equal(benchReattached, 1, '#kt-bench re-attached synchronously before paint');
  assert.equal(de.scrollTop, 320, 'scrollTop restored synchronously on same-tab redraw');

  M.softRender();
  M.render();
  assert.equal(counts().softRenderCount, 0, 'no-op softRender skipped');
  assert.equal(counts().renderCount, 1, 'no-op render skipped');

  M.ACTIONS.sfsubj({ dataset: { v: 'Physics' } });
  assert.equal(counts().renderCount, 1, 'sfsubj updated in place without full M.render()');
  assert.ok(sfNode.html && sfNode.html.includes('Physics Focus'));

  M.softRender();
  assert.equal(counts().softRenderCount, 0, 'background softRender skips after in-place SF update');

  baseVersion = 'V2';
  de.scrollTop = 350;
  M.softRender();
  assert.equal(counts().softRenderCount, 1, 'real Practice change triggers redraw');
  assert.equal(de.scrollTop, 350, 'scrollTop preserved across real redraw');

  win.HabitDesk.refresh();
  assert.equal(counts().habitRefreshCount, 0, 'hidden HabitDesk.refresh deferred on Study > Practice');
  bodyClasses.delete('kg-sec-study');
  bodyClasses.add('kg-sec-today');
  M.section = 'today';
  win.HabitDesk.refresh();
  assert.equal(counts().habitRefreshCount, 1, 'HabitDesk.refresh runs once back on Today');
});

test('wrong answer triggers adaptive harder same-trap twin (Iroha custom twin + local bank fallback) and clears trap when solved', async () => {
  const bank = [
    {
      id: 'p-turn-easy',
      ch: 'p-kinematics-1d',
      t: 'A particle has an initial velocity of 9 m/s due east and a constant acceleration of 2 m/s\n2\ndue west. The distance covered by the particle in the fifth second of its motion is:',
      type: 'mcq',
      opts: ['0', '0.5 m', '2 m', 'none of these'],
      a: 1,
      ex: 'O-1',
      lv: 0,
      topic: 'ALLEN O-1'
    },
    {
      id: 'p-turn-med',
      ch: 'p-kinematics-1d',
      t: 'A particle moves due east with initial velocity 15 m/s and constant retardation 4 m/s². Find the distance covered by the particle in the fourth second of its motion.',
      type: 'mcq',
      opts: ['1 m', '1.25 m', '2 m', '0.5 m'],
      a: 1,
      ex: 'JM',
      lv: 1,
      topic: 'Turnaround motion'
    },
    {
      id: 'p-unrelated-med',
      ch: 'p-kinematics-1d',
      t: 'A stone is dropped from the top of a tower of height 80 m. Find the time taken to reach the ground (g = 10 m/s²).',
      type: 'num',
      a: 4,
      ex: 'JM',
      lv: 1,
      topic: 'Free fall'
    }
  ];

  const env1 = loadEnv({
    L: { lectures: [{ id: 'l1', ch: 'p-kinematics-1d', subj: 'Physics', topic: 'Motion in a Straight Line' }] },
    banks: { Physics: bank.map(x => Object.assign({}, x)) }
  });
  await env1.SF.startSession('Physics');
  assert.equal(env1.L.subjFocus.cur.bid, 'p-turn-easy');
  assert.ok(env1.L.subjFocus.cur.t.includes('2 m/s² due west'), 'rejoins split unit exponent m/s\\n2 -> m/s²');

  env1.M.ACTIONS.sfopt({ dataset: { v: '0' } });
  env1.M.ACTIONS.sfcheck();
  assert.equal(env1.L.subjFocus.cur.ok, false);
  assert.ok(env1.L.subjFocus.remediate, 'creates remediation target on miss');
  assert.equal(env1.L.subjFocus.remediate.targetDiff, 'medium', 'steps up Easy -> Medium');
  assert.ok(env1.L.subjFocus.remediate.trapKeys.includes('kin-turnaround'), 'detects turnaround trap');

  const wrongHtml = env1.SF.cardHTML();
  assert.ok(wrongHtml.includes('Practice harder twin (Medium)'), 'offers harder twin as primary button');
  assert.ok(wrongHtml.includes('Skip twin'), 'allows skipping twin back to normal flow');

  await env1.M.ACTIONS.sftwin();
  assert.equal(env1.L.subjFocus.cur.bid, 'p-turn-med', 'local fallback picks the Medium turnaround twin over unrelated free-fall');
  assert.equal(env1.L.subjFocus.cur.remediateTwin, true);
  assert.equal(env1.L.subjFocus.cur.remediateSource, 'bank');

  env1.M.ACTIONS.sfopt({ dataset: { v: '1' } });
  env1.M.ACTIONS.sfcheck();
  assert.equal(env1.L.subjFocus.cur.ok, true);
  assert.equal(env1.L.subjFocus.twinsCleared, 1);
  assert.equal(env1.L.subjFocus.remediate, null);
  assert.ok(env1.SF.cardHTML().includes('Trap cleared!'));

  const aiTwinJson = JSON.stringify({
    trap: 'Turnaround point inside a 2-second window',
    t: 'A particle starts with 14 m/s due east under a constant acceleration of 4 m/s² due west. Find the total distance covered between t = 3 s and t = 5 s.',
    type: 'mcq',
    opts: ['4 m', '5 m', '8 m', '2 m'],
    a: 1,
    u: 'm',
    sol: 'v = 0 at t = 14/4 = 3.5 s. From t = 3 to 3.5 s, v = 2 m/s to 0, d1 = 0.5 m. From t = 3.5 to 5 s (1.5 s), d2 = 0.5 × 4 × 1.5² = 4.5 m. Total distance = 0.5 + 4.5 = 5 m.'
  });
  const env2 = loadEnv({
    L: { lectures: [{ id: 'l1', ch: 'p-kinematics-1d', subj: 'Physics', topic: 'Motion in a Straight Line' }] },
    banks: { Physics: [Object.assign({}, bank[0])] },
    kgAsk: async () => ({ reply: '```json\n' + aiTwinJson + '\n```' })
  });
  await env2.SF.startSession('Physics');
  env2.M.ACTIONS.sfopt({ dataset: { v: '0' } });
  env2.M.ACTIONS.sfcheck();
  assert.equal(env2.bareAsks.length, 1, 'prefetches Iroha twin immediately on wrong answer');
  assert.ok(env2.bareAsks[0].text.startsWith('[exam twin'), 'uses non-classroom [exam twin] prefix');

  await env2.M.ACTIONS.sftwin();
  assert.equal(env2.L.subjFocus.cur.remediateTwin, true);
  assert.equal(env2.L.subjFocus.cur.remediateSource, 'iroha');
  assert.equal(env2.L.subjFocus.cur.diff, 'medium');
  assert.equal(env2.L.subjFocus.cur.a, 1);
  assert.ok(env2.L.subjFocus.cur.t.includes('14 m/s due east'));
});

test('bank sanitizer strips missing-diagram, garbled PDF math/fraction dumps & label dumps, cleans mojibake, prefers auto-gradable items, and supports Bad Q hiding', async () => {
  const brokenDiagram = {
    id: 'al-bad-diag',
    ch: 'm-basic-mathematics',
    t: 'In the diagram,\nwe have BP = 8, AB = 10,\nA\nB\nP\nC\nD\nCD = 7 and ÐAPC = 60°.\nFind the area of the circle.',
    type: 'expr',
    aText: '100pi',
    ex: 'ILL',
    topic: 'ALLEN ILL',
    lv: 0
  };
  const brokenFractionDump = {
    id: 'al-bad-frac',
    ch: 'm-basic-mathematics',
    t: '()()() ()\n()\n- -- - ≤\n+\n2 32 x2 1xx3 x4 0\nx1\n7.\n++\n<\n--\n2\n2\nx 4x 4 0\n2x x 1\n8.\n()()\n()()\n--\n>\n-+',
    type: 'expr',
    aText: '(-1, 4)',
    ex: 'S-1',
    lv: 1
  };
  const brokenSingleLineSoup = {
    id: 'al-bad-soup',
    ch: 'm-basic-mathematics',
    t: 'If 11 11 pqqr -=-, then log(p r) equals',
    type: 'mcq',
    opts: ['1', '1/2', '1/4', '4'],
    a: 1,
    ex: 'RACE',
    lv: 0
  };
  const validIll = {
    id: 'al-ok-ill',
    ch: 'm-basic-mathematics',
    t: 'In DABC, ÐABC = 60° and x ³ 0, x Î R.',
    type: 'expr',
    aText: 'x >= 0',
    ex: 'ILL',
    topic: 'ALLEN ILL',
    lv: 0
  };
  const validDy = {
    id: 'al-ok-dy',
    ch: 'm-basic-mathematics',
    t: 'Solve |x - 2| = 5 and find the sum of roots.',
    type: 'num',
    a: 4,
    ex: 'DY',
    lv: 0
  };
  const { SF, M, L } = loadEnv({
    L: { lectures: [{ id: 'l1', ch: 'm-basic-mathematics', subj: 'Maths', topic: 'Basic Mathematics' }] },
    banks: { Maths: [brokenDiagram, brokenFractionDump, brokenSingleLineSoup, validIll, validDy] }
  });

  assert.equal(SF.isBrokenQuestion(brokenDiagram), true, 'detects missing-diagram + vertical label dump');
  assert.equal(SF.isBrokenQuestion(brokenFractionDump), true, 'detects vertical empty-paren/operator-only fraction dump');
  assert.equal(SF.isBrokenQuestion(brokenSingleLineSoup), true, 'detects single-line PDF operator soup');
  assert.equal(SF.isBrokenQuestion({ id: 'sig', ch: 'p-units-dimensions', t: 'Find the number of significant figures in 0.00450.', type: 'num', a: 3 }), false);
  assert.equal(SF.isBrokenQuestion({ id: 'calc', ch: 'm-area-under-curves', t: 'Find the area bounded by the curves y = x² and y = x.', type: 'num', a: 0.167 }), false, 'keeps calculus curve questions');
  assert.equal(SF.isBrokenQuestion({ id: 'ion', ch: 'c-atomic-structure', t: 'Which of the following ions (Ca++, Mg++, Fe+++, Na+) has the smallest ionic radius?', type: 'mcq', opts: ['Ca++', 'Mg++', 'Fe+++', 'Na+'], a: 2 }), false, 'keeps Chemistry ion notation intact');
  assert.equal(SF.cleanMathText('ÐAPC = 60° and x ³ 0, x³ = 8, DABC'), '∠APC = 60° and x ≥ 0, x³ = 8, △ABC');

  const loaded = await M.loadBank('Maths');
  assert.equal(loaded.some(q => q.id === 'al-bad-diag'), false, 'broken diagram item removed in-place on loadBank');
  assert.equal(loaded.some(q => q.id === 'al-bad-frac'), false, 'garbled fraction dump removed in-place on loadBank');
  assert.equal(loaded.some(q => q.id === 'al-bad-soup'), false, 'single-line operator soup removed in-place on loadBank');
  const cleanedIll = loaded.find(q => q.id === 'al-ok-ill');
  assert.equal(cleanedIll.t, 'In △ABC, ∠ABC = 60° and x ≥ 0, x ∈ R.');

  await SF.startSession('Maths');
  assert.equal(L.subjFocus.cur.bid, 'al-ok-dy', 'prefers auto-gradable DY over subjective ILL');

  await M.ACTIONS.sfbad();
  assert.equal(L.badBank['al-ok-dy'], '2026-12-23');
  assert.equal(L.subjFocus.cur.bid, 'al-ok-ill');

  const html = SF.cardHTML();
  assert.ok(html.includes('ALLEN Illustration'));
  assert.ok(!html.includes('ALLEN ILL · ALLEN ILL'));
});

test('Subject Focus defaults to Easy -> Hard ramp and supports explicit Easy / Medium / Hard difficulty controls', async () => {
  const bank = [
    { id: 'al-dy-1', ch: 'm-basic-mathematics', t: 'Easy DY Q with enough text', type: 'num', a: 1, ex: 'DY', allenPhase: 1, lv: 0, src: 'allen-dy' },
    { id: 'al-jm-1', ch: 'm-basic-mathematics', t: 'Medium JM Q with enough text', type: 'num', a: 2, ex: 'JM', allenPhase: 1, lv: 1 },
    { id: 'al-tst-1', ch: 'm-basic-mathematics', t: 'Hard Test Q with enough text', type: 'num', a: 3, ex: 'JA-TEST', allenPhase: 2, lv: 1, src: 'allen-test' }
  ];
  const { SF, M, L } = loadEnv({
    L: { lectures: [{ id: 'l1', ch: 'm-basic-mathematics', subj: 'Maths', topic: 'Basic Mathematics' }] },
    banks: { Maths: bank }
  });

  assert.equal(SF.ui.diff, 'ramp', 'defaults to Easy -> Hard ramp');
  assert.equal(SF.questionDifficulty(bank[0]), 'easy');
  assert.equal(SF.questionDifficulty(bank[1]), 'medium');
  assert.equal(SF.questionDifficulty(bank[2]), 'hard');

  await SF.startSession('Maths');
  assert.equal(L.subjFocus.cur.bid, 'al-dy-1', 'Q1 in ramp mode picks Easy first');
  assert.equal(L.subjFocus.cur.diff, 'easy');

  L.subjFocus.right = 2; L.subjFocus.streak = 2;
  const qMed = SF.pickNextQuestion(L.subjFocus, bank);
  assert.equal(qMed.bid, 'al-jm-1', 'ramp picks Medium at right=2');

  L.subjFocus.right = 5; L.subjFocus.streak = 2;
  const qHard = SF.pickNextQuestion(L.subjFocus, bank);
  assert.equal(qHard.bid, 'al-tst-1', 'ramp picks Hard at right=5, streak=2');

  L.subjFocus.cur.checked = false;
  await M.ACTIONS.sflivediff({ dataset: { v: 'medium' } });
  assert.equal(L.subjFocus.diff, 'medium');
  assert.equal(L.subjFocus.cur.bid, 'al-jm-1');
  assert.equal(L.subjFocus.poolSize, 1);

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
      'allen_tests_maths.json': { v: 1, q: [{ id: 'al-tst-bm-1', ch: 'm-basic-mathematics', t: 'JEE Adv Test Question 1', type: 'multi', opts: ['A', 'B', 'C', 'D'], a: [0, 2], ex: 'JA-TEST', allenPhase: 2, lv: 1, src: 'allen-test' }] },
      'allen_tests_maths_2.json': { v: 1, q: [{ id: 'al-tst-bm-adv-01', ch: 'm-basic-mathematics', t: 'Hard Nested Mod Question', type: 'num', a: 64, ex: 'JA-TEST', allenPhase: 2, lv: 1, src: 'allen-test' }] },
      'allen_do_yourself_maths.json': { v: 1, q: [{ id: 'al-dy-bm-1', ch: 'm-basic-mathematics', t: 'Solve |x+3|=2(5-x)', type: 'num', a: 2.333333, ex: 'DY', allenPhase: 1, lv: 0, src: 'allen-dy' }] },
      'allen_do_yourself_maths_2.json': { v: 1, q: [{ id: 'al-dy-bm-2', ch: 'm-basic-mathematics', t: 'Solve |x-1|=4 for x', type: 'num', a: 5, ex: 'DY', allenPhase: 1, lv: 0, src: 'allen-dy' }] },
      'allen_races_maths_p1.json': { v: 1, q: [
        { id: 'ar-m-0001', ch: 'm-basic-mathematics', t: 'Race MCQ question stem', a: 1, o: ['1', '2', '3', '4'], tp: 'Maths Race 1' },
        { id: 'ar-m-0002', ch: 'm-basic-mathematics', t: 'Race Multi question stem', a: [0, 2], o: ['A', 'B', 'C', 'D'], y: 'multi', p: 2, lv: 1, tp: 'Maths Race 2' },
        { id: 'ar-m-0003', ch: 'm-basic-mathematics', t: 'Race Num question stem', a: 42, y: 'num', p: 2, lv: 1, tp: 'Maths Race 3' }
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
  assert.match(swSrc, /const CACHE = 'kaguya-desk-q\d+';/, 'sw.js cache version is set');
  assert.ok(swSrc.includes('allen_(?:(?:tests_|do_yourself_|races_)?(?:maths|physics|chemistry))(?:_p?\\d+)?\\.json'), 'sw.js includes all ALLEN part-file routes');
  for (const p of ['/allen_maths.json', ...bankFiles.map(f => '/' + f), ...raceFiles.map(f => '/' + f)]) {
    assert.ok(rx.test(p), `sw.js route matches ${p}`);
  }
});
