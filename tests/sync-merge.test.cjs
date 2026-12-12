'use strict';
// Phase 8 (12 Dec 2026): loading the other device's copy keeps this device's reviews. Synthetic data only.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script id="kg-sync-merge">([\s\S]*?)<\/script>/)[1], w = {};
vm.runInNewContext(src, { window: w, JSON, Object, Array, String, Number, Date, Map, Set, console });
const SM = w.KgSyncMerge, J = JSON.stringify, ids = a => a.map(x => x.id + (x.due ? '@' + x.due : x.next ? '@' + x.next : '')).join();

test('lab merge: the later review wins per item, new local items since the last sync are added, old local-only items stay deleted, logs are joined', () => {
  const rem = { theme: 'remote', lectures: [{ id: 'l1', lastGraded: '2026-12-10', due: '2026-12-13' }, { id: 'l2', lastGraded: '2026-12-11', due: '2026-12-14' }],
    skills: [{ id: 's1', lastTested: '2026-12-11', next: '2026-12-15', att: { t: 200 } }, { id: 's2', lastTested: '2026-12-11', next: '2026-12-16', att: { t: 500 } }],
    attempts: [{ id: 'a1', seen: '2026-12-09', due: '2026-12-10' }], cards: [], log: [{ d: '2026-12-11', att: 'x1', sk: 's1' }], flowLog: [{ id: 'f1', d: '2026-12-11' }] };
  const loc = { theme: 'local', lectures: [{ id: 'l1', lastGraded: '2026-12-12', due: '2026-12-19' }, { id: 'l2', lastGraded: '2026-12-09', due: '2026-12-12' }, { id: 'l3', made: '2026-12-12', due: '2026-12-15' }, { id: 'l4', made: '2026-12-01', due: '2026-12-02' }],
    skills: [{ id: 's1', lastTested: '2026-12-11', next: '2026-12-20', att: { t: 300 } }, { id: 's2', lastTested: '2026-12-11', next: '2026-12-12', att: { t: 400 } }],
    attempts: [{ id: 'a1', seen: '2026-12-12', due: '2026-12-13' }, { id: 'a2', d: '2026-12-12', due: '2026-12-13', src: 'resolve' }], cards: [{ id: 'c1', made: '2026-11-01', due: '2026-12-01' }],
    log: [{ d: '2026-12-11', att: 'x1', sk: 's1' }, { d: '2026-12-12', att: 'x2', sk: 's2' }, { d: '2026-12-05', att: 'x0' }], flowLog: [{ id: 'f1', d: '2026-12-11' }, { id: 'f2', d: '2026-12-12' }] };
  const m = JSON.parse(SM.lab(J(loc), J(rem), '2026-12-11'));
  assert.strictEqual(m.theme, 'remote', 'everything that is not a review result comes from the loaded copy');
  assert.strictEqual(ids(m.lectures), 'l1@2026-12-19,l2@2026-12-14,l3@2026-12-15', 'l1 reviewed here later wins; l2 reviewed there later stays; l3 made here since the sync is added; l4 is old and was deleted there');
  assert.strictEqual(ids(m.skills), 's1@2026-12-20,s2@2026-12-16', 'same day: the later attempt time wins');
  assert.strictEqual(ids(m.attempts), 'a1@2026-12-13,a2@2026-12-13'); assert.strictEqual(ids(m.cards), '', 'an old local-only card stays deleted');
  assert.strictEqual(m.log.map(e => e.att).join(), 'x1,x2'); assert.strictEqual(m.flowLog.map(e => e.id).join(), 'f1,f2');
  assert.strictEqual(SM.lab('not json', J(rem), ''), J(rem), 'a broken local copy never blocks loading');
});

test('cult merge: evidence is joined by id, and evidence removed on either device stays removed', () => {
  const rem = { skills: { g: { status: 'approved' } }, ev: [{ id: 'e1' }, { id: 'e2' }], log: [{ at: 1, op: 'evidence-removed', id: 'e9' }] };
  const loc = { skills: {}, ev: [{ id: 'e1' }, { id: 'e3' }, { id: 'e9' }], log: [{ at: 2, op: 'evidence-removed', id: 'e2' }] };
  const m = JSON.parse(SM.cult(J(loc), J(rem)));
  assert.strictEqual(m.ev.map(e => e.id).join(), 'e1,e3'); assert.strictEqual(m.log.length, 2); assert.ok(m.skills.g, 'approved lists come from the loaded copy');
});

test('wiring: loading merges the study record and cultivation, replaces the rest, and says so', () => {
  for (const w of ["if (SM && k === 'kg-lab-v1') { v = SM.lab(localStorage.getItem(k), v, since, sync().ids); if (SM.idsOf) setSync({ ids: SM.idsOf(v) }); } else if (SM && k === 'kg-cult-v1') v = SM.cult(localStorage.getItem(k), v);",
    "else if (SM && SM.habit && k === 'ame-habit-v1') v = SM.habit(localStorage.getItem(k), v, sync().pulled || 0); else if (SM && SM.desk && k === 'desk-needy-v1') v = SM.desk(localStorage.getItem(k), v, since); } catch (e) { v = rem.storage[k]; }",
    'Reviews done on this device since the last sync are kept and merged in.']) assert.ok(html.includes(w), w);
});

test('(13 Dec 2026) habit merge: desk sessions, misses and rest days logged here since the last sync survive loading the other copy', () => {
  const since = new Date(2026, 11, 12, 10, 0).getTime();
  const rem = { version: 1, sessions: [{ id: 'r1', date: '2026-12-12', endedAt: since + 5e5, minutes: 30 }], mistakes: [{ id: 'm1', created: '2026-12-10' }], rests: ['2026-12-06'], active: null, settings: { theme: 'remote' } };
  const loc = { version: 1, sessions: [{ id: 'old', date: '2026-12-01', endedAt: since - 9e8, minutes: 40 }, { id: 'r1', date: '2026-12-12', endedAt: since + 5e5, minutes: 30 }, { id: 'l1', date: '2026-12-12', endedAt: since + 9e5, minutes: 50 }],
    mistakes: [{ id: 'm2', created: '2026-12-12' }, { id: 'm0', created: '2026-12-01' }], rests: ['2026-12-13', '2026-11-29'], active: { id: 'run', running: true }, settings: { theme: 'local' } };
  const out = JSON.parse(SM.habit(J(loc), J(rem), since));
  assert.strictEqual(out.sessions.map(x => x.id).join(), 'r1,l1', 'a session logged here after the last sync is kept; one from before it (deleted on the other device) is not brought back');
  assert.strictEqual(out.mistakes.map(x => x.id).join(), 'm1,m2'); assert.strictEqual(out.rests.join(), '2026-12-06,2026-12-13');
  assert.strictEqual(out.active.id, 'run', 'a timer running on this device keeps running'); assert.strictEqual(out.settings.theme, 'remote');
  assert.strictEqual(SM.habit('not json', J(rem), since), J(rem));
  assert.strictEqual(JSON.parse(SM.habit(J(loc), J(rem), 0)).sessions.map(x => x.id).join(), 'r1,old,l1', 'never loaded here yet: nothing only here is lost');
  assert.ok(html.includes("v = SM.habit(localStorage.getItem(k), v, sync().pulled || 0);") && html.includes('setSync({ ts: rem.ts, fp: fingerprint(), pulled: Date.now() }); // this device'), 'the base is the last load, not the last save (a save can be overwritten)');
});
test('(13 Dec 2026) day-plan merge: a block ticked on either device stays ticked for days since the last sync', () => {
  const rem = { days: { '2026-12-11': { completed: { maths: 150 } }, '2026-12-12': { completed: { maths: 60 }, note: 'r' } }, sound: true };
  const loc = { days: { '2026-12-10': { completed: { chem: 10 } }, '2026-12-12': { completed: { maths: 150, physics: 90 }, note: 'l' }, '2026-12-13': { completed: { chem: 30 } } } };
  const out = JSON.parse(SM.desk(J(loc), J(rem), '2026-12-11'));
  assert.deepStrictEqual(out.days['2026-12-12'].completed, { maths: 150, physics: 90 }); assert.strictEqual(out.days['2026-12-12'].note, 'r');
  assert.ok(out.days['2026-12-13'] && !out.days['2026-12-10'], 'only days since the last sync come from here'); assert.strictEqual(out.sound, true);
});
test('(13 Dec 2026) saving refuses to overwrite a cloud copy this device has not seen, even an older-stamped one from a save at the same moment', () => {
  for (const w of ["if (rem && rem.ts !== (sync().ts || 0) && rem.device !== device() && !force) { remote = rem; syncMsg = 'Your other device saved newer data. Load it here first.'; return; }",
    'setTimeout(checkRemote, 5000);', "if (rem && rem.ts !== (sync().ts || 0) && rem.device !== device()) { remote = rem; M.render(); }"]) assert.ok(html.includes(w), w);
  assert.ok(!html.includes('rem.ts > (sync().ts || 0)'), 'no "newer than" comparison is left: a clock that runs ahead must not win');
});
