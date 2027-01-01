const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const read = name => fs.readFileSync('universe/'+name+'.js','utf8');

test('Physics and Maths paths load through the desk and are cached offline', () => {
  const desk = fs.readFileSync('index.html', 'utf8');
  const worker = fs.readFileSync('sw.js', 'utf8');
  for (const modulePath of ['universe/physics-dual-nature.js', 'universe/physics-atoms.js', 'universe/physics-nuclei.js', 'universe/physics-semiconductors.js', 'universe/physics-experimental.js', 'universe/maths-basic-mathematics.js', 'universe/maths-sets-relations-functions.js', 'universe/maths-quadratic-equations.js', 'universe/maths-complex-numbers.js', 'universe/maths-sequences-series.js']) {
    assert.ok(desk.includes(`<script src="${modulePath}"></script>`), `Desk loads ${modulePath}`);
    assert.ok(worker.includes(`'${modulePath}'`), `Offline cache includes ${modulePath}`);
  }
});

function setup() {
  const window = {}, ctx = {window};
  for (const name of ['chapter-paths','path-lessons','slide-lessons','pc-atomic','pc-equilibrium','pc-solutions','physics-units','physics-errors','physics-vectors','physics-kinematics-1d','physics-projectiles','physics-relative-motion','physics-newton-laws','physics-friction','physics-circular-motion','physics-work-energy','physics-centre-of-mass','physics-rotational-motion','physics-gravitation','physics-elasticity','physics-fluid-mechanics','physics-surface-viscosity','physics-expansion-calorimetry','physics-heat-transfer','physics-kinetic-theory','physics-thermodynamics','physics-simple-harmonic-motion','physics-waves-on-a-string','physics-sound-waves','physics-electrostatics','physics-gauss-potential','physics-capacitors','physics-current-electricity','physics-moving-charges-magnetism','physics-magnetism-matter','physics-electromagnetic-induction','physics-alternating-current','physics-em-waves','physics-ray-optics','physics-wave-optics','physics-dual-nature','physics-atoms','physics-nuclei','physics-semiconductors','physics-experimental','maths-basic-mathematics','maths-sets-relations-functions','maths-quadratic-equations','maths-complex-numbers','maths-sequences-series','pc-kinetics','pc-gases','pc-solids','pc-redox','pc-thermal','pc-ionic','pc-electrochem','pc-surface','physical-paths','mole-coach']) vm.runInNewContext(read(name), ctx);
  const CH_LIST = vm.runInNewContext('({'+read('subject-focus').split('const CH_LIST = {')[1].split('};')[0]+'})');
  const M={ L:{}, ACTIONS:{}, FORMS:{}, add:(d,n)=>'2027-01-01' };
  const api={CH_LIST,today:()=> '2026-12-31',esc:String,ensureBank:()=>[],filterPool:x=>x,
    normQuestion:q=>({...q,bid:q.id}),reviewSources:()=>({matches:{},summary:{notes:0,dpp:0,modules:0}}),
    checkAnswer:(q,v)=>Number(v)===q.a};
  const start=()=>{
    const paths=window.KgPaths(M,()=>{},api);
    window.KgMoleCoach(M,()=>{},paths);
    return paths;
  };
  return {M,api,start,window};
}

for (const chapter of ['c-atomic-structure','c-chemical-equilibrium','c-solutions','p-units-dimensions','p-errors-measurement','p-vectors','p-kinematics-1d','p-kinematics-2d-projectiles','p-relative-motion','p-newton-s-laws-of-motion','p-friction','p-circular-motion','p-work-energy-power','p-centre-of-mass-collisions','p-rotational-motion','p-gravitation','p-elasticity','p-fluid-mechanics','p-surface-tension-viscosity','p-thermal-expansion-calorimetry','p-heat-transfer','p-kinetic-theory-of-gases','p-thermodynamics','p-simple-harmonic-motion','p-waves-on-a-string','p-sound-waves','p-electrostatics','p-gauss-s-law-potential','p-capacitors','p-current-electricity','p-moving-charges-magnetism','p-magnetism-matter','p-electromagnetic-induction','p-alternating-current','p-em-waves','p-ray-optics','p-wave-optics','p-dual-nature-of-matter','p-atoms','p-nuclei','p-semiconductors','p-experimental-physics','m-basic-mathematics','m-sets-relations-functions','m-quadratic-equations','m-complex-numbers','m-sequences-series','c-chemical-kinetics','c-gaseous-state','c-solid-state','c-redox-reactions','c-thermodynamics-thermochemistry','c-ionic-equilibrium','c-electrochemistry','c-surface-chemistry']) test(chapter+' guided steps, independent variants, recall and pause',()=>{
  const {M,start,window}=setup(), p=start(), a=M.ACTIONS;
  const course=window.KgPhysicalCourses[chapter];
  M.FORMS.zpselect({chapter});
  assert.ok(course.lessons.length >= 30);
  a.zppcopen();
  for (const step of course.lessons[0][3](0).slice(1)) { a.zppcshow(); a.zppcnext(); }
  assert.equal(M.L.skills,undefined);
  for (const [i,[,,,build]] of course.lessons.entries()) {
    a.zppcpick({dataset:{v:i}});
    const [given,...steps]=build(0);
    assert.ok(steps.length>=2);
    assert.notEqual(given,build(1)[0]);
    for (const [ask,value,,,choices] of steps) {
      if (choices) assert.match(p.render(), /type="radio"/);
      assert.ok(Number.isFinite(value));
      assert.ok(p.render().includes(ask));
      M.FORMS.zppcanswer({value:'1/0'});
      assert.match(p.render(),/Check this part/);
      a.zppause(); M.FORMS.zpselect({chapter});
      M.FORMS.zppcanswer({value});
      assert.match(p.render(),/That works/);
      a.zppcnext();
    }
    assert.match(p.render(),/Full solution/);
    a.zppcsolo();
    assert.match(p.render(),/Your turn/);
    M.FORMS.zppcanswer({value:build(1).at(-1)[1]});
    assert.match(p.render(),/Full solution/);
    assert.equal(M.L.skills.length,i+1);
  }
  assert.equal(M.L.skills[0].next,'2027-01-01');
  assert.equal(M.L.chapterPaths.progress[chapter].step,0);
});

test('slide lessons resume independently and schedule only a solved final step',()=>{
  const {M,start,window}=setup(), p=start(), a=M.ACTIONS;
  let count=0;
  for (const [chapter,lesson] of Object.entries(window.KgSlideLessons)) {
    M.FORMS.zpselect({chapter});
    assert.match(p.render(),/From your slides/);
    a.zpslide();
    for (const [,key] of lesson.steps) {
      M.FORMS.zpslideanswer({value:'wrong'});
      assert.match(p.render(),/Try once more/);
      a.zppause();
      M.FORMS.zpselect({chapter});
      M.FORMS.zpslideanswer({value:key});
      assert.match(p.render(),/That works/);
      a.zpslidenext();
    }
    assert.equal(M.L.skills.length,++count);
    assert.equal(M.L.skills.at(-1).next,'2027-01-01');
    a.zpslideback();
    assert.match(p.render(),/Watch the method/);
    a.zppause();
  }
  assert.equal(count,8);
  M.L.skills=[];
  a.zpslide();
  for(let i=0;i<4;i++){a.zpslidereveal();a.zpslidenext();}
  assert.equal(M.L.skills.length,0);
});

test('every chapter opens, offers a worked example and saves its own place',()=>{
  const {M,start,window}=setup(), p=start();
  assert.equal(p.chapters.size,111);
  for (const chapter of p.chapters.keys()) {
    M.FORMS.zpselect({chapter});
    if (chapter==='c-mole-concept') {
      assert.ok(M.L.moleCoach.open);
      M.ACTIONS.mcpause();
      continue;
    }
    assert.match(p.render(),/Worked example/);
    const [idea,question,work,key]=window.KgPathLessons[chapter];
    assert.ok(idea && question && work);
    for(let n=3;n<=8;n++) assert.ok(Number.isFinite(key(n)));
    M.ACTIONS.zpnext();
    M.FORMS.zpanswer({value:key(4)});
    M.ACTIONS.zpnext();
    assert.match(p.render(),/Your turn/);
    M.ACTIONS.zppause();
  }
  assert.equal(Object.keys(M.L.chapterPaths.progress).length,110);
  assert.equal(M.L.skills,undefined);
  M.FORMS.zpselect({chapter:'p-kinematics-1d'});
  assert.match(p.render(),/Your turn/);
});

test('reveals require fresh attempts, replays preserve dates and chat uses the current step',()=>{
  const {M,start,window}=setup(), p=start(), a=M.ACTIONS;
  M.FORMS.zpselect({chapter:'p-kinematics-1d'});
  a.zpnext();a.zpshow();a.zpnext();a.zpshow();a.zpnext();
  assert.equal(M.L.skills,undefined);
  let text;
  window.__irohaAsk=v=>{text=v;};
  a.zpteach();
  assert.match(text,/8 m\/s/);
  M.FORMS.zpanswer({value:'64/2'});
  const s=M.L.skills[0];
  assert.equal(s.next,'2027-01-01');
  assert.equal(s.lastTested,undefined);
  assert.equal(s.lectures.length,0);
  s.next='2026-12-30';
  p.complete(s.ch,'intro','Replay','Replay');
  assert.equal(M.L.skills.length,1);
  assert.equal(s.next,'2026-12-30');
  assert.match(p.menu(),/Review with Iroha/);
  s.snooze='2027-01-01';
  assert.doesNotMatch(p.menu(),/Review with Iroha/);
});

test('a worked bank example leads to a different problem and one skill per topic',async()=>{
  const {M,start,api}=setup();
  api.ensureBank=()=>[1,2,3].map(n=>({id:String(n),topic:'Acceleration',a:n,t:'Question '+n,sol:'Reason '+n}));
  const p=start(), a=M.ACTIONS;
  M.FORMS.zpselect({chapter:'p-kinematics-1d'});
  a.zpnext();a.zpshow();a.zpnext();M.FORMS.zpanswer({value:20});a.zpnext();
  await a.zpbank();
  assert.match(p.render(),/Reason 1/);
  await a.zpnext();
  assert.match(p.render(),/Question 2/);
  assert.doesNotMatch(p.render(),/Reason 2/);
  M.FORMS.zpanswer({value:2});a.zpnext();
  await a.zpbank();M.FORMS.zpanswer({value:3});
  assert.equal(M.L.skills.length,2);
});

test('Mole Concept uses the same tutor and review calendar',()=>{
  const {M,start,window}=setup();
  start();
  M.FORMS.zpselect({chapter:'c-mole-concept'});
  let prompt;
  window.__irohaAsk=v=>{prompt=v;};
  M.ACTIONS.mcteach();
  assert.ok(prompt);
  M.ACTIONS.mclesson({dataset:{v:3}});
  for (const value of ['600','4','8/3','326.67']) {
    M.FORMS.mcanswer({value}); M.ACTIONS.mcnext();
  }
  assert.equal(M.L.skills[0].ch,'c-mole-concept');
  assert.equal(M.L.skills[0].next,'2027-01-01');
});
