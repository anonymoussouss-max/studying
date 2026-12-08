// The Planner (universe/planner.js): an independent AI that makes the day's choices on both desks. No real model is called here.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const src = read('universe/planner.js'), index = read('index.html'), claire = read('claire.html');

function load(now = Date.parse('2026-12-07T12:00:00')) {
  const store = {}, sent = [];
  const localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  class FakeDate extends Date { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } }
  const ctx = { window: {}, localStorage, Date: FakeDate, AbortController, setTimeout, clearTimeout, JSON, Math, String, Array, Set, Object };
  let reply = '{"focus":"maths","reason":"Maths homework is owed."}';
  ctx.fetch = async (url, init) => { sent.push({ url, body: JSON.parse(init.body) }); return { ok: true, json: async () => ({ reply }) }; };
  vm.runInNewContext(src, ctx);
  return { P: ctx.window.KDPlanner, sent, store, setReply: r => { reply = r; } };
}

test('asks the backend in plan mode with the desk manual, the brief and the allowed choices', async () => {
  const { P, sent } = load();
  const out = await P.ask('ayan', { today: '2026-12-07', owed: [] }, '{"focus":"maths"}');
  assert.deepEqual(JSON.parse(JSON.stringify(out)), { focus: 'maths', reason: 'Maths homework is owed.' });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].body.purpose, 'plan');
  assert.equal(sent[0].body.character, undefined);
  const text = sent[0].body.messages[0].content;
  assert.match(text, /DESK MANUAL \(Ayan's desk\)/);
  assert.match(text, /BRIEF \(from the desk, as JSON\):\n\{"today":"2026-12-07"/);
  assert.match(text, /Reply with JSON only\.$/);
});

test('an unreadable answer gives null, so the plan stays as it was', async () => {
  const { P, setReply } = load();
  setReply('Sorry, I am busy.'); assert.equal(await P.ask('claire', {}, 'x', { manual: true }), null);
  setReply('[1,2]'); assert.equal(await P.ask('claire', {}, 'x', { manual: true }), null);
  setReply('Here: {"order":["a"],"reason":"Due first."} done'); assert.deepEqual(JSON.parse(JSON.stringify(await P.ask('claire', {}, 'x', { manual: true }))), { order: ['a'], reason: 'Due first.' });
  assert.equal(await P.ask('nobody', {}, 'x', { manual: true }), null);
});

test('automatic asks: at most 6 a day, 20 minutes apart, none when turned off; pressing the button always asks', async () => {
  let t = Date.parse('2026-12-07T12:00:00');
  const { P } = load(t);
  assert.equal(P.allowed('ayan', t), true);
  for (let i = 0; i < 6; i++) { P.note('ayan', t); assert.equal(P.allowed('ayan', t + 60000), false); t += 21 * 60000; }
  assert.equal(P.allowed('ayan', t + 3600000), false, 'six automatic asks is the day\'s limit');
  assert.equal(P.allowed('claire', t), true, 'each desk counts its own');
  P.setOn('claire', false); assert.equal(P.allowed('claire', t), false); assert.equal(P.on('claire'), false);
  const out = await P.ask('claire', {}, 'x', { manual: true }); assert.ok(out, 'a press still asks');
  P.setOn('claire', true); assert.equal(P.on('claire'), true);
});

test('both desks load the Planner after the chat', () => {
  for (const p of [index, claire]) assert.ok(p.indexOf('src="universe/desk-chat.js"') < p.indexOf('src="universe/planner.js"') && p.includes('src="universe/planner.js"'));
});

const fn = (page, start, end) => { const i = page.indexOf(start); assert.ok(i >= 0, start); return page.slice(i, page.indexOf(end, i)); };

test('separate briefings: Ayan\'s brief holds Ayan\'s study and only what Claire shares; nothing about mood, journal, chats or health', () => {
  const brief = fn(index, 'function plannerBrief(v)', 'const FOCI');
  for (const bad of /(mood|journal|chat|health|medic|meds|sleep|checkin|gu\b)/i.exec(brief) || []) assert.fail('Ayan brief mentions ' + bad);
  assert.match(brief, /claire: window\.__kdlShared\?\.\(\) \|\| null/);
  const shared = fn(index, 'window.__kdlShared = () =>', '\n  const');
  assert.match(shared, /P\.perm && P\.perm !== 'none' && P\.ai === true && P\.d === today\(\)/, 'Claire\'s plan only when Claire shares it and separately allows the AI Planner');
  assert.doesNotMatch(shared, /progress|gu|notes|sessions/i);
});

test('separate briefings: Claire\'s brief holds only this desk\'s tasks, routine and goals, plus whether Ayan is at the desk', () => {
  const brief = fn(claire, 'const plannerBrief = why =>', 'let plannerBusy');
  assert.doesNotMatch(brief, /S\.chat|S\.gu|mood|journal|health|DV\.plan|DV\.notes|studying/i);
  assert.match(brief, /ayanAtDesk: !!\(DV && DV\.other && DV\.other\.here\)/);
  assert.equal((brief.match(/DV\./g) || []).length, 2);
});

test('the Planner only makes choices: Ayan\'s focus subject, Claire\'s task order; the schedulers keep the clock', () => {
  const run = fn(index, 'async function runPlanner(why, manual)', 'window.__kgPlanner');
  assert.match(run, /const FOCI|FOCI\.includes\(ans\.focus\)/);
  assert.doesNotMatch(run, /sc\.(plan|wake|shift|switches|weekSize|split|exams)\b/, 'never the plan size, wake time or allowance');
  assert.match(index, /const FOCI = \['maths', 'physics', 'chem', 'auto'\]/);
  const crun = fn(claire, 'async function runPlanner(why, manual)', 'const applyOrder');
  assert.match(crun, /ans\.order\.filter\(id => ids\.has\(id\)\)/, 'only ids of open tasks');
  assert.match(crun, /C\.keep\(S, Object\.assign\(\{ d: ymd\(\) \}, C\.planDay\(S, nowMin\(\), \{ order \}\)\), 'Planner: ' \+ r, true\)/);
  assert.match(crun, /if \(S\.lock\)/);
  assert.match(crun, /!tp\.auto \|\| \/\^Ayan\/\.test/, 'a plan made by hand or ordered by Ayan stays');
});

test('Undo on Ayan\'s desk restores the earlier focus; Step back on Claire\'s stops automatic asks for the day', () => {
  const undo = fn(index, 'kgdplannerundo:', '\n');
  assert.match(undo, /if \(p\.was === 'auto'\) delete sc\.focus\[d\]; else sc\.focus\[d\] = p\.was; p\.undone = true;/);
  assert.match(index, /!manual && \(!P\.on\('ayan'\) \|\| \(mine && mine\.undone\)\)/);
  assert.match(claire, /if \(wasP\) S\.plannerUndone = ymd\(\)/);
});

test('it runs on the first look at a day, after automatic re-plans, and from a button', () => {
  assert.match(index, /window\.__kgPlanner\?\.\('Ayan was ' \+ dur\(behind\)/);
  assert.match(index, /data-a="kgdplanner">🧭 Ask the Planner/);
  assert.match(claire, /runPlanner\('a block slipped past, so the rest moved later'\)/);
  assert.match(claire, /data-a="planner">🧭 Ask the Planner/);
  for (const p of [index, claire]) assert.match(p, /runPlanner\('the first look at today'\)/);
});

test('no pronouns for Claire in the Planner\'s text', () => {
  const texts = [src.slice(src.indexOf('claire: `'), src.indexOf('`', src.indexOf('claire: `') + 9)), fn(claire, '// ---- the Planner', 'const applyOrder'), fn(claire, '<h3>Your goals</h3>', '<h3>The week</h3>')];
  for (const t of texts) assert.doesNotMatch(t, /\b(she|her|hers|herself)\b/i);
});

test('button presses are unlimited and never use up the 6 automatic asks', async () => {
  const { P, sent } = load();
  for (let i = 0; i < 20; i++) assert.ok(await P.ask('ayan', {}, 'x', { manual: true }));
  assert.equal(sent.length, 20);
  assert.equal(P.allowed('ayan'), true, 'automatic asks are still all available');
  assert.equal(P.MAX_AUTO, 6);
});

test('the writing table\'s Change today has the Planner: its line at the top and its button next to Iroha\'s', () => {
  const ctl = fn(index, 'window.__kgTableCtl = () => {', '\n  };');
  assert.match(ctl, /plannerHTML\(view\(\), 'data-tq'\)/);
  assert.match(ctl, /b\('kgdtalk', null, '💬 Talk to Iroha'\)\}\$\{b\('kgdplanner', null, '🧭 Ask the Planner'/);
  assert.match(index, /\$\{at\}="kgdplannerundo"/);
});

test('the button reports on the writing table too: asking, kept, or could not answer, and the table redraws', () => {
  const ayan = read('index.html');
  assert.match(ayan, /const plannerTell = m => \{ window\.__kgPlannerNote = m \|\| ''; window\.HabitDesk\?\.refresh\?\.\(\); window\.DeskStore\?\.setState\?\.\(\{ habitRevision: Date\.now\(\) \}\);/);
  assert.match(ayan, /plannerTell\('Asking the Planner… \(up to half a minute\)'\)/);
  assert.match(ayan, /plannerTell\('The Planner couldn.{1,2}t answer just now \(offline or busy\)/);
  assert.match(ayan, /if \(ans\.focus === was\) \{ save\(\); plannerTell\(''\);/, 'a kept focus redraws the table');
  assert.match(ayan, /const p = \(S\(\)\.planner \|\| \{\}\)\[v\.d\]; if \(!p\) return nt;/);
});
