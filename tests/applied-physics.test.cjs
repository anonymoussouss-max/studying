// Applied Physics answer bank (exam Tue 1 Dec 2026) and its desk card. Run: node --test tests/applied-physics.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'applied-physics.html'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');

test('the answer bank has every question once, with a hook line, and every link lands on a question', () => {
  const ids = [...page.matchAll(/<details class="q" id="(q[\d-]+)"/g)].map(m => m[1]);
  assert.strictEqual(ids.length, 51);
  assert.strictEqual(new Set(ids).size, ids.length);
  for (const [, href] of page.matchAll(/href="#(q[\d-]+)"/g)) assert.ok(ids.includes(href), href);
  assert.strictEqual((page.match(/class="hook"/g) || []).length, 51);
  assert.strictEqual((page.match(/freq hot">×3/g) || []).length, 11, 'eleven questions came in all three papers');
  assert.ok(page.includes("var KEY = 'ap-learned'"));
});

test('the key numerical answers match the checked values', () => {
  for (const s of ['R₁ = R₂ = 8 Ω', '9 × 10⁴ N/C', '1.08 × 10⁻³ T', 'L ≈ 15.02 m', '7.27 × 10⁻⁵ rad/s', '≈ 2.62 rad/s²', 's = 15 × 20 = 300 m', 'δm = A = 90°', '= 20°', '≈ 0.0167 %', 'x = 10 cm from the 4 μC charge'])
    assert.ok(page.includes(s), s);
});

test('the desk card links the bank, counts ticks, offers an Iroha quiz, and goes away after the exam day', () => {
  assert.ok(html.includes("const AP_EXAM = '2026-12-01', AP_TOTAL = 51;"));
  assert.ok(html.includes("if (Date.now() >= new Date(AP_EXAM + 'T16:00:00').getTime()) return '';"), 'gone at 4 PM on 1 Dec');
  assert.ok(html.includes('href="applied-physics.html"') && html.includes('data-a="apquiz"'));
  const quiz = html.slice(html.indexOf('const AP_QUIZ = ['), html.indexOf('function apLearned'));
  assert.ok((quiz.match(/^    \[/gm) || []).length >= 10);
  assert.ok(html.includes("localStorage.getItem('ap-learned')"));
});

test('questions run from most repeated to least, numbered 1 to 51 in page order', () => {
  const qs = [...page.matchAll(/<span class="qno">(\d+)<\/span><span class="qt">[\s\S]*?<span class="freq[^"]*">×(\d)/g)].map(m => [+m[1], +m[2]]);
  assert.strictEqual(qs.length, 51);
  qs.forEach(([no, f], i) => { assert.strictEqual(no, i + 1); if (i) assert.ok(f <= qs[i - 1][1], 'order at ' + no); });
});
