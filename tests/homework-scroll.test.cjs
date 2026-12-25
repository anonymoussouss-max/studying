// Dedicated Homeworks section in Lecture Scroll (universe/homework-scroll.js):
// Verifies auto-detection of Subject / Chapter / Lecture # / RACE & HCV tags from extracted homework PDF filenames,
// bulk multi-PDF upload with separate entries per PDF, complete isolation from L.lectures and L.modules / SRS,
// quick-open buttons on Study > Notes & Saved notes, and desk-chat.js auto-loader wiring.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'universe/homework-scroll.js'), 'utf8');
const dcSrc = fs.readFileSync(path.join(root, 'universe/desk-chat.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

function loadEnv(opts = {}) {
  const L = Object.assign({
    lectures: [],
    modules: [],
    homeworks: []
  }, opts.L || {});
  const storedFiles = new Map();
  let fileSeq = 0;
  const M = {
    L,
    today: () => '2026-12-25',
    save() {},
    render() {},
    notify() {},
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
      notes: () => '<button data-a="kglecscroll">📜 Find a lecture</button><button data-a="kgmodscroll">📘 Modules &amp; Races</button>',
      savednotes: () => '<button data-a="kglecscroll">📜 Lecture scroll</button>'
    },
    ACTIONS: {}
  };
  const win = {
    MoonLab: M,
    KgSubjectFocus: {
      CH_LIST: {
        Physics: [
          ['p-units-dimensions', 'Units & Dimensions'],
          ['p-kinematics-1d', 'Kinematics 1D'],
          ['p-laws-of-motion', 'Laws of Motion'],
          ['p-fluid-mechanics', 'Fluid Mechanics'],
          ['p-thermodynamics', 'Thermodynamics']
        ],
        Maths: [['m-basic-mathematics', 'Basic Mathematics']],
        Chemistry: [['c-mole-concept', 'Mole Concept']]
      }
    }
  };
  const ctx = { window: win, Date, Math, JSON, String, Number, Array, Set, Map, Object, RegExp, Promise, console };
  vm.runInNewContext(src, ctx);
  return { HS: win.KgHomeworkScroll, M, L, storedFiles };
}

test('guessHomeworkMeta detects Physics subject, chapter, lecture number, and RACE / HCV / Sheet tags from filenames', () => {
  const { HS } = loadEnv();
  const g1 = HS.guessHomeworkMeta('Physics_Kinematics_L11_RACE_16_HW.pdf', 'Physics');
  assert.equal(g1.subj, 'Physics');
  assert.equal(g1.ch, 'p-kinematics-1d');
  assert.equal(g1.lecNo, 'L11');
  assert.equal(g1.tag, 'RACE #16');

  const g2 = HS.guessHomeworkMeta('Physics_Fluid_Mechanics_L05_HCV_S-1_HW.pdf', 'Physics');
  assert.equal(g2.subj, 'Physics');
  assert.equal(g2.ch, 'p-fluid-mechanics');
  assert.equal(g2.lecNo, 'L5');
  assert.equal(g2.tag, 'HCV · S-1');

  const g3 = HS.guessHomeworkMeta('Physics_Thermodynamics_L06_RACE_76_HW.pdf', 'Physics');
  assert.equal(g3.ch, 'p-thermodynamics');
  assert.equal(g3.lecNo, 'L6');
  assert.equal(g3.tag, 'RACE #76');
});

test('bulk homework upload stores PDFs in L.homeworks isolated from L.lectures and L.modules, supports search/update/delete', async () => {
  const { HS, M, L, storedFiles } = loadEnv();
  const res = await HS.addHomeworksFromForm({
    subj: 'Physics',
    splitEach: true,
    files: [
      { name: 'Physics_Kinematics_L10_RACE_14_HW.pdf' },
      { name: 'Physics_Kinematics_L11_RACE_16_HW.pdf' },
      { name: 'Physics_Laws_of_Motion_L06_RACE_27_HW.pdf' }
    ]
  });
  assert.equal(res.created.length, 3);
  assert.equal(L.homeworks.length, 3);
  assert.equal(L.lectures.length, 0, 'never touches L.lectures / spaced repetition');
  assert.equal(L.modules.length, 0, 'stays separate from L.modules');
  assert.equal(storedFiles.size, 3, 'PDFs stored in IndexedDB notes store for Full Backup');

  const hits = HS.searchHomeworks(L.homeworks, 'RACE 16', 'Physics');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].lecNo, 'L11');

  HS.updateHomework(hits[0].id, { note: 'HW for Kinematics L10' });
  assert.equal(hits[0].note, 'HW for Kinematics L10');

  await HS.deleteHomework(hits[0].id);
  assert.equal(L.homeworks.length, 2);
  assert.equal(storedFiles.size, 2);

  assert.ok(M.PANELS.notes().includes('data-a="kghwscroll"'), 'Notes panel gets Homeworks quick button');
  assert.ok(M.PANELS.savednotes().includes('data-a="kghwscroll"'), 'Saved notes panel gets Homeworks quick button');
  assert.ok(dcSrc.includes("hs.src = 'universe/homework-scroll.js'"), 'desk-chat.js auto-loads homework-scroll.js');
  assert.match(swSrc, /const CACHE = 'kaguya-desk-q\d+';/, 'sw.js cache version is set');
});
