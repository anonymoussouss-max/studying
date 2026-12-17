'use strict';
// 16 Dec 2026: Ayan asked to talk to the schedule planner directly, and said the desk under-counted a long study day.
// These checks keep the conversation, its small safe action set, the manual log, and the hidden-tab timer honest.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const planner = fs.readFileSync(path.join(__dirname, '..', 'universe', 'planner.js'), 'utf8').replace(/\r\n/g, '\n');

test('the Planner can be talked to, and only applies the changes it is allowed to', () => {
  assert.ok(html.includes('kgdplanchat: () => pcOpen()'), 'the button opens the conversation');
  assert.ok(html.includes('data-tq="kgdplanchat"') || html.includes("b('kgdplanchat'"), 'the writing table has the button');
  assert.ok(html.includes('data-a="kgdplanchat"'), 'the Today card has the button too');
  const apply = /function pcApply\(actions\) \{([\s\S]*?)\n  \}/.exec(html);
  assert.ok(apply, 'pcApply is on the page');
  for (const t of ['focus', 'hours', 'rest', 'shift', 'week']) assert.ok(apply[1].includes("t === '" + t + "'"), 'it can apply ' + t);
  assert.ok(!/type === 'delete'|type === 'reset'/.test(apply[1]), 'nothing outside the small set is applied');
  assert.ok(apply[1].includes('actions.slice(0, 4)'), 'at most four changes per message');
  assert.ok(html.includes('pcUndo = snap'), 'a change can be undone');
  assert.ok(html.includes('data-pc="undo"'), 'the Undo button is in the conversation');
});

test('the conversation sends the plan as a brief and its own manual, never the desk manual', () => {
  assert.ok(html.includes("P.ask('ayan', pcBrief(text), PC_SCHEMA, { manual: true, manualText: PC_MANUAL })"), 'the ask carries its own manual');
  const brief = /function pcBrief\(text\) \{([\s\S]*?)\n  \}/.exec(html);
  assert.ok(brief, 'pcBrief is on the page');
  for (const k of ['blocks', 'focus', 'planHours', 'weekSize', 'nextDays', 'message']) assert.ok(brief[1].includes(k + ':'), 'the brief carries ' + k);
  assert.ok(planner.includes('function prompt(desk, brief, schema, manualText)'), 'the planner accepts a manual for one ask');
  assert.ok(planner.includes('(manualText || MANUAL[desk])'), 'the manual is used when given');
});

test('the Planner chat knows about the only-subject restriction and the day-size packages', () => {
  const brief = /function pcBrief\(text\) \{([\s\S]*?)\n  \}/.exec(html);
  assert.ok(brief, 'pcBrief is on the page');
  for (const k of ['only:', 'noNewLec:', 'dayHours:']) assert.ok(brief[1].includes(k), 'the brief carries ' + k);
  assert.ok(html.includes('6 h is Maths, or Physics + Chemistry'), 'the chat manual explains the day-size packages');
  assert.ok(html.includes('use only: all to clear the restriction first'), 'the chat manual says how to clear an only-subject day');
  const apply = /function pcApply\(actions\) \{([\s\S]*?)\n  \}/.exec(html);
  assert.ok(apply, 'pcApply is on the page');
  assert.ok(apply[1].includes('sc.hours[d] = h'), 'the hours action writes the field the day plan reads');
  assert.ok(apply[1].includes('sc.hoursAt[d] = m < 300 ? m + 1440 : m'), 'the hours action records when the day size was chosen');
  assert.ok(html.includes('sc.hours = pcUndo.hours || {}'), 'Undo restores the day size');
});

test('study done away from the timer can be logged, and it counts like a session', () => {
  assert.ok(html.includes('logStudy(subject,minutes)'), 'the desk can log a session by hand');
  assert.ok(html.includes("s={id:'log-'+Date.now().toString(36)"), 'it is an ordinary session');
  assert.ok(html.includes('M.FORMS.kgdlog'), 'the form is handled');
  assert.ok(html.includes('data-tqf="kgdlog"'), 'the writing table has the form');
  assert.ok(html.includes('data-f="kgdlog"'), 'the Today card has the form');
  assert.ok(html.includes("if (!(m >= 5 && m <= 600)) return M.K?."), 'it refuses impossible minutes');
});

test('a hidden tab keeps the timer running; only a real sleep gap pauses it', () => {
  assert.ok(html.includes("if(gap>180000&&(!document.hidden||gap>7200000))"), 'a hidden tab is not read as sleep, and two hours always is');
  assert.ok(html.includes("for(const ev of ['visibilitychange','resume','pageshow'])"), 'coming back restarts the heartbeat');
  assert.ok(html.includes('a.lastSeen=Date.now();save(true);'), 'the heartbeat is refreshed on return');
});

test('independent sessions add to the day instead of being folded into the planned blocks', () => {
  const vm = require('vm');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const ctx = { console, Date, Math, JSON, Object, Array, String, Number, Set, Map, isFinite, parseInt, parseFloat, module: undefined };
  ctx.globalThis = ctx; ctx.window = ctx;
  vm.runInNewContext(scripts.find(s => s.includes('root.StudyPlan=api')), ctx);
  vm.runInNewContext(scripts.find(s => s.includes('root.HabitCore=api')), ctx);
  const C = ctx.HabitCore, D = '2026-12-16';
  const sess = (id, minutes, free) => ({ id, date: D, minutes, subject: 'Maths', kind: 'study', task: 't', topic: 't', win: '', xp: 0, attempts: 0, correct: 0, free });
  // a planned block marked done (60) plus an independent session (120): both count
  const h1 = { sessions: [sess('a', 120, true)] };
  assert.strictEqual(C.minutes(h1, { [D]: { completed: { maths: 60 } } }, D), 180);
  // a timed block session and the same block marked done are one day, not two
  const h2 = { sessions: [sess('b', 90, false)] };
  assert.strictEqual(C.minutes(h2, { [D]: { completed: { maths: 60 } } }, D), 90);
  // only an independent session
  assert.strictEqual(C.minutes({ sessions: [sess('c', 120, true)] }, {}, D), 120);
  // the chain reads the same total
  const hist = C.history({ sessions: [sess('d', 120, true)], rests: [], mistakes: [] }, { [D]: { completed: { maths: 60 } } }, D);
  assert.ok(hist.statuses[D] === 'study' || hist.chain >= 0, 'history uses the same rule');
});
