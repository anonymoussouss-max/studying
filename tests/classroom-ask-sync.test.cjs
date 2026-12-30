// Spaced Repetition Classroom sync, Gu evidence, skill-rotation, typed-answer & slim-context guard (universe/planner.js):
// Verifies skill-name resolution, Q1./Q2. capture, verbatim repair preservation, Gu evidence recording,
// objective rotation / premature-finish protection, accurate classroom counts, no-working/photo prompts,
// and slim /api/chat context framing that keeps recent turns & open questions intact for fallback models.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const plannerSrc = fs.readFileSync(path.join(root, 'universe/planner.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function loadPatchedEnv(opts = {}) {
  const start = html.indexOf('window.KgReviewCore = (() => {');
  const end = html.indexOf('})();', start) + 5;
  assert.ok(start > -1 && end > start, 'KgReviewCore found in index.html');
  const coreSrc = html.slice(start, end);
  const store = Object.assign({}, opts.store || {});
  const localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  const askCalls = [];
  const deskActionCalls = [];
  const fetchCalls = [];
  const win = {
    localStorage,
    fetch: async (url, init) => { fetchCalls.push({ url, init }); return { ok: true, json: async () => ({ reply: 'ok' }) }; },
    MoonLab: {
      L: { skills: opts.skills || [], ws: opts.ws || null },
      today: () => opts.today || '2026-12-23',
      PANELS: opts.panels || {}
    },
    KgDue: opts.kgDue || { guItems: () => [] },
    KgRevSync: opts.kgRevSync || null,
    __kgDueAll: opts.dueAll || null,
    __kgTutorNote: opts.tutorNote || (() => '[not typed by me: TUTOR MODE is on. 5) After a correct answer, say Correct and ask ONE short reasoning check, unless my working already explains it clearly: then say so and move on.]'),
    __kgRepairing: false,
    __kgAsk: async (who, text) => { askCalls.push({ who, text }); return { reply: 'NONE' }; },
    __kgDeskActions: async (who, reply, messages) => { deskActionCalls.push({ who, reply, messages }); return reply; }
  };
  const ctx = {
    window: win,
    localStorage,
    Date, AbortController, setTimeout, clearTimeout, JSON, Math, String, Array, Set, Object, RegExp, Number
  };
  vm.runInNewContext(coreSrc + '\n' + plannerSrc, ctx);
  return { C: win.KgReviewCore, win, askCalls, deskActionCalls, fetchCalls, store };
}

test('checkAsk resolves readable skill names and lecture titles instead of refusing with skill not in block', () => {
  const skills = [
    { id: 'sk-m13', name: 'Logarithmic equations and inequalities', pct: 20 },
    { id: 'sk-p06', name: 'Motion in a Straight Line Lec 6', pct: 78 }
  ];
  const { C } = loadPatchedEnv({ skills });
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

  const r2 = C.checkAsk(ws, { block: 'w1', skill: 'Unrelated Label', q: 'Solve for x: log2(x) + log2(x - 2) = 3.' }, 1);
  assert.equal(r2.err, undefined);
  assert.equal(r2.skill, 'sk-m13');
});

test('proseQuestion captures period-terminated Q1./Q2. math problems from chat replies', () => {
  const { C } = loadPatchedEnv();
  const reply = 'First one, straight in. Mind the domain before you do anything else.\n\nQ1. Solve for x: log₂(x) + log₂(x − 2) = 3.';
  const q = C.proseQuestion(reply);
  assert.match(q, /Solve for x: log₂\(x\) \+ log₂\(x − 2\) = 3\./);
});

test('hidden repair pass preserves verbatim chat question and grades directly if a fallback model forgot to judge', async () => {
  const skills = [{ id: 'sk-m13', name: 'Maths · Lecture 13', pct: 0 }];
  const ws = {
    id: 'w1', d: '2026-12-23',
    sk: ['sk-m13'],
    items: [{ lec: 'l13', title: 'Gu check · Logarithmic equations and inequalities', skills: ['sk-m13'] }],
    qs: [{ id: 'q1', n: 1, sk: 'sk-m13', text: 'Solve for x: log2(x) + log2(x - 2) = 3.', turn: 0, v: '' }],
    lastSaid: 'First one, straight in.\n\nQ1. Solve for x: log₂(x) + log₂(x − 2) = 3.'
  };
  const { C, win, askCalls } = loadPatchedEnv({
    skills, ws,
    kgDue: { guItems: () => [{ id: 'c1:Basic Mathematics|e-log', gu: 'c1:Basic Mathematics', title: 'Gu check · Logarithmic equations and inequalities', sk: 'sk-m13' }] }
  });
  win.__kgRepairing = true;
  const r = C.checkAsk(ws, { block: 'w1', skill: 'sk-m13', q: 'Q1. Find all real x satisfying √(x + 3) > x − 3.' }, 1);
  assert.equal(r.err, undefined);
  assert.match(r.q, /log₂\(x\) \+ log₂\(x − 2\) = 3/);

  await win.__kgAsk('iroha', '[desk check, not shown in my chat. If that message answered the open question, output ONLY the grade line, with the verdict and error you judged: <<act {"op":"grade","block":"w1","q":"q1","skill":"sk-m13","v":"confident|hesitant|hinted|guess|wrong"}>>. If her reply asked a new question for the block, output ONLY this line: <<act ...>>]');
  assert.equal(askCalls.length, 1);
  assert.match(askCalls[0].text, /copy the EXACT question text verbatim/);
  assert.match(askCalls[0].text, /judge the student's answer yourself against the open question/);
  assert.match(askCalls[0].text, /"ess":"e-log"/);
});

test('active classroom /api/chat fetch strips 13KB desk clutter, restores recent turns, and frames open question clearly', async () => {
  const skills = [
    { id: 'sk-m14', name: 'Maths · Lecture 14', pct: 0 },
    { id: 'sk-p08', name: 'MISL Lec 8', pct: 78 }
  ];
  const ws = {
    id: 'w9', d: '2026-12-23', plan: 4, turn: 1,
    sk: ['sk-m14', 'sk-p08'],
    items: [
      { lec: 'l14', title: 'Gu check · Logarithmic equations and inequalities', skills: ['sk-m14'] },
      { lec: 'l08', title: 'Gu check · Equations of motion', skills: ['sk-p08'] }
    ],
    qs: [{ id: 'q1-abc', n: 1, sk: 'sk-m14', text: 'Solve for x: log1/2(x^2 - 4x + 3) >= -1', turn: 0, v: '' }]
  };
  const chatHistory = [
    { role: 'assistant', content: 'Solve for x: log1/2(x^2 - 4x + 3) >= -1' },
    { role: 'user', content: '[2-root3, 2+root3]' },
    { role: 'assistant', content: 'Check your interval against the domain x^2 - 4x + 3 > 0.' },
    { role: 'user', content: 'x belongs to [2-root3,2+root3]' }
  ];
  const { win, fetchCalls } = loadPatchedEnv({
    skills, ws,
    store: { 'iroha-chat': JSON.stringify(chatHistory) },
    kgDue: { guItems: () => [{ id: 'c1:Basic Mathematics|e-log', gu: 'c1:Basic Mathematics', title: 'Gu check · Logarithmic equations and inequalities', sk: 'sk-m14' }] }
  });
  const bloatedBody = {
    character: 'iroha',
    messages: [
      { role: 'user', content: '[Document A: Huge PDF chunk]' + 'x'.repeat(4000) },
      { role: 'user', content: 'x belongs to [2-root3,2+root3]\n\n[background from the website, not typed by me. don\'t steer the conversation toward study unless I did.]\n\n[desk page status, not typed by me: ' + 'y'.repeat(8000) + ']' }
    ]
  };
  await win.fetch('https://ame-bkend321.vercel.app/api/chat', { method: 'POST', body: JSON.stringify(bloatedBody) });
  assert.equal(fetchCalls.length, 1);
  const sent = JSON.parse(fetchCalls[0].init.body);
  assert.ok(sent.messages.length >= 4, 'recent chat turns from iroha-chat are restored');
  const last = sent.messages[sent.messages.length - 1].content;
  assert.match(last, /CURRENT OPEN QUESTION \(id: q1-abc, Q1, skill: sk-m14 = Maths · Lecture 14\)/);
  assert.match(last, /STUDENT'S REPLY RIGHT NOW:\nx belongs to \[2-root3,2\+root3\]/);
  assert.match(last, /attempt #2 on Q1\. You MUST settle and grade q1-abc NOW/);
  assert.match(last, /"ess":"e-log"/);
  assert.doesNotMatch(last, /don't steer the conversation toward study/);
  assert.doesNotMatch(last, /desk page status/);
  assert.ok(last.length < 3500, 'payload stays slim instead of 13KB bloat');
});

test('tail rotates to untested objective, injects due Gu ess id, strips premature finish, and disables working/photo requests', async () => {
  const skills = [
    { id: 'sk-m13', name: 'Maths · Lecture 13', pct: 10, ess: ['e-log', 'e-mod'] },
    { id: 'sk-p08', name: 'MISL Lec 8', pct: 78, ess: ['e-kin'] }
  ];
  const ws = {
    id: 'w2', d: '2026-12-23', plan: 4, turn: 4,
    sk: ['sk-m13', 'sk-p08'],
    items: [
      { lec: 'l13', title: 'Gu check · Logarithmic equations and inequalities', skills: ['sk-m13'] },
      { lec: 'l08', title: 'Gu check · Equations of motion for uniform acceleration', skills: ['sk-p08'] }
    ],
    qs: [
      { id: 'q1', n: 1, sk: 'sk-m13', text: 'Log Q1', turn: 0, v: 'confident' },
      { id: 'q2', n: 2, sk: 'sk-m13', text: 'Log Q2', turn: 1, v: 'confident' },
      { id: 'q3', n: 3, sk: 'sk-m13', text: 'Log Q3', turn: 2, v: 'wrong' },
      { id: 'q4', n: 4, sk: 'sk-m13', text: 'Log Q4', turn: 3, v: '' }
    ]
  };
  const { C, win, deskActionCalls } = loadPatchedEnv({
    skills, ws,
    kgDue: {
      guItems: () => [{ id: 'c1:Basic Mathematics|e-log', gu: 'c1:Basic Mathematics', title: 'Gu check · Logarithmic equations and inequalities', sk: 'sk-m13' }]
    }
  });
  const t = C.tail(ws, 'x >= 2 or x <= -2');
  assert.match(t, /"skill":"sk-p08"/, 'tail pre-fills the untested skill id');
  assert.match(t, /"ess":"e-log"/, 'tail injects the due Gu skill id into the grade template');
  assert.doesNotMatch(t, /"op":"finish"/, 'tail omits finish template while an objective is untested');
  assert.match(t, /Do NOT ask for photos or full written working/, 'tail tells Iroha to accept typed final answers');

  const n = C.note({ ws, skills, timer: 'running', block: 'none', notes: '', lastSaid: '', started: '9:00 PM', minIn: 2 });
  assert.doesNotMatch(n, /A right answer without sound reasoning is a guess/);
  assert.match(n, /Do NOT ask me to send my working, full steps, or a photo of my notebook/);

  const out = await win.__kgDeskActions(
    'iroha',
    'Good work.\n<<act {"op":"grade","block":"w2","q":"q4","skill":"sk-m13","v":"confident","err":"none","why":"right"}>>\n<<act {"op":"finish","block":"w2","summary":"x > 2 done"}>>',
    []
  );
  assert.equal(deskActionCalls.length, 1);
  assert.match(deskActionCalls[0].reply, /"op":"grade"/, 'grade action still executes');
  assert.doesNotMatch(deskActionCalls[0].reply, /"op":"finish"/, 'premature finish action is stripped');
  assert.match(out, /kept the block open because 1 objective is still untested \(MISL Lec 8\)/);
});

test('tutor note outside review blocks tells Iroha not to ask for photos or full written working', () => {
  const { win } = loadPatchedEnv({ ws: null });
  const note = win.__kgTutorNote();
  assert.match(note, /Do NOT ask me to send working, full steps, or photos of my notebook/);
  assert.doesNotMatch(note, /ask ONE short reasoning check/);
});

test('KgRevSync.fromGrade resolves missing ess id on due Gu checks and writes approved evidence', () => {
  const skills = [{ id: 'sk-m13', name: 'Maths · Lecture 13', ess: ['e-log', 'e-mod'] }];
  const ws = {
    id: 'w3', d: '2026-12-23', sk: ['sk-m13'],
    items: [{ lec: 'l13', title: 'Gu check · Logarithmic equations and inequalities', skills: ['sk-m13'] }],
    qs: []
  };
  const seenCalls = [];
  const cultState = {
    skills: { 'c1:Basic Mathematics': { status: 'approved', list: [{ id: 'e-log', name: 'Logarithmic equations and inequalities', depth: 'core' }] } },
    ev: []
  };
  const { win, store } = loadPatchedEnv({
    skills, ws,
    store: { 'kg-cult-v1': JSON.stringify(cultState) },
    kgDue: {
      guItems: () => [{ id: 'c1:Basic Mathematics|e-log', gu: 'c1:Basic Mathematics', title: 'Gu check · Logarithmic equations and inequalities', sk: 'sk-m13' }]
    },
    kgRevSync: {
      readSt: () => JSON.parse(store['kg-cult-v1']),
      fromGrade(o) {
        seenCalls.push(o);
        return o.ess === 'e-log' ? ['rv:' + o.qid + ':e-log'] : [];
      }
    }
  });
  const ids = win.KgRevSync.fromGrade({ sk: 'sk-m13', qid: 'q1', v: 'confident', ess: '', ws: 'w3', d: '2026-12-23', afterHelp: false });
  assert.deepEqual(ids, ['rv:q1:e-log']);
  assert.equal(seenCalls.length, 2);
  assert.equal(seenCalls[1].ess, 'e-log');
});

test('lecture sessions rotate between lectures and keep Gu and missed questions separate', () => {
  const ws = { id: 'lectures', lectureOnly: true, sk: ['a','b','c'], items: [
    { lec: 'l1', title: 'First', skills: ['a','b'] }, { lec: 'l2', title: 'Second', skills: ['c'] }
  ], qs: [{ id: 'q1', sk: 'a', v: 'confident' }] };
  const { win } = loadPatchedEnv({
    ws, skills: ws.sk.map(id => ({ id, name: id, pct: id === 'c' ? 99 : 10 })),
    dueAll: () => ({ lectures: [{}, {}], skills: [], misses: [{}, {}, {}, {}], cards: [] }),
    kgDue: { guItems: () => [{ id: 'g1' }] },
    panels: { srs: () => '<section class="kws" data-kg="srs-classroom">7 due today. <button type="button" class="kws-p" data-ws="start">Start session</button></section>' }
  });
  assert.equal(win.__kgLectureTarget(ws), 'c');
  const card = win.MoonLab.PANELS.srs();
  assert.match(card, /Start lecture reviews \(2\)/);
  assert.match(card, /data-mode="extras">Skills and Gu \(1\)/);
  assert.match(card, /Questions and cards \(4\)/);
});

test('Classroom card separates classroom reviews from missed questions and offers 1-click missed-questions button', () => {
  const { win } = loadPatchedEnv({
    dueAll: () => ({ lectures: [], skills: [], misses: [{ id: 'm1' }, { id: 'm2' }, { id: 'm3' }], cards: [] }),
    kgDue: { guItems: () => [{ id: 'g1' }, { id: 'g2' }] },
    panels: {
      srs: () => '<section class="kws" data-kg="srs-classroom"><p class="kws-s">5 due today. Dr. Iroha runs the class.</p><div class="kws-row"><button type="button" class="kws-p" data-ws="start">Start session</button></div></section>'
    }
  });
  const rendered = win.MoonLab.PANELS.srs();
  assert.match(rendered, /2 classroom reviews due today \(3 missed questions\/cards run in Questions &amp; cards below\)\./);
  assert.match(rendered, /data-a="kgsrgo">Start missed questions \(3\)<\/button>/);
});
