// Night colours after midnight (13 Dec 2026). Run: node --test tests/night-dim.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script id="kd-time-script">([\s\S]*?)<\/script>/)[1];
function load(store = {}, hour = 0) {
  const attrs = {}, root = { setAttribute: (k, v) => { attrs[k] = v; }, removeAttribute: k => { delete attrs[k]; } };
  const RD = Date; class FD extends RD { constructor(...a) { if (a.length) super(...a); else super(2026, 11, 13, hour, 10); } static now() { return new FD().getTime(); } }
  const ctx = { Date: FD, Math, JSON, String, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    document: { documentElement: root, createElement: () => ({}), head: { appendChild() {} }, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }, setTimeout: () => 0, setInterval: () => 0 };
  ctx.window = ctx; ctx.addEventListener = () => {}; vm.runInNewContext(src, ctx); return { T: ctx.KdTime, attrs };
}
test('after midnight the night light dims a little more; day mode never; kd-late-dim=0 turns it off; the layer never blocks taps', () => {
  assert.strictEqual(load({}, 0).attrs['data-kd-late'], '1', '00:10 in auto mode');
  assert.strictEqual(load({}, 4).attrs['data-kd-late'], '1', '04:10');
  assert.strictEqual(load({}, 5).attrs['data-kd-late'], undefined, '05:10: night light, not dimmed');
  assert.strictEqual(load({}, 22).attrs['data-kd-late'], undefined, '22:10: night light, not dimmed');
  assert.strictEqual(load({ 'kd-time-mode': 'day' }, 0).attrs['data-kd-late'], undefined, 'day mode is never dimmed');
  assert.strictEqual(load({ 'kd-late-dim': '0' }, 0).attrs['data-kd-late'], undefined, 'switched off');
  assert.strictEqual(load({ 'kd-time-mode': 'night' }, 1).attrs['data-kd-late'], '1');
  assert.ok(src.includes('#kd-late-veil{display:none;position:fixed;inset:0;background:rgba(6,4,14,.2);pointer-events:none;z-index:2147483000}html[data-kd-late] #kd-late-veil{display:block}'));
});
