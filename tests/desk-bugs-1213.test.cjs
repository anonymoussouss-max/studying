'use strict';
// ayan's 13 Dec bug report: Gu Link did nothing, Iroha asked again for steps already sent, Chapter Proof off syllabus,
// "Unavailable attachment", and the bottom-left buttons overlapping. Synthetic data only.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script id="kg-revsync-script">([\s\S]*?)<\/script>/)[1];
const GU = 'm11:Basic Mathematics';
const LIST = ['Number system', 'Sign scheme', 'Logarithm laws', 'Log equations', 'Modulus', 'Domain checks'].map((n, i) => ({ id: 'd' + i, name: n, depth: 'developed' }));
function load(L) {
  const store = { 'kg-cult-v1': JSON.stringify({ skills: { [GU]: { status: 'approved', list: LIST } }, ev: [], log: [] }) }, said = [], listeners = {};
  const M = { L, PANELS: { revision: () => '', srs: () => '<section>due list</section>', cultivation: () => '' }, ACTIONS: {}, FORMS: {}, esc: s => String(s), save() {}, render() {}, K: t => said.push(t),
    today: () => '2026-12-13', chName: id => ({ 'm-basic-mathematics': 'Basic Mathematics' })[id] || '', onBreak: () => false };
  const win = { MoonLab: M, addEventListener() {}, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } },
    KgCult: { readStore: ls => Object.assign({ ev: [], log: [], skills: {} }, JSON.parse(ls.getItem('kg-cult-v1') || '{}')), guForChapter: ch => ch === 'm-basic-mathematics' ? 'Basic Mathematics' : '' } };
  const ctx = { setInterval() {}, setTimeout() {}, confirm: () => true, window: win, document: { addEventListener: (t, f) => { (listeners[t] = listeners[t] || []).push(f); }, createElement: () => ({}), head: { appendChild() {} }, getElementById: () => null, activeElement: null }, JSON, Math, String, Object, Array, Set, Map, Date, console };
  vm.runInNewContext(src, ctx); return { M, said, listeners };
}
const syl = { courses: { m11: { cls: 11, subj: 'maths', chapters: [['Basic Mathematics', 23]] } } };

test('Link: four ticks are refused with the reason written under the boxes; three link; two skills with one name show their lectures', () => {
  const L = { syl, lectures: [{ id: 'l18', ch: 'm-basic-mathematics', topic: 'BMS Lecture 18 - Logarithms' }, { id: 'l18b', ch: 'm-basic-mathematics', topic: 'BMS Lecture 18 part 2' }],
    skills: [{ id: 'a', name: 'BMS Lec 18', ch: 'm-basic-mathematics', lectures: ['l18'] }, { id: 'b', name: 'BMS Lec 18', ch: 'm-basic-mathematics', lectures: ['l18b'] }] };
  const { M, said, listeners } = load(L);
  const page = M.PANELS.srs();
  assert.ok(page.includes('BMS Lecture 18 - Logarithms') && page.includes('BMS Lecture 18 part 2'), 'each row names its lecture');
  assert.ok(page.includes('class="kl-small kg-link-msg" role="status"'), 'a message line under the boxes');
  const msg = { textContent: '' }, form = { querySelector: () => msg };
  M.FORMS.kglink({ id: 'a', e_d0: '1', e_d1: '1', e_d2: '1', e_d3: '1' }, form);
  assert.match(msg.textContent, /Three at most/); assert.strictEqual(L.skills[0].ess, undefined, 'nothing linked on four');
  M.FORMS.kglink({ id: 'a', e_d2: '1', e_d3: '1', e_d5: '1' }, form);
  assert.deepStrictEqual([...L.skills[0].ess], ['d2', 'd3', 'd5']); assert.match(said[said.length - 1], /linked ✓ 3 Gu skills/);
  // a fourth tick is undone as you tap it
  assert.ok(listeners.change && listeners.change.length);
  const boxes = [1, 2, 3, 4].map(() => ({ checked: true })), f2 = { querySelectorAll: () => boxes, querySelector: () => msg };
  const c = { type: 'checkbox', checked: true, closest: () => f2 }; listeners.change.forEach(f => f({ target: c }));
  assert.strictEqual(c.checked, false); assert.match(msg.textContent, /Three at most/);
});

test('Iroha: the review tail and the PDF note are kept at the end of a long message; PDF parts are not announced as uploads', () => {
  assert.match(html, /const LAST_CAP = 13000, fitLast = /);
  assert.match(html, /The page sends parts again with every message, so this is not a new upload: don't thank me for it or announce it\. My own message comes after these parts\./);
});

test('Chapter Proof and sprints: written problems stay inside my lectures and approved Gu skills', () => {
  assert.match(html, /async function writeSet\(chs, n, avoid, focus\) \{\n    if \(!focus\) focus = scopeOf\(chs\);/);
  const body = html.match(/const scopeOf = chs => \{([\s\S]*?)\n  \};/)[1];
  const L = { lectures: [{ ch: 'm-basic-mathematics', topic: 'BMS Lecture 17 - Logarithm inequalities', details: 'base above or below 1' }, { ch: 'm-sets', topic: 'Sets 1' }] };
  const scopeOf = new Function('L', 'chName', 'window', 'return chs => {' + body + '\n};')(L, id => ({ 'm-basic-mathematics': 'Basic Mathematics' })[id] || id,
    { KgRevSync: { guKeyOf: id => id === 'm-basic-mathematics' ? GU : '', readSt: () => ({ skills: { [GU]: { status: 'approved', list: LIST } } }) } });
  const t = scopeOf(['m-basic-mathematics']);
  assert.match(t, /Use ONLY ideas from this list/); assert.match(t, /Logarithm inequalities: base above or below 1/); assert.match(t, /skills I approved: Number system; Sign scheme/);
  assert.ok(!t.includes('Sets 1'), 'other chapters stay out'); assert.ok(t.length <= 1800);
  assert.strictEqual(scopeOf(['m-none']), '', 'a chapter with no lectures and no approved list adds nothing');
});

test('session notes: a file saved on another device says so instead of "Unavailable attachment"', () => {
  assert.ok(!html.includes("'Unavailable attachment'"));
  assert.match(html, /Not on this device \(attachment /); assert.match(html, /This file was saved in another browser or on another device/);
});

test('the bottom-left buttons stack instead of overlapping', () => {
  const s = html.match(/<script id="kg-left-stack">([\s\S]*?)<\/script>/); assert.ok(s);
  for (const q of ['#fy-pop', '#kdl-pill', '#kg-park', '#kg-intr']) assert.ok(s[1].includes(`'${q}'`), q);
});

test('large text on a phone: sheets sized with 100vw are divided by the page zoom, so they stay on screen', () => {
  assert.ok(!/calc\(100vw *- *[0-9.]+px\)/.test(html), 'every calc(100vw - Npx) accounts for the zoom');
  assert.match(html, /document\.documentElement\.style\.zoom = Z\[v\]; document\.documentElement\.style\.setProperty\('--kgz', Z\[v\]\);/);
  assert.match(html, /#kg-news\{position:fixed;right:16px;bottom:16px;z-index:9998;width:min\(420px,calc\(\(100vw - 32px\) \/ var\(--kgz, 1\)\)\)/);
});

test('a phone on its side: smaller companions, off the page buttons', () => {
  assert.match(html, /@media\(max-height:480px\) and \(orientation:landscape\)\{\n  #ame-widget #ame-gif\{width:52px!important/);
});
