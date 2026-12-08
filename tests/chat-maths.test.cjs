const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const a = html.indexOf('  window.kgMathText = (() => {'), b = html.indexOf('  function addMessage(role, text)');
const window = {};
eval(html.slice(a, b));
const m = window.kgMathText;

test('maths in chat replies shows as symbols (8 Dec 2026: log_x showed as plain text)', () => {
  assert.strictEqual(m('log_x (x + 2) < 2'), 'logₓ (x + 2) < 2');
  assert.strictEqual(m('x^2 - 5x + 6 >= 0, x != 3, sqrt(x+1) <= 4'), 'x² - 5x + 6 ≥ 0, x ≠ 3, √(x+1) ≤ 4');
  assert.strictEqual(m('e^{-x} and a_n = a_1 r^(n-1)'), 'e⁻ˣ and aₙ = a₁ rⁿ⁻¹');
  assert.strictEqual(m(String.raw`$\log_{10} 100 = 2$ and $\frac{x+1}{x-1} \le 0$`), 'log₁₀ 100 = 2 and (x+1)/(x-1) ≤ 0');
  assert.strictEqual(m(String.raw`$$\int_0^1 x^2 \, dx = \frac{1}{3}$$`), '∫₀¹ x² dx = 1/3');
  assert.strictEqual(m('log_{b} x'), 'log base b of x');
});

test('code, money, names and sets are left as written', () => {
  for (const t of ['my_var and snake_case_name', '$5 and $10', 'int *pt = x^2;', '`x^2` in code', 'the set {1, 2, 3}', String.raw`C:\Users\tools`]) assert.strictEqual(m(t), t);
});

test('only replies are changed, on display; what you type and the saved chat stay as written', () => {
  assert.match(html, /div\.textContent = role === "user" \? text : window\.kgMathText\(text\);/);
  assert.match(html, /div\.textContent = role === "user" \? text : \(window\.kgMathText \? window\.kgMathText\(text\) : text\); imsgs\.appendChild\(div\);/);
});

test('a log base in brackets is shown too (8 Dec 2026: log_(1/2)(2x − 1) > −2 came through raw)', () => {
  assert.strictEqual(m('log_(1/2)(2x − 1) > −2'), 'log base ½ of (2x − 1) > −2');
  assert.strictEqual(m('log_(x+1) 8 = 3'), 'logₓ₊₁ 8 = 3');
  assert.strictEqual(m('log_(2) 8 and a_(n+1)'), 'log₂ 8 and aₙ₊₁');
  assert.strictEqual(m('log_(1/3) x'), 'log base ⅓ of x');
});

test('a power with spaces inside still shows small (8 Dec 2026: "(½)^(x − 1) ≥ 4" stayed as typed)', () => {
  assert.strictEqual(m('Solve (½)^(x − 1) ≥ 4.'), 'Solve (½)ˣ⁻¹ ≥ 4.');
  assert.strictEqual(m('2^{x + 1} = 8^{2x - 3}, so x = 5'), '2ˣ⁺¹ = 8²ˣ⁻³, so x = 5');
  assert.strictEqual(m('3^(x / 2) > 1'), '3^(x / 2) > 1', 'a power with no small form is left readable');
});
