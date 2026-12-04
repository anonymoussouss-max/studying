// "Pick up here" and time with Claire (Dec 2026). Run: node --test tests/pickup.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
test('the lecture tools keep a one-line private note beside the timestamp and show it next time', () => {
  assert.ok(html.includes('Pick up here <input name="note" maxlength="120"'));
  assert.ok(html.includes("String(v.note).replace(/\\s+/g, ' ')"), "spaces squeezed, letters kept");
  assert.ok(html.includes("if (n) { p.note = n; p.noteAt = p.at || ''; } else { delete p.note; delete p.noteAt; }"), 'saved with the timestamp; cleared when emptied');
  assert.ok(html.includes('📌 <b>Pick up here</b>'), 'shown on the next open');
  assert.ok(html.includes('My Pick up here notes:'), 'Iroha can refer to it');
});
test('spending time with Claire pauses the timer, keeps the place and opens the pavilion beside the desk', () => {
  const i = html.indexOf('if (v.claire)'), seg = html.slice(i, i + 600);
  assert.ok(i > 0 && seg.includes('[data-action="pause"]') && seg.includes("window.open('universe.html?arrive=1', '_blank')"));
  assert.ok(html.indexOf('if (v.claire)') > html.indexOf('if (!saveTimestamp(s, at, add))'), 'the timestamp and note are saved first');
});
test('Visit Claire is offered when the plan is over and after Done for today, with nothing to earn', () => {
  assert.strictEqual(html.split('🌹 Visit Claire</a><span class="kl-small"> If you\'d like. Nothing needs to be earned first.').length, 3);
});
test('homework keeps its own Pick up here note, shown next time and to Iroha, with the same break with Claire', () => {
  assert.ok(html.includes('value="${esc(h.note || \'\')}"'));
  assert.ok(html.includes('if (n) h.note = n; else delete h.note;'));
  assert.ok(html.includes("S().visit = { d: today(), from: Date.now(), hw: h.id }"));
  assert.ok(html.includes('(hh.note ? `<p class="kg-pickup kl-small">📌 <b>Pick up here</b>: ${esc(hh.note)}</p>`'));
  assert.ok(html.includes('.filter(h => h.status === \'open\' && h.note)'));
});
