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
  for (const w of ["if (SM && k === 'kg-lab-v1') { v = SM.lab(localStorage.getItem(k), v, since, sync().ids); if (SM.idsOf) setSync({ ids: SM.idsOf(v) }); } else if (SM && k === 'kg-cult-v1') v = SM.cult(localStorage.getItem(k), v); } catch (e) { v = rem.storage[k]; }",
    'Reviews done on this device since the last sync are kept and merged in.']) assert.ok(html.includes(w), w);
});
