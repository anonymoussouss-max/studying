const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// 8 Dec 2026: "read after 10-15 pages" could not reach the Lec 19 notes (Document E), and a scan sent in chat only ever sent page 1.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const a = html.indexOf('  const pdfRef = t => {'), b = html.indexOf('  /* /pdf-ref */');
const window = {}, PDF_SEND = 3;
eval(html.slice(a, b));
const ref = window.__kgPdfRef, pick = window.__kgPdfPick;
const P = (k, name, from, to) => ({ text: `[Document ${k}: ${name}]\n[page ${from}] ...`, from, to });
const parts = [P('A', 'Basic Mathematics 17 Class Notes.pdf', 1, 6), P('A', 'Basic Mathematics 17 Class Notes.pdf', 7, 14),
  P('E', 'Basic Mathematics 19 Class Notes.pdf', 1, 5), P('E', 'Basic Mathematics 19 Class Notes.pdf', 6, 11), P('E', 'Basic Mathematics 19 Class Notes.pdf', 12, 18), P('E', 'Basic Mathematics 19 Class Notes.pdf', 19, 25)];

test('page and document references are read from what I typed', () => {
  assert.deepStrictEqual(ref('read after 10-15 pages as the first few are not necessary'), { doc: null, lec: null, from: 10, to: 9999 });
  assert.deepStrictEqual(ref('pages 10-12'), { doc: null, lec: null, from: 10, to: 12 });
  assert.deepStrictEqual(ref('ask from Document E, p. 14'), { doc: 'E', lec: null, from: 14, to: 14 });
  assert.deepStrictEqual(ref('the lec 19 notes'), { doc: null, lec: '19', from: 0, to: 0 });
  assert.deepStrictEqual(ref('continue pls'), { doc: null, lec: null, from: 0, to: 0 });
});

test('named pages and lectures pick the parts sent, within the right document', () => {
  assert.deepStrictEqual(pick(parts, { doc: null, lec: '19', from: 10, to: 9999 }), [3, 4, 5], 'Lec 19 after page 10');
  assert.deepStrictEqual(pick(parts, { doc: 'A', lec: null, from: 8, to: 8 }), [1]);
  assert.deepStrictEqual(pick(parts, { doc: null, lec: '19', from: 0, to: 0 }), [2, 3, 4]);
  assert.strictEqual(pick(parts, { doc: null, lec: null, from: 0, to: 0 }), null, 'nothing named: the usual choice');
  assert.match(html, /if \(ref\.from && !ref\.doc && !ref\.lec && prev\) \{ const pr = pdfRef\(prev\);/, 'a page range alone keeps the lecture from my last message');
});

test('a scanned PDF sent in chat goes as the pages named, up to 3, not always page 1', () => {
  assert.match(html, /const want = pdfRef\(iinput\.value\)/);
  assert.match(html, /imgs\.length === 1 \? imgs\[0\] : imgs/);
  assert.doesNotMatch(html, /I can only read one page as a picture/);
});

test('in a review block, the lecture being tested sends its own document\'s pages, in turn (Lec 19 never reached Iroha)', () => {
  assert.match(html, /window\.__kgPdfFocusDoc = \(\) => \{/);
  assert.match(html, /ws\.pdf\.docs\.filter\(d => d\.status === 'readable' && titles\.has\(d\.lec\)\)\.map\(d => d\.k\)/);
  const at = s => html.indexOf(s);
  assert.ok(at('if (named) pick = named;') < at('else if (fidx.length) {') && at('else if (fidx.length) {') < at('else if (ftop >= Math.min(2, fw.length)'), 'named pages, then a topic, then the tested lecture, then the rest');
  assert.match(html, /ipdf\.fnext\[key\] = \(at \+ PDF_SEND\) % fidx\.length;/, '"continue" moves on through that document');
});

test('doubt review: physics notation and plain English are not page or document references', () => {
  assert.deepStrictEqual(ref('if p1 = 2 atm, find p2'), { doc: null, lec: null, from: 0, to: 0 });
  assert.deepStrictEqual(ref('A document says the rate doubles'), { doc: null, lec: null, from: 0, to: 0 });
  assert.deepStrictEqual(ref('see p. 30'), { doc: null, lec: null, from: 30, to: 30 });
  assert.deepStrictEqual(ref('pp. 4-6 of Document B'), { doc: 'B', lec: null, from: 4, to: 6 });
});

test('doubt review: an answer keeps the PDF parts in use; only a topic question or a short "next" moves them', () => {
  const src = html.slice(html.indexOf('  const asksTopic = q =>'), html.indexOf('  function pdfParts(question, prev) {'));
  const QUIZ_RE = /\b(quiz|next|another|ask me|test me|drill|more questions?|new question|go on|continue)\b/i;
  const make = w => new Function('QUIZ_RE', 'window', src + '; return { asksTopic, wantsNext };')(QUIZ_RE, w);
  const f = make({});
  // round 2: "next" must lead the message, a "?" answer inside a review block stays put, "state..." is an answer
  assert.strictEqual(f.wantsNext('ok, next'), true);
  assert.strictEqual(f.wantsNext('I would continue with Hess'), false);
  assert.strictEqual(f.asksTopic('State function, since dU is exact'), false);
  assert.strictEqual(make({ KgIroha: { ws: () => ({}) } }).asksTopic('Is it W = nRT ln(V2/V1)?'), false);
  assert.strictEqual(f.asksTopic('is entropy a state function?'), true, 'outside a block a question still moves the parts');
  assert.deepStrictEqual(ref('read pages 12'), { doc: null, lec: null, from: 12, to: 12 });
  assert.strictEqual(ref('doc b').doc, 'B');
  assert.strictEqual(f.asksTopic('I think energy is conserved because friction is zero'), false);
  assert.strictEqual(f.asksTopic('why is entropy a state function?'), true);
  assert.strictEqual(f.asksTopic('quiz me on entropy'), true);
  assert.strictEqual(f.wantsNext('continue pls'), true);
  assert.strictEqual(f.wantsNext('the next step is to continue integrating by parts until the power of x drops to zero'), false);
  assert.match(html, /else if \(top >= 2 && asksTopic\(question\)\) pick = scored\.slice\(\)/);
  assert.match(html, /else if \(Array\.isArray\(image\) && image\.strips\)/, 'scanned pages are not called strips of one picture');
  assert.match(html, /const pw = words \? "\[page " \+ n \+ "\] " \+ words : "";/, 'a PDF sent in chat marks its pages');
});
