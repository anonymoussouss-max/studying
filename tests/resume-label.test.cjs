const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('the top bar button says Resume only when the timer is really paused (8 Dec 2026: it read Resume while the timer ran)', () => {
  const line = html.split(/\r?\n/).find(l => l.includes("const res = $('kg-resume'); if (res) {"));
  assert.ok(line, 'the sync line is there');
  assert.match(line, /act && act\.running \? '⏱ Back to session'/);
  assert.match(line, /act\.phase === 'closeout' \? '✎ Finish session' : '▶ Resume'/);
  assert.match(html, /addEventListener\('habit:change', \(\) => setTimeout\(sync, 80\)\)/, 'it follows every pause and resume');
});
