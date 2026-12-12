// Today's study totals and session timers stay hidden from 5 AM until 10 PM (Ayan's request, 12 Dec 2026).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = html.match(/<script id="kg-veil-script">([\s\S]*?)<\/script>/)[1];
function veilAt(h, m, off) {
  const RealDate = Date, store = off ? { 'kg-veil': '0' } : {};
  class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(2026, 11, 12, h, m); } getHours() { return h; } }
  const win = { localStorage: { getItem: k => store[k] ?? null }, document: { body: null, addEventListener() {} }, setInterval() {}, addEventListener() {}, Date: FakeDate };
  win.window = win; vm.runInNewContext(src, win);
  return win.kgVeil();
}
test('hidden from 5 AM to 9:59 PM, shown from 10 PM', () => {
  assert.equal(veilAt(4, 59), false); assert.equal(veilAt(5, 0), true); assert.equal(veilAt(13, 30), true);
  assert.equal(veilAt(21, 59), true); assert.equal(veilAt(22, 0), false); assert.equal(veilAt(1, 15), false);
});
test("kg-veil = '0' turns it off", () => { assert.equal(veilAt(13, 30, true), false); });
