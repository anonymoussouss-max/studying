// Our Little Universe installs like the desk (13 Dec 2026). Run: node --test tests/room-pwa.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), room = fs.readFileSync(path.join(root, 'universe.html'), 'utf8');
test('the room has its own manifest, home-screen tags and the shared service worker', () => {
  const m = JSON.parse(fs.readFileSync(path.join(root, 'universe-manifest.json'), 'utf8'));
  assert.strictEqual(m.name, 'Our Little Universe'); assert.strictEqual(m.id, 'universe'); assert.strictEqual(m.start_url, 'universe.html'); assert.strictEqual(m.display, 'standalone');
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(root, i.src)), i.src);
  assert.notStrictEqual(m.id, JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8')).id, 'a separate app from the desk');
  for (const w of ['<link rel="manifest" href="universe-manifest.json">', '<meta name="apple-mobile-web-app-title" content="Our Universe">', "navigator.serviceWorker.register('sw.js')"]) assert.ok(room.includes(w), w);
  assert.ok(/\/\(universe\|claire\)\\\.html\$/.test(fs.readFileSync(path.join(root, 'sw.js'), 'utf8')), 'the worker already treats the room page on its own');
});
