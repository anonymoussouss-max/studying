// Modules & Races Lecture Scroll + Auto-Fetch Module HW (universe/module-scroll.js):
// Verifies HW slide parsing (ALLEN Races/O-1/S-1/DY + PW Prarambh/Prabal/Parikshit),
// module PDF page/section/question indexing, HW-to-module matching & exact page resolution,
// repo JSON bank fallback, bulk multi-PDF module upload, isolation from L.lectures / SRS,
// Today's HW integration, and script loader wiring.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'universe/module-scroll.js'), 'utf8');
const sfSrc = fs.readFileSync(path.join(root, 'universe/subject-focus.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

function loadEnv(opts = {}) {
  const L = Object.assign({
    lectures: [],
    modules: [],
    moduleHw: [],
    lecSource: 'ALLEN',
    syl: { hw: [] },
    allen: { hw: [] }
  }, opts.L || {});
  const storedFiles = new Map();
  let fileSeq = 0;
  const banks = Object.assign({}, opts.banks || {});
  const M = {
    L,
    today: () => '2026-12-24',
    save() {},
    render() {},
    notify() {},
    loadBank: async subj => banks[subj] || [],
    saveNotesFiles: async (entry, picked) => {
      let saved = 0;
      for (const f of picked) {
        const id = entry.id + '-f' + (++fileSeq);
        storedFiles.set(id, { kind: 'pdf', name: f.name, blob: f });
        (entry.files = entry.files || []).push(id);
        saved++;
      }
      return { saved, errors: [] };
    },
    notesFile: {
      get: async id => storedFiles.get(id) || null,
      del: async id => { storedFiles.delete(id); }
    },
    PANELS: {
      notes: () => '<button data-a="kglecscroll">📜 Find a lecture</button>',
      savednotes: () => '<button data-a="kglecscroll">📜 Lecture scroll</button>'
    },
    ACTIONS: {}
  };
  const win = {
    MoonLab: M,
    KgSubjectFocus: {
      CH_LIST: {
        Maths: [
          ['m-basic-mathematics', 'Basic Mathematics'],
          ['m-sets-relations-functions', 'Sets, Relations & Functions'],
          ['m-quadratic-equations', 'Quadratic Equations']
        ],
        Physics: [['p-kinematics-1d', 'Kinematics 1D']],
        Chemistry: [['c-mole-concept', 'Mole Concept']]
      }
    },
    StudyPlan: { HWMIN: { maths: 60, physics: 45, chem: 40 } }
  };
  const ctx = { window: win, Date, Math, JSON, String, Number, Array, Set, Map, Object, RegExp, Promise, console };
  vm.runInNewContext(src, ctx);
  return { MS: win.KgModuleScroll, M, L, storedFiles };
}

test('parseHomeworkText extracts PW & ALLEN module/race homework slides accurately', () => {
  const { MS } = loadEnv();

  // Exact slide from Basic Mathematics Lecture 20 Class Notes
  const pwSlide = `Homework From Module
Prarambh : Q26 to Q28,Q34 to Q40
Prabal: COMPLETE
Parikshit : Q1,Q2,Q4,Q6,Q7,Q8,Q9,Q10,Q11,Q12,Q13`;
  const pwItems = MS.parseHomeworkText(pwSlide, { subj: 'Maths', ch: 'm-basic-mathematics' });
  assert.equal(pwItems.length, 3);
  assert.equal(pwItems[0].sectionKey, 'prarambh');
  assert.deepEqual(Array.from(pwItems[0].qs), [26, 27, 28, 34, 35, 36, 37, 38, 39, 40]);
  assert.equal(pwItems[1].sectionKey, 'prabal');
  assert.equal(pwItems[1].complete, true);
  assert.equal(pwItems[2].sectionKey, 'parikshit');
  assert.deepEqual(Array.from(pwItems[2].qs), [1, 2, 4, 6, 7, 8, 9, 10, 11, 12, 13]);

  // ALLEN Sets & Relations Races + Exercises
  const allenSlide = `HOMEWORK (Sets & Relations)
Race #1: Q1 to Q5, Q7
Exercise O-1: Q1 - Q6, 10
Do Yourself 1, 2, 3
Races 2, 3`;
  const alItems = MS.parseHomeworkText(allenSlide, { subj: 'Maths' });
  assert.equal(alItems.length, 5);
  assert.equal(alItems[0].sectionKey, 'race-1');
  assert.deepEqual(Array.from(alItems[0].qs), [1, 2, 3, 4, 5, 7]);
  assert.equal(alItems[0].ch, 'm-sets-relations-functions');
  assert.equal(alItems[1].sectionKey, 'o-1');
  assert.deepEqual(Array.from(alItems[1].qs), [1, 2, 3, 4, 5, 6, 10]);
  assert.equal(alItems[2].sectionKey, 'dy');
  assert.deepEqual(Array.from(alItems[2].qs), [1, 2, 3]);
  assert.equal(alItems[3].sectionKey, 'race-2');
  assert.equal(alItems[3].complete, true);
  assert.equal(alItems[4].sectionKey, 'race-3');
  assert.equal(alItems[4].complete, true);
});

test('indexModulePages maps sections, question page numbers, and answer key page, and matchHomeworkToModules resolves exact pages', () => {
  const { MS } = loadEnv();
  const racePages = [
    'RACE # 01\nSets & Relations\nQ.1 If A = {1, 2}...\nQ.2 Let B = ...\nQ.3 Find n(A)...',
    'Q.4 Which of the following...\nQ.5 If A subset B...\nQ.6 Let U be...',
    'RACE # 02\nQ.1 Venn diagram problem...',
    'ANSWER KEY\nRACE # 01: 1. A 2. B'
  ];
  const idx = MS.indexModulePages(racePages);
  assert.equal(idx.pages, 4);
  assert.equal(idx.answerKeyPage, 4);
  assert.equal(idx.sections['race-1'].start, 1);
  assert.equal(idx.sections['race-1'].qs[1], 1);
  assert.equal(idx.sections['race-1'].qs[5], 2);
  assert.equal(idx.sections['race-2'].start, 3);

  const modPages = [
    'EXERCISE (O-1)\n1. Single choice problem...\n2. Another problem...',
    '10. Tenth problem in O-1...',
    'ANSWER KEY\n1. A'
  ];
  const modIdx = MS.indexModulePages(modPages);

  const modules = [
    { id: 'm1', subj: 'Maths', kind: 'Race', ch: 'm-sets-relations-functions', title: 'Maths Sets Races', files: ['f1'], index: idx },
    { id: 'm2', subj: 'Maths', kind: 'Module', ch: 'm-sets-relations-functions', title: 'Maths Sets Module', files: ['f2'], index: modIdx }
  ];

  const hw = MS.parseHomeworkText('Race #1: Q1, Q5\nEx O-1: Q10', { subj: 'Maths', ch: 'm-sets-relations-functions' });
  const matched = MS.matchHomeworkToModules(hw, modules, { subj: 'Maths', ch: 'm-sets-relations-functions' });

  assert.equal(matched[0].modId, 'm1', 'Race #1 matches the Sets Race PDF');
  assert.deepEqual(Array.from(matched[0].pages), [1, 2], 'Q1 on p.1 and Q5 on p.2');
  assert.equal(matched[0].answerKeyPage, 4, 'resolves Answer Key page');

  assert.equal(matched[1].modId, 'm2', 'Ex O-1 matches the Sets Module PDF');
  assert.deepEqual(Array.from(matched[1].pages), [2], 'Q10 jumps straight to p.2');
  assert.equal(matched[1].answerKeyPage, 3);
});

test('modules stay isolated from L.lectures, support multi-PDF bulk upload, push to Today HW, and fall back to repo banks', async () => {
  const { MS, M, L, storedFiles } = loadEnv({
    banks: {
      Maths: [
        { id: 'q1', ch: 'm-sets-relations-functions', ex: 'RACE', t: 'Sets Race Q1' },
        { id: 'q2', ch: 'm-sets-relations-functions', ex: 'O-1', t: 'Sets O-1 Q1' }
      ]
    }
  });

  const res = await MS.addModulesFromForm({
    subj: 'Maths',
    kind: 'Module',
    splitEach: true,
    skipIndex: true,
    files: [
      { name: 'ALLEN_Maths_Sets_Race_1.pdf' },
      { name: 'ALLEN_Maths_Basic_Mathematics_Module.pdf' }
    ]
  });
  assert.equal(res.created.length, 2, 'bulk upload creates one entry per PDF');
  assert.equal(L.modules.length, 2);
  assert.equal(L.lectures.length, 0, 'uploading modules never touches L.lectures / spaced repetition');
  assert.equal(storedFiles.size, 2, 'PDFs are stored in IndexedDB notes store for Full Backup');
  assert.equal(res.created[0].kind, 'Race', 'auto-detects Race from filename');
  assert.equal(res.created[0].ch, 'm-sets-relations-functions', 'auto-detects Sets chapter');
  assert.equal(res.created[1].ch, 'm-basic-mathematics', 'auto-detects Basic Mathematics chapter');

  const pushed = MS.pushHomeworkToDesk(res.created[0], 'Sets Race #1: Q1–Q5');
  assert.equal(pushed.ok, true);
  assert.equal(L.allen.hw.length, 1, 'pushes HW to active ALLEN syllabus homework list');

  const fallback = await MS.fallbackBankQuestions({ subj: 'Maths', ch: 'm-sets-relations-functions', exHint: 'RACE' }, 5);
  assert.equal(fallback.length, 1);
  assert.equal(fallback[0].id, 'q1');

  assert.ok(M.PANELS.notes().includes('data-a="kgmodscroll"'), 'Notes panel gets Modules & Races quick button');
  assert.ok(M.PANELS.savednotes().includes('data-a="kgmodscroll"'), 'Saved notes panel gets Modules & Races quick button');
  assert.ok(sfSrc.includes("ms.src = 'universe/module-scroll.js'"), 'subject-focus.js auto-loads module-scroll.js');
  assert.match(swSrc, /const CACHE = 'kaguya-desk-q\d+';/, 'sw.js cache version is set');
});
