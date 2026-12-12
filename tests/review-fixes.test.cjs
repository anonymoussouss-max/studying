'use strict';
// Fixes from the 100-run review (12 Dec 2026). Synthetic data only.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const script = id => html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)<\\/script>`))[1];

// a Date that behaves as if the machine were in a fixed time zone (minutes east of UTC), so the test does not depend on the machine
function zonedDate(offMin) {
  const RD = Date;
  function D(...a) { if (!(this instanceof D)) return new RD().toString(); const t = a.length === 0 ? RD.now() : a.length === 1 ? (typeof a[0] === 'string' && !/[zZ]|[+-]\d\d:\d\d$/.test(a[0]) && /T/.test(a[0]) ? RD.parse(a[0] + 'Z') - offMin * 60000 : new RD(a[0]).getTime()) : RD.UTC(...a) - offMin * 60000; this.t = t; }
  const L = t => new RD(t + offMin * 60000);
  Object.assign(D.prototype, { getTime() { return this.t; }, valueOf() { return this.t; }, getHours() { return L(this.t).getUTCHours(); }, getMinutes() { return L(this.t).getUTCMinutes(); }, getDate() { return L(this.t).getUTCDate(); }, getMonth() { return L(this.t).getUTCMonth(); }, getFullYear() { return L(this.t).getUTCFullYear(); }, getDay() { return L(this.t).getUTCDay(); },
    setDate(n) { const l = L(this.t); l.setUTCDate(n); this.t = l.getTime() - offMin * 60000; return this.t; }, toISOString() { return new RD(this.t).toISOString(); } });
  D.now = () => RD.now(); D.parse = RD.parse; D.UTC = RD.UTC; return D;
}
const merge = D => { const w = {}; vm.runInNewContext(script('kg-sync-merge'), { window: w, JSON, Object, Array, String, Number, Date: D || Date, Map, Set, console, parseInt, isNaN }); return w.KgSyncMerge; };
const J = JSON.stringify;

test('sync merge: a timestamp is read as the local study day (4 AM cutoff), not the UTC date', () => {
  const ist = merge(zonedDate(330)), utc = merge(zonedDate(0));
  // 13 Dec, 04:30 in India is still 12 Dec in UTC, but it is the study day of the 13th
  assert.strictEqual(ist.dayOf(Date.parse('2026-12-12T23:00:00Z')), '2026-12-13');
  // 13 Dec, 02:00 in UTC (before 4 AM) belongs to the study day of the 12th
  assert.strictEqual(utc.dayOf(Date.parse('2026-12-13T02:00:00Z')), '2026-12-12');
  assert.strictEqual(utc.dayOf('2026-12-10'), '2026-12-10', 'day strings pass through');
});

test('sync merge: a card made on this device since the last sync survives Load even though cards carry no made date', () => {
  const SM = merge(zonedDate(330)), now = Date.parse('2026-12-16T06:00:00Z');
  const id = now.toString(36) + 'abcde'; // how M.uid() names a new card
  const loc = { cards: [{ id, ch: '', q: 'new here', a: 'a', st: 0, due: '2026-12-17', n: 0 }, { id: 'cdold', q: 'deleted on the other device', made: '2026-11-01', due: '2026-12-01' }] };
  const rem = { cards: [] };
  const m = JSON.parse(SM.lab(J(loc), J(rem), '2026-12-16'));
  assert.deepStrictEqual(m.cards.map(c => c.id), [id], 'the new card is kept; the old one deleted there stays deleted');
  // an item with no date and no time in its id is kept rather than lost
  const m2 = JSON.parse(SM.lab(J({ cards: [{ id: 'zz', q: 'x' }] }), J(rem), '2026-12-16'));
  assert.deepStrictEqual(m2.cards.map(c => c.id), ['zz']);
});

test('vitality revival: evidence stamped after midnight counts for the local study day', () => {
  const src = script('kg-revsync-script');
  assert.ok(!/new Date\(e\.at\)\.toISOString\(\)\.slice\(0, 10\) === d/.test(src), 'revived() no longer compares the UTC date of the evidence time with the study day');
  assert.ok(/kgLocalDay\(e\.at, true\) === d/.test(src));
});

test('course library: the catalogue re-check is its own function, not the grading re-check (which needs a course)', () => {
  assert.ok(/async function recheckLib\(\)/.test(html), 'the library re-check has its own name');
  assert.ok(html.includes('else setTimeout(recheckLib, 0);'), 'the courses page calls the library re-check');
  assert.strictEqual((html.match(/async function recheck\(/g) || []).length, 1, 'only one function is called recheck');
});

test('dates shown from timestamps use the local day helper', () => {
  const local = script('kg-local-day');
  const w = {}; vm.runInNewContext(local, { window: w, Date: zonedDate(330) });
  assert.strictEqual(w.kgLocalDay(Date.parse('2026-12-12T20:00:00Z')), '2026-12-13', '1:30 AM in India shows the calendar date');
  assert.strictEqual(w.kgLocalDay(Date.parse('2026-12-12T20:00:00Z'), true), '2026-12-12', 'with the study-day flag, before 4 AM is the previous study day');
  for (const bad of ['new Date(s.result.at).toISOString().slice(0, 10)', "new Date(t).toISOString().slice(0, 10) + ')'", 'new Date(g.retention.at).toISOString().slice(0, 10)', 'new Date(p.at).toISOString().slice(0, 10)', 'new Date(g.synth.at).toISOString().slice(0, 10)', 'new Date(g.ret.at).toISOString().slice(0, 10)', 'new Date(opens).toISOString().slice(0, 10)', 'day = t => new Date(t).toISOString().slice(0, 10)'])
    assert.ok(!html.includes(bad), 'still UTC: ' + bad);
});

test('chapter accuracy: a first wrong answer shows 0%, not NaN%', () => {
  const line = html.split('\n').find(l => l.includes('const acc = id =>'));
  const L = { ch: { x: { a: 1 } } }; const acc = new Function('L', 'return ' + line.trim().replace(/^const acc = /, '').replace(/;$/, ''))(L);
  assert.strictEqual(acc('x'), 0); L.ch.x = { a: 2, k: 1 }; assert.strictEqual(acc('x'), 50); assert.strictEqual(acc('none'), null);
});

test('phones: Study pages use the full width (the docked 46 px rail is for wide screens)', () => {
  const css = html.slice(html.indexOf('@media(max-width:720px){\n  :root{--kv-r:30px/38px}'), html.indexOf('@media(max-width:720px){\n  :root{--kv-r:30px/38px}') + 2000);
  assert.ok(css.includes('body.kv-on.kg-docked #kg-main{margin-top:108px!important;margin-bottom:40px!important;padding-inline:8px}'), 'the docked rule is overridden on phones');
});

test('sync Load reads the cloud copy fresh, not a copy remembered from an earlier check', () => {
  const pull = html.slice(html.indexOf('  async function pull() {'), html.indexOf('  async function checkRemote() {'));
  assert.ok(!/const rem = remote \|\| await fetchRemote\(\)/.test(pull), 'a remembered copy would hide anything the other device saved since');
  assert.match(pull, /rem = await fetchRemote\(\)/, 'Load asks the cloud first');
  assert.match(pull, /catch \(e\) \{ rem = remote;/, 'offline, the remembered copy is still offered');
});

test('a question card drawn before the later scripts load still has its answer and key text', () => {
  const study = script('kg-study-script');
  assert.ok(study.indexOf('M.yourText = ') > -1 && study.indexOf('M.yourText = ') < study.indexOf('function qCard('), 'yourText is defined with qCard');
  assert.ok(study.indexOf('M.keyText = ') > -1 && study.indexOf('M.keyText = ') < study.indexOf('function qCard('), 'keyText is defined with qCard');
  const M = {}; new Function('M', study.slice(study.indexOf("  const L4 = 'ABCD';"), study.indexOf('  function qCard(')))(M);
  assert.strictEqual(M.yourText({ type: 'mcq', x: '2' }), 'C'); assert.strictEqual(M.keyText({ type: 'multi', a: [0, 3] }), 'A, D'); assert.strictEqual(M.yourText({}), '—');
});

test('Load from cloud and the habit backup restore are not undone by the page saving on its way out', () => {
  const pull = html.slice(html.indexOf('  async function pull() {'), html.indexOf('  async function checkRemote() {'));
  const guard = pull.indexOf('Storage.prototype.setItem = function (k, v) { if (this === localStorage && KEYS.includes(k)) return;');
  assert.ok(guard > -1 && guard < pull.indexOf('location.reload()'), 'synced keys are frozen before the reload (an open study flow saves L on beforeunload)');
  const hab = html.slice(html.indexOf("status.textContent='Backup restored. Reloading your desk…';"), html.indexOf("status.textContent='Backup restored. Reloading your desk…';") + 400);
  assert.ok(hab.indexOf('backupKeys.includes(k)') > -1 && hab.indexOf('backupKeys.includes(k)') < hab.indexOf('location.reload()'));
  // the guard itself: synced keys are ignored, others still written
  const store = {}, proto = { setItem(k, v) { store[k] = v; } }, ls = Object.create(proto), KEYS = ['kg-lab-v1'];
  const orig = proto.setItem; proto.setItem = function (k, v) { if (this === ls && KEYS.includes(k)) return; return orig.call(this, k, v); };
  ls.setItem('kg-lab-v1', 'stale'); ls.setItem('other', 'x'); assert.deepStrictEqual(store, { other: 'x' });
});

test('a damaged side record no longer makes the whole backup unrestorable', () => {
  const src = html.slice(html.indexOf('  async function buildFull() {'), html.indexOf('  async function fullBackup() {'));
  assert.match(src, /if \(k !== 'kg-lab-v1' && REC\.includes\(k\) && recBad\(\{ \[k\]: v \}, false\)\) damaged\[k\] = v; else data\[k\] = v;/, 'damaged records go to "damaged", not into the records');
  assert.match(src, /Object\.keys\(damaged\)\.length \? \{ damaged \} : \{\}/, 'the damaged text is kept in the file');
  // recBad itself: a damaged quarters record is what used to refuse the whole restore
  const recSrc = html.slice(html.indexOf("  const REC = ['kg-lab-v1'"), html.indexOf('  const lnotesBad'));
  const recBad = new Function(recSrc + '; return recBad;')();
  assert.strictEqual(recBad({ 'kg-lab-v1': '{}', 'kg-quarters-v1': '{broken' }, true), 'kg-quarters-v1');
  assert.strictEqual(recBad({ 'kg-lab-v1': '{}' }, true), '', 'without the damaged record the backup restores');
});

test('sync: something deleted here since the last sync stays deleted after Load, unless the other device changed it since', () => {
  const w = {}; vm.runInNewContext(script('kg-sync-merge'), { window: w, JSON, Object, Array, String, Number, Date, Map, Set });
  const SM = w.KgSyncMerge, J = JSON.stringify;
  const atSync = { lectures: [{ id: 'l1', lastGraded: '2026-12-08' }, { id: 'l2', lastGraded: '2026-12-08' }, { id: 'l3', lastGraded: '2026-12-08' }], cards: [{ id: 'c1' }, { id: 'c2' }] };
  const last = SM.idsOf(J(atSync));
  const loc = { lectures: [{ id: 'l1', lastGraded: '2026-12-08' }], cards: [{ id: 'c1' }] }; // l2, l3 and c2 deleted here
  const rem = { lectures: [{ id: 'l1', lastGraded: '2026-12-08' }, { id: 'l2', lastGraded: '2026-12-08' }, { id: 'l3', lastGraded: '2026-12-11' }, { id: 'l4', lastGraded: '2026-12-11' }], cards: [{ id: 'c1' }, { id: 'c2' }] };
  const m = JSON.parse(SM.lab(J(loc), J(rem), '2026-12-10', last));
  assert.deepStrictEqual(m.lectures.map(x => x.id), ['l1', 'l3', 'l4'], 'l2 stays deleted; l3 was reviewed on the other device after the sync, so it comes back; l4 is new there');
  assert.deepStrictEqual(m.cards.map(x => x.id), ['c1'], 'a deleted card stays deleted');
  // without a record of the last sync (first sync after this update), nothing is dropped: the old behaviour
  assert.deepStrictEqual(JSON.parse(SM.lab(J(loc), J(rem), '2026-12-10')).lectures.map(x => x.id), ['l1', 'l2', 'l3', 'l4']);
  const pull = html.slice(html.indexOf('  async function pull() {'), html.indexOf('  async function checkRemote() {'));
  assert.ok(pull.includes('SM.lab(localStorage.getItem(k), v, since, sync().ids)') && pull.includes('setSync({ ids: SM.idsOf(v) })'), 'Load passes and then updates the record of ids');
  assert.ok(html.includes("ids: window.KgSyncMerge && window.KgSyncMerge.idsOf ? window.KgSyncMerge.idsOf(localStorage.getItem('kg-lab-v1')) : undefined"), 'Save records the ids it sent');
});
