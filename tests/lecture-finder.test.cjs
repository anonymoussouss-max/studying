// Lecture scroll, tidy lecture names and the chat timeline (12 Dec 2026). Synthetic lecture names only.
// Run: node --test tests/lecture-finder.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const F = (() => { const src = html.match(/<script id="kg-lecfind-script">([\s\S]*?)<\/script>/)[1]; const ctx = { window: {} }; vm.runInNewContext(src, ctx); return ctx.window.KgLecFind; })();
const items = [
  ['a', 'Chemistry · Basic Concepts - lecture 9'], ['b', 'Chemistry · Basic concepts, lecture 9'], ['c', 'Physics · Kinematics lecture 10'],
  ['d', 'Chemistry · Basic Concepts lecture 7'], ['e', 'Maths · Basic Mathematics · Maths lec 21 BMS'], ['f', 'Physics · Kinematics Lec 9'],
  ['g', 'Chemistry · Basic Concepts · lecture 8 of 21'], ['h', 'Maths · Basic Mathematics · BMS Lec 19'], ['i', 'Physics · Kinematics 1D · MISL Lec 8']
].map(([id, title]) => ({ id, title, no: F.lecNo(title) }));
const ids = q => F.search(items, q).map(x => x.id);

test('a lecture name drops a repeated subject and a dangling separator', () => {
  assert.strictEqual(F.clean(['Chemistry', '', 'Chemistry · Basic Concepts · lecture 8 of 21 ·']), 'Chemistry · Basic Concepts · lecture 8 of 21');
  assert.strictEqual(F.clean(['Maths', 'Basic Mathematics', 'Basic Mathematics · Maths lec 21 BMS']), 'Maths · Basic Mathematics · Maths lec 21 BMS');
  assert.strictEqual(F.clean(['Physics', '', 'Kinematics - ']), 'Physics · Kinematics');
  assert.strictEqual(F.clean(['Maths', '', '']), 'Maths');
});

test('lecture numbers are read from the usual ways of writing them', () => {
  for (const [t, n] of [['Basic Concepts - lecture 9', 9], ['Maths lec 21 BMS', 21], ['MISL Lec 8', 8], ['L7 vectors', 7], ['lecture 8 of 21', 8], ['Logarithm inequalities', null]]) assert.strictEqual(F.lecNo(t), n, t);
});

test('search needs every word, finds subjects by their short names, and a number only matches the whole lecture number', () => {
  assert.deepStrictEqual(ids('chem lec 9'), ['a', 'b']);
  assert.deepStrictEqual(ids('lec9 chem'), ['a', 'b']);
  assert.deepStrictEqual(ids('9').slice(0, 3).sort(), ['a', 'b', 'f']);
  assert.ok(!ids('9').includes('h'), '9 never finds lecture 19');
  assert.deepStrictEqual(ids('bms 21'), ['e']);
  assert.deepStrictEqual(ids('phy l8'), ['i']);
  assert.deepStrictEqual(ids('kinematics 10'), ['c']);
  assert.deepStrictEqual(ids('organic'), []);
  assert.strictEqual(ids('').length, items.length);
  assert.deepStrictEqual(F.search([{ id: 'x', title: 'Maths · Limits', extra: 'squeeze theorem sandwich' }], 'sandwich').map(x => x.id), ['x'], 'words from your notes count');
});

test('the same lecture logged twice is flagged, different chapters with the same number are not', () => {
  const t = F.twins([{ id: 'a', subj: 'Chemistry', no: 9, group: 'Basic Concepts' }, { id: 'b', subj: 'Chemistry', no: 9, group: 'Basic concepts' }, { id: 'c', subj: 'Physics', no: 9, group: 'Kinematics' }, { id: 'd', subj: 'Physics', no: 9, group: 'Vectors' }]);
  assert.deepStrictEqual([...t].sort(), ['a', 'b']);
});

test('lectures sort by chapter, then lecture number', () => {
  const a = [{ group: 'Kinematics', no: 10 }, { group: 'Basic Concepts', no: 9 }, { group: 'Kinematics', no: 2 }].sort(F.order);
  assert.deepStrictEqual(a.map(x => x.group + x.no), ['Basic Concepts9', 'Kinematics2', 'Kinematics10']);
});

test('the lecture scroll: search, subject chips, notes without a session, missed lectures, and picking for a guided session', () => {
  assert.match(html, /M\.lecPicker = \(opt = \{\}\) =>/);
  assert.match(html, /data-lp="edit"/, 'notes can be added to any lecture from the scroll');
  assert.match(html, /data-lpf="add"/, 'notes for a missed lecture');
  assert.match(html, /Put it on the spaced revision schedule/, 'whether it is scheduled is your choice');
  assert.doesNotMatch(html.match(/<form class="kg-lp-add"[\s\S]*?<\/form>/)[0], /minlength/, 'no minimum length for missed-lecture notes');
  assert.match(html, /notesOnly: true/);
  assert.match(html, /data-a="flowlecpick"/, 'the guided session picks its lecture from the scroll');
  assert.match(html, /<select name="lec" hidden/, 'the old long dropdown is hidden; it only carries the value');
});

test('typing dots in the chat panel never sit on the name, and the "..." text stays hidden', () => {
  assert.match(html, /#kg-dock#kg-dock \.ame-msg\.kg-typing\{color:transparent!important;font-size:0!important/);
  assert.match(html, /#kg-dock \.ame-msg\.kg-typing::after\{position:static;display:block/);
});

test('a message never jumps to the top of the one chat: it keeps its place after the message before it', () => {
  assert.match(html, /if \(t\) \{ t = Math\.max\(t, hi\); hi = t; \} else if \(hi\) t = hi;/);
  assert.match(html, /📄\[\^:\\n\]\{0,200\}:/, 'your line with a file label still finds its saved time');
  assert.match(html, /if \(!info\.t && booted\)/, 'a line shown after the page loaded gets the time it appeared');
});

test('the classroom card says which question is open, or how many are answered', () => {
  assert.match(html, /\$\{open \? `Question \$\{Math\.min\(ws\.plan, done \+ 1\)\} of \$\{ws\.plan\} · \$\{done\} answered \(\$\{pct\}%\)` : `\$\{done\} of \$\{ws\.plan\} answered \(\$\{pct\}%\)`\}/);
});
