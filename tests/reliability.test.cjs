'use strict';
// Reliability (12 Dec 2026): persistent storage request, error log, daily folder backups with rotation, check-up page.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script id="kg-reliability-script">([\s\S]*?)<\/script>/)[1];

function load() {
  const store = {}, listeners = {}, M = { PANELS: {}, SECTIONS: { settings: [] }, ACTIONS: {}, today: () => '2026-12-13' };
  const ctx = { window: { MoonLab: M }, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    navigator: { storage: { persisted: async () => false, persist: async () => true, estimate: async () => ({ usage: 1, quota: 10 }) } },
    document: { addEventListener() {}, createElement: () => ({ click() {} }) }, addEventListener: (t, f) => { listeners[t] = f; },
    setTimeout: () => 0, indexedDB: {}, Notification: { permission: 'default' }, URL, Blob, JSON, Date, Math, String, Set, Promise, console };
  ctx.window.showDirectoryPicker = undefined; vm.runInNewContext(src, ctx); return { M, store, listeners };
}

test('the newest 7 daily backups and the newest 4 Sundays are kept, the rest go', () => {
  const { M } = load(), names = [];
  for (let i = 0; i < 40; i++) { const d = new Date(Date.UTC(2026, 11, 13 - i)); names.push('kaguya-desk-' + d.toISOString().slice(0, 10) + '.json'); }
  names.push('notes.txt', 'kaguya-desk-errors-2026-12-01.json');
  const keep = M.bkKeepList(names);
  assert.strictEqual(keep.size, 10); // 7 days (13 Dec, a Sunday, among them) + 3 older Sundays
  for (const d of ['2026-12-13', '2026-12-07', '2026-12-06', '2026-11-29', '2026-11-22']) assert.ok(keep.has(d), d);
  assert.ok(!keep.has('2026-12-05') && !keep.has('2026-11-15'));
});

test('errors and failed promises are logged on this device, at most 50', () => {
  const { store, listeners } = load();
  for (let i = 0; i < 60; i++) listeners.unhandledrejection({ reason: new Error('boom ' + i) });
  listeners.error({ message: 'x is not defined', filename: 'http://localhost/index.html', lineno: 7 });
  const log = JSON.parse(store['kg-errlog']);
  assert.strictEqual(log.length, 50); assert.match(log[49].m, /x is not defined/); assert.strictEqual(log[49].src, 'index.html:7'); assert.match(log[0].m, /promise: boom 11/);
});

test('the check-up page lists storage, backups, notifications and errors', () => {
  const { M } = load();
  assert.strictEqual(JSON.stringify(M.SECTIONS.settings.at(-1)), JSON.stringify(['checkup', '🩺 Desk check-up']));
  const out = M.PANELS.checkup();
  for (const w of ['Storage kept by the browser', 'Last backup', 'Daily backup folder', 'Notifications', 'Errors this week']) assert.ok(out.includes(w), w);
  for (const a of ['kgcpersist', 'kgcbackup', 'kgcdir', 'kgcerr']) assert.strictEqual(typeof M.ACTIONS[a], 'function');
});

test('the full backup is built apart from the download, so the folder backup writes the same file', () => {
  assert.match(html, /async function buildFull\(\)[\s\S]*?return JSON\.stringify\(\{ format: 'kaguya-desk-full-v2'/);
  assert.match(html, /async function fullBackup\(\) \{\n    const text = await buildFull\(\);/);
  assert.match(html, /M\.buildFull = buildFull/);
});

test('copy bug details: version, browser, screen and the last 10 errors, with links, paths and emails scrubbed', async () => {
  const { M, store } = load(), S = M.bugScrub;
  assert.strictEqual(S('could not load https://cdn.example.com/a/b/video.mp4?Signature=abc&Expires=1'), 'could not load [link]/video.mp4');
  assert.strictEqual(S('at C:\\Users\\someone\\Desktop\\lib\\clip.vtt'), 'at …\\clip.vtt');
  assert.strictEqual(S('read /Users/someone/notes/x.json failed'), 'read …/x.json failed');
  assert.strictEqual(S('mail me@example.com now'), 'mail [email] now');
  assert.strictEqual(S('index.html:812'), 'index.html:812');
  store['kg-errlog'] = JSON.stringify(Array.from({ length: 12 }, (_, i) => ({ t: Date.UTC(2026, 11, 13, 1, i), m: i === 11 ? 'could not load blob:http://localhost:8798/1234-abcd' : 'TypeError ' + i, src: 'index.html:' + (100 + i) })));
  const t = await M.bugText(Date.UTC(2026, 11, 13, 2, 0));
  assert.match(t, /^Kaguya Desk bug details\nVersion: unknown\nBrowser: unknown\nScreen: unknown\n/);
  assert.match(t, /Errors \(last 10 of 12\):\n- 2026-12-13 01:02 UTC · index.html:102 · TypeError 2\n/);
  assert.ok(t.endsWith('index.html:111 · could not load [link]/1234-abcd'), t.split('\n').pop());
  assert.ok(!/localhost:8798|Signature|someone/.test(t));
});
