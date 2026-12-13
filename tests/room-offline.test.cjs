// Room idea #74 (13 Dec 2026): moves made offline stay on the device and send the moment it is back online.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
test('back online: reconnect and send the queue at once, with a note', () => {
  const m = h.match(/addEventListener\('online', \(\) => \{([^\n]*)\}\);/); assert.ok(m, 'online listener');
  assert.match(m[1], /flush\(\)/); assert.match(m[1], /connect\(\)/); assert.match(m[1], /stopped/);
  assert.match(h, /addEventListener\('offline', \(\) => \{ if \(cfg\) status\(\); \}\);/);
});
test('the status says a change is kept on this device, not lost', () => {
  const s = h.slice(h.indexOf('function status()'), h.indexOf('function act('));
  assert.match(s, /Kept on this device/); assert.match(s, /navigator\.onLine/); assert.doesNotMatch(s, /on this device only/);
});
test('the queue still lives in localStorage and keeps each move id (a move that arrived applies once)', () => {
  assert.match(h, /localStorage\.setItem\(K \+ '-pending'/); assert.match(h, /function act\(type, o\) \{ const a = Object\.assign\(\{ id: uid\(\), type \}/);
});
