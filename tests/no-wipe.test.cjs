// The desk must never erase its own records: an old "force reload" helper called localStorage.clear() (removed 12 Dec 2026).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
test('no page script clears all of localStorage', () => {
  for (const f of ['index.html', 'sw.js', 'claire.html', 'universe.html']) {
    const p = path.join(__dirname, '..', f); if (!fs.existsSync(p)) continue;
    assert.ok(!/localStorage\.clear\(\)/.test(fs.readFileSync(p, 'utf8')), f + ' calls localStorage.clear()');
  }
});
test('every local script the desk loads exists', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  for (const m of html.matchAll(/<script src="([^":]+)"/g)) assert.ok(fs.existsSync(path.join(__dirname, '..', m[1])), m[1] + ' is missing');
});
