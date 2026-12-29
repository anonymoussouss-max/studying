// ALLEN lecture source: Telegram channel/topic map, title parser, PHYCHEM split, index import and the separate ALLEN syllabus.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const scriptById = id => html.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)</script>'))[1];

function loadAllen() {
  const ctx = { window: {} };
  vm.runInNewContext(scriptById('kg-allen-script'), ctx);
  return ctx.window.KgAllen;
}
function loadSP() {
  const code = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].map(m => m[2]).find(s => s.includes('root.StudyPlan=api'));
  const ctx = { console, module: { exports: {} }, localStorage: { getItem: () => null, setItem() {} }, Date, Math, JSON, Number, String, Object, Array, Set, Map };
  ctx.globalThis = ctx; ctx.window = ctx;
  vm.runInNewContext(scriptById('kg-allen-script'), ctx);
  vm.runInNewContext(code, ctx);
  return ctx.module.exports;
}
const K = loadAllen();
const SP = loadSP();
const J = x => JSON.parse(JSON.stringify(x));

test('ALLEN Telegram channel/topic map matches the attached indexer', () => {
  const find = (key, cls) => K.TOPICS.find(t => t.key === key && t.cls === cls);
  assert.deepStrictEqual([find('phy', 11).channelId, find('phy', 11).topicId], [-1003971266581, 3]);
  assert.deepStrictEqual([find('phy', 12).channelId, find('phy', 12).topicId], [-1003971266581, 913]);
  assert.deepStrictEqual([find('pc', '11/12').channelId, find('pc', '11/12').topicId], [-1003840151307, 2395]);
  assert.deepStrictEqual([find('ioc', 11).channelId, find('ioc', 11).topicId], [-1003840151307, 1146]);
  assert.deepStrictEqual([find('ioc', 12).channelId, find('ioc', 12).topicId], [-1003840151307, 895]);
  assert.deepStrictEqual([find('oc', 11).channelId, find('oc', 11).topicId], [-1003840151307, 1148]);
  assert.deepStrictEqual([find('oc', 12).channelId, find('oc', 12).topicId], [-1003840151307, 896]);
  assert.deepStrictEqual([find('maths', 11).channelId, find('maths', 11).topicId], [-1003253003410, 362]);
  assert.deepStrictEqual([find('maths', 12).channelId, find('maths', 12).topicId], [-1003253003410, 2114]);
  assert.deepStrictEqual(J(K.extraTopics().map(t => [t.name, t.channelId, t.topicId])), [['2nd Teacher', -1003982241037, 3], ['PYQ', -1003253003410, 248]]);
  assert.strictEqual(K.courses().length, 10);
  const ids = J(K.courses().map(c => c.id));
  assert.deepStrictEqual(ids, ['a11phy', 'a12phy', 'a11pc', 'a12pc', 'a11ioc', 'a12ioc', 'a11oc', 'a12oc', 'a11maths', 'a12maths']);
});

test('chapter normaliser strips OPTIONAL, fixes bracket spacing and S-BLOCK ELEMENT', () => {
  assert.strictEqual(K.normalizeChapter(' (optional) basic   concepts (OPTIONAL) '), 'BASIC CONCEPTS');
  assert.strictEqual(K.normalizeChapter('Some ( topic )'), 'SOME (TOPIC)');
  assert.strictEqual(K.normalizeChapter('S-Block Element'), 'S-BLOCK ELEMENTS');
  assert.strictEqual(K.normalizeChapter('solid  state'), 'SOLID STATE');
});

test('title parser cleans markdown, numbering, emoji tails, handles and extracts chapter + lecture', () => {
  assert.deepStrictEqual(J(K.parseTitle('12) **Chemical Kinetics - Lecture 05** 🎬 video')), { chapter: 'CHEMICAL KINETICS', lecture: 5, doubt: false });
  assert.deepStrictEqual(J(K.parseTitle('Structure of Atom Lecture 04 Downloaded By @allen')), { chapter: 'STRUCTURE OF ATOM', lecture: 4, doubt: false });
  assert.deepStrictEqual(J(K.parseTitle('Electrochemistry - L08')), { chapter: 'ELECTROCHEMISTRY', lecture: 8, doubt: false });
  assert.deepStrictEqual(J(K.parseTitle('Lecture 03 - Units and Measurements')), { chapter: 'UNITS AND MEASUREMENTS', lecture: 3, doubt: false });
  assert.deepStrictEqual(J(K.parseTitle('Doubt Class 7')), { chapter: 'DOUBT CLASS', lecture: 7, doubt: true });
  assert.deepStrictEqual(J(K.parseTitle('Thermodynamics')), { chapter: 'THERMODYNAMICS', lecture: null, doubt: false });
});

test('PHYCHEM split puts 11 and 12 physical chemistry in the right class', () => {
  assert.strictEqual(K.phychemClass('Some Basic Concepts of Chemistry'), 'Class 11');
  assert.strictEqual(K.phychemClass('Thermodynamics'), 'Class 11');
  assert.strictEqual(K.phychemClass('Ionic Equilibrium'), 'Class 11');
  assert.strictEqual(K.phychemClass('Chemical Kinetics'), 'Class 12');
  assert.strictEqual(K.phychemClass('Electro chemistry'), 'Class 12');
  assert.strictEqual(K.phychemClass('Solid State'), 'Class 12');
  assert.strictEqual(K.phychemClass('Surface Chemistry'), 'Class 12');
  assert.strictEqual(K.phychemClass('Hydrocarbons'), 'Unknown');
});

test('Telegram topic and message links', () => {
  assert.strictEqual(K.topicLink(-1003971266581, 3), 'https://t.me/c/3971266581/3');
  assert.strictEqual(K.messageLink(-1003840151307, 55, 2395), 'https://t.me/c/3840151307/55?thread=2395');
  assert.deepStrictEqual(J(K.parseMessageRef(-1003971266581, 3, '77')), { messageId: 77, link: 'https://t.me/c/3971266581/77?thread=3' });
  assert.deepStrictEqual(J(K.parseMessageRef(-1003971266581, 3, 'https://t.me/c/3971266581/88?thread=3')), { messageId: 88, link: 'https://t.me/c/3971266581/88?thread=3' });
  assert.strictEqual(K.parseMessageRef(-1003971266581, 3, 'https://t.me/allenofficial/10').link, 'https://t.me/allenofficial/10');
  assert.deepStrictEqual(J(K.linksForLecture(-1003971266581, 3, '55')), { topic: 'https://t.me/c/3971266581/3', message: 'https://t.me/c/3971266581/55?thread=3', messageId: 55 });
});

test('importIndex reads CSV, splits PHYCHEM, skips doubt classes and counts chapters from lecture numbers', () => {
  const csv = [
    'class,channel_id,topic_id,message_id,title',
    '11/12,-1003840151307,2395,101,Chemical Kinetics - Lecture 05',
    '11/12,-1003840151307,2395,102,Chemical Kinetics - Lecture 08',
    '11/12,-1003840151307,2395,103,Thermodynamics Lecture 04',
    '11/12,-1003840151307,2395,104,Doubt Class 3',
    'Class 11,-1003971266581,3,55,Kinematics 1D - Lecture 03',
    'Class 12,-1003840151307,895,7,Coordination Compounds Lecture 06'
  ].join('\n');
  const res = K.importIndex(csv);
  assert.strictEqual(res.parsed, 6);
  assert.strictEqual(res.skipped, 1);
  const kin = res.rows.find(r => /chemical kinetics/i.test(r.chapter));
  assert.deepStrictEqual([kin.courseId, kin.cls, kin.lecture], ['a12pc', 12, 5]);
  assert.strictEqual(kin.topicUrl, 'https://t.me/c/3840151307/2395');
  assert.strictEqual(kin.messageUrl, 'https://t.me/c/3840151307/101?thread=2395');
  const thermo = res.rows.find(r => /thermodynamics/i.test(r.chapter));
  assert.deepStrictEqual([thermo.courseId, thermo.cls, thermo.lecture], ['a11pc', 11, 4]);
  const kinem = res.rows.find(r => /kinematics 1d/i.test(r.chapter));
  assert.deepStrictEqual([kinem.courseId, kinem.lecture], ['a11phy', 3]);
  const coord = res.rows.find(r => /coordination compounds/i.test(r.chapter));
  assert.deepStrictEqual([coord.courseId, coord.lecture], ['a12ioc', 6]);
  assert.strictEqual(res.counts.a12pc['CHEMICAL KINETICS'].count, 8, 'highest lecture number wins');
  assert.strictEqual(res.counts.a11pc['THERMODYNAMICS'].count, 4);
  assert.strictEqual(res.counts.a11pc['DOUBT CLASS'], undefined, 'doubt class is not counted');
  assert.strictEqual(res.counts.a11phy['KINEMATICS 1D'].count, 3);
  assert.strictEqual(res.counts.a12ioc['COORDINATION COMPOUNDS'].count, 6);
});

test('importIndex reads JSON rows and falls back to row counts when titles have no lecture number', () => {
  const rows = [
    { class: 'Class 11', channel_id: '-1003253003410', topic_id: '362', message_id: '11', title: 'Trigonometric Functions', date: '2026-01-02' },
    { class: 'Class 11', channel_id: '-1003253003410', topic_id: '362', message_id: '12', title: 'Trigonometric Functions', date: '2026-01-03' },
    { class: 'Class 12', channel_id: '-1003840151307', topic_id: '2395', message_id: '13', title: 'Electrochemistry Lecture 9' },
    { class: 'Class 11', channel_id: '-1003840151307', topic_id: '2395', message_id: '14', title: 'Structure of Atom Lecture 4' }
  ];
  const res = K.importIndex(JSON.stringify(rows));
  assert.strictEqual(res.counts.a11maths['TRIGONOMETRIC FUNCTIONS'].count, 2);
  assert.strictEqual(res.counts.a12pc['ELECTROCHEMISTRY'].count, 9);
  assert.strictEqual(res.rows.find(r => /atomic structure/i.test(r.chapter)).courseId, 'a11pc', 'alias matches Atomic Structure');
  assert.strictEqual(res.counts.a11pc['ATOMIC STRUCTURE'].count, 4);
});

test('ALLEN syllabus seeds separately from PW and imported counts fill its chapters', () => {
  const pw = SP.seedSyllabus();
  const allen = SP.seedAllenSyllabus();
  assert.strictEqual(allen.allen, true);
  assert.strictEqual(Object.keys(allen.courses).length, 10);
  assert.deepStrictEqual(J(allen.order.chem), ['a11pc', 'a11ioc', 'a11oc', 'a12pc', 'a12ioc', 'a12oc']);
  assert.deepStrictEqual(J(allen.courses.a11phy.chapters[0]), ['Basic Maths', null]);
  assert.deepStrictEqual(J(allen.courses.a11phy.done.slice(0, 3)), [0, 0, 0]);
  assert.strictEqual(pw.courses.a11phy, undefined, 'PW syllabus has no ALLEN courses');
  assert.ok(pw.courses.p11, 'PW syllabus stays intact');

  const res = K.importIndex([
    { class: 'Class 11', channel_id: '-1003971266581', topic_id: '3', title: 'Basic Maths - Lecture 06' },
    { class: 'Class 12', channel_id: '-1003840151307', topic_id: '2395', title: 'Solid State Lecture 03' }
  ].map(r => JSON.stringify(r)).join('\n'));
  const n = SP.applyAllenIndex(allen, res.counts);
  assert.strictEqual(n, 2);
  assert.strictEqual(allen.courses.a11phy.chapters[0][1], 6);
  assert.strictEqual(allen.courses.a12pc.chapters[0][1], 3);
  const next = SP.nextLecture(allen, 'physics');
  assert.deepStrictEqual([next.course, next.chapter, next.lec, next.of], ['a11phy', 'Basic Maths', 1, 6]);
});

test('switching lecture source keeps the PW and ALLEN syllabi separate', () => {
  const pw = SP.seedSyllabus();
  const allen = SP.seedAllenSyllabus();
  const lab = { lecSource: 'PW', syl: pw, allen };
  assert.strictEqual(SP.sylOf(lab), pw);
  lab.lecSource = 'ALLEN';
  assert.strictEqual(SP.sylOf(lab), allen);
  allen.pos.physics = { course: 'a11phy', ci: 0, chapter: 'Basic Maths', lec: 1 };
  allen.courses.a11phy.done[0] = 1;
  assert.ok(!pw.pos.physics || pw.pos.physics.course !== 'a11phy', 'ALLEN progress never touches PW');
  assert.strictEqual(pw.pos.physics, undefined, 'PW pos has no ALLEN entry');
  assert.notStrictEqual(pw.courses.p11.done[0], 1, 'PW done stays as seeded');
  lab.lecSource = 'PW';
  assert.strictEqual(SP.sylOf(lab), pw);
  assert.strictEqual(K.sylOf(lab), pw);
  lab.lecSource = 'ALLEN';
  assert.strictEqual(K.sylOf(lab), allen);
});

test('Settings source switch, ALLEN logging form and index import are wired in the page', () => {
  assert.match(html, /M\.SECTIONS\.settings\.push\(\['lecture', '📚 Lecture source'\]\)/);
  assert.match(html, /M\.ACTIONS\.lecsource = b => \{/);
  assert.match(html, /data-a="lecsource" data-v="PW"/);
  assert.match(html, /data-a="lecsource" data-v="ALLEN"/);
  assert.match(html, /if \(!L\.allen \|\| typeof L\.allen !== 'object' \|\| !L\.allen\.courses\) L\.allen = SP\(\)\.seedAllenSyllabus\(\);/);
  assert.match(html, /SP\(\)\.applyAllenIndex\(L\.allen, L\.allenIndex\.counts\)/);
  assert.match(html, /const syl = \(\) => \(L\.lecSource === 'ALLEN' && L\.allen\) \? L\.allen : L\.syl;/);
  assert.match(html, /data-allen-course/);
  assert.match(html, /data-allen-chapter/);
  assert.match(html, /data-allen-lec/);
  assert.match(html, /name="tgMsg"/);
  assert.match(html, /source: 'ALLEN'/);
  assert.match(html, /M\.FORMS\.allenimport = async/);
  assert.match(html, /M\.FORMS\.allenparse = v =>/);
  assert.match(html, /tgTopic: k\.topicLink\(cur\.channelId, cur\.topicId\)/);
});

test('the active lecture source sets the block length: ALLEN runtime in ALLEN mode, PW runtime in PW mode (18 Dec 2026)', () => {
  const D = '2026-12-07', ctx = { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true, used: 0 };
  const syl = SP.seedSyllabus(), allen = SP.seedAllenSyllabus();
  const est = SP.lecEst(allen, 'maths', { course: 'a11maths', chapter: 'Sets and Relations', lec: 1 });
  assert.deepStrictEqual([est.secs, est.min, est.src], [6545, 110, 'video'], 'ALLEN Sets and Relations 1 = 1:49:05, exact');
  const pw = SP.templateDay({ syl, sched: { wake: { [D]: 630 } } }, D, 1, 630, ctx);
  const al = SP.templateDay({ syl, allen, lecSource: 'ALLEN', sched: { wake: { [D]: 630 } } }, D, 1, 630, ctx);
  const lec = (t, re) => t.rows.filter(r => r.kind === 'study' && r.e > r.s && re.test(r.title || ''));
  const pwL = lec(pw, /^Watch Basic Mathematics · lecture 21/), alL = lec(al, /^Watch Sets and Relations · lecture 1/);
  assert.ok(pwL.length && alL.length, 'both sources plan their next lecture');
  assert.strictEqual(pwL.reduce((n, r) => n + r.e - r.s, 0), 144, 'PW Maths 21 = 2:23:20 video runtime');
  assert.strictEqual(alL.reduce((n, r) => n + r.e - r.s, 0), 110, 'ALLEN Maths 1 = 1:49:05 video runtime: the block is as long as the lecture');
  assert.match(pwL[0].title, /2:23:20 video runtime/); assert.match(alL[0].title, /1:49:05 video runtime/);
  assert.strictEqual(SP.nextLecture(allen, 'maths').chapter, 'Sets and Relations', 'ALLEN mode follows the ALLEN syllabus chapter order');
  assert.strictEqual(SP.nextLecture(syl, 'maths').chapter, 'Basic Mathematics', 'PW mode keeps the PW syllabus');
});

test('an 8-hour ALLEN day may plan all three subjects and puts the day\'s focus first', () => {
  const D = '2026-12-07', ctx = { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true, used: 0 };
  const syl = SP.seedSyllabus(), allen = SP.seedAllenSyllabus();
  const d = SP.templateDay({ syl, allen, lecSource: 'ALLEN', sched: { wake: { [D]: 630 }, hours: { [D]: 8 }, focus: { [D]: 'physics' } } }, D, 1, 630, ctx);
  const watches = d.rows.filter(r => r.kind === 'study' && /^Watch /.test(r.title || ''));
  assert.match(watches[0].title, /^Watch Units and Measurements · lecture 1/, 'the focus subject lecture comes first on an 8-hour ALLEN day');
  assert.ok(watches.some(r => /^Watch Sets and Relations · lecture 1/.test(r.title)), 'Maths stays in the 8-hour ALLEN plan');
});

test('ALLEN nextLecture: a chapter whose lecture count is still unknown does not block later chapters; it is reported only when nothing is left', () => {
  const syl = { order: { physics: ['a11phy'] }, courses: { a11phy: { subj: 'physics', cls: 11, name: 'Class 11 Physics', teacher: 'ALLEN', chapters: [['Kinematics 1D', 3], ['Friction', null], ['Rotation', 5]], done: [3, 0, 0] } } };
  const next = SP.nextLecture(syl, 'physics');
  assert.deepStrictEqual({ ...next }, { course: 'a11phy', ci: 2, chapter: 'Rotation', lec: 1, of: 5, teacher: 'ALLEN' }, 'an unknown lecture count is skipped while lecturable chapters remain');
  const tail = { order: { physics: ['a11phy'] }, courses: { a11phy: { subj: 'physics', cls: 11, name: 'x', teacher: 'ALLEN', chapters: [['Kinematics 1D', 3], ['Friction', null]], done: [3, 0] } } };
  assert.deepStrictEqual({ ...SP.nextLecture(tail, 'physics') }, { missing: true, course: 'a11phy', chapter: 'Friction' }, 'the first unknown count is reported once every counted chapter is finished');
});

test('ALLEN mode reads the ALLEN syllabus view: ALLEN-only chapters keep their own keys while PW progress and evidence fold in', () => {
  const pw = { courses: { p11: { subj: 'physics', cls: 11, name: 'PW Physics', chapters: [['Motion in a Straight Line', 15]], done: [2] } }, qs: [] };
  const allen = { courses: { a11phy: { subj: 'physics', cls: 11, name: 'Class 11 Physics', chapters: [['Kinematics 1D', 15], ['Friction', 8]], done: [9, 1] } }, qs: [] };
  const lab = { lecSource: 'ALLEN', syl: pw, allen, medals: {} };
  const view = K.sylOf(lab);
  assert.notStrictEqual(view, pw, 'ALLEN mode no longer falls back to the PW syllabus');
  assert.deepStrictEqual(Object.keys(view.courses).sort(), ['a11phy'], 'the ALLEN view carries the ALLEN courses');
  assert.deepStrictEqual(view.courses.a11phy.chapters.map(c => c[0]), ['Kinematics 1D', 'Friction']);
  assert.strictEqual(view.courses.a11phy.done[0], 9, 'ALLEN lecture progress stays the max of the two sources');
});

test('stale Maths with a short unfinished lecture still schedules Physics and Chemistry lectures instead of independent problems', () => {
  const D = '2026-12-29', ctx = { actual14: { maths: 300, physics: 200, chem: 0 }, loggedAny: true, diplomaToday: 0, noCExam: true, used: 0 };
  const allen = SP.seedAllenSyllabus();
  allen.pos.maths = { active: true, course: 'a11maths', ci: 0, chapter: 'Sets and Relations', lec: 2, of: 5, spent: 120 };
  allen.lastFin = { maths: '2026-12-20' };
  allen.skipRev = ['Sets and Relations · lecture 2'];
  const d = SP.templateDay({ syl: SP.seedSyllabus(), allen, lecSource: 'ALLEN', sched: { wake: { [D]: 810 }, focus: { [D]: 'chem' } } }, D, 2, 860, ctx);
  const study = d.rows.filter(r => r.kind === 'study' && r.e > r.s);
  assert.ok(study.some(r => /^Finish Sets and Relations · lecture 2/.test(r.title)), 'stale Maths lecture stays scheduled');
  assert.ok(study.some(r => r.subj === 'chem' && /^Watch /.test(r.title)), 'Chemistry lecture is scheduled beside it');
  assert.ok(study.some(r => r.subj === 'physics' && /^Watch /.test(r.title)), 'Physics lecture is scheduled beside it');
  const pracMins = study.filter(r => /independent problems/.test(r.title)).reduce((n, r) => n + r.e - r.s, 0);
  assert.ok(pracMins <= 60, 'independent problems only fill short leftovers, got ' + pracMins + ' min');
});
