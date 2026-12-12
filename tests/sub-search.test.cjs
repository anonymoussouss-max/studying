// Subtitle search in the course library (13 Dec 2026). Run: node --test tests/sub-search.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.slice(html.indexOf('  const hms = s => { s = Math.max(0, Math.floor(+s || 0));'), html.indexOf('  const subLecs = c =>'));
const ctx = { esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;') }; vm.runInNewContext(src + 'this.cuesOf = cuesOf; this.hms = hms; this.subMark = subMark;', ctx);

test('cues from SRT and WebVTT: start time in seconds and the spoken text, tags and numbers removed', () => {
  const srt = '1\r\n00:00:01,000 --> 00:00:03,000\r\nHello <i>there</i>\r\n\r\n2\r\n01:02:03,500 --> 01:02:05,000\r\nThe chain rule\r\nmeans this\r\n\r\n';
  assert.strictEqual(JSON.stringify(ctx.cuesOf(srt)), JSON.stringify([[1, 'Hello there'], [3723, 'The chain rule means this']]));
  const vtt = 'WEBVTT\n\n00:12.000 --> 00:14.000\nDas Verb steht\n\nnote without a time\n\n02:05.250 --> 02:07.000 align:start\n<v Anna>am Ende</v>\n';
  assert.strictEqual(JSON.stringify(ctx.cuesOf(vtt)), JSON.stringify([[12, 'Das Verb steht'], [125, 'am Ende']]));
  assert.strictEqual(ctx.cuesOf('').length, 0);
});

test('times read like a video player, and the match is marked in a short window of context', () => {
  assert.strictEqual([ctx.hms(5), ctx.hms(125), ctx.hms(3723)].join(), '0:05,2:05,1:02:03');
  assert.strictEqual(ctx.subMark('so the Chain Rule says <x>', 'chain rule'), 'so the <mark>Chain Rule</mark> says &lt;x>');
  const long = 'a'.repeat(100) + 'TERM' + 'b'.repeat(100); const m = ctx.subMark(long, 'term');
  assert.ok(m.startsWith('…' + 'a'.repeat(60) + '<mark>TERM</mark>' + 'b'.repeat(80) + '…'), m.slice(0, 80));
});

test('wiring: the course page has the box, a hit opens the lecture at its moment once, and the saved position is used otherwise', () => {
  for (const w of ['${cguPanel(c, s)}${subBox(c)}', "if (f.dataset.libf === 'subsearch') return subSearch(course(f.dataset.c), f.q && f.q.value);",
    "if (d.lib === 'play' && d.t != null && d.t !== '' && t.getAttribute('aria-disabled') !== 'true') { seekTo = { c: d.c, l: d.l, t: +d.t || 0 };",
    'if (seekTo && seekTo.c === c.id && seekTo.l === l.id) { vid.currentTime = Math.max(0, Math.min(seekTo.t, (vid.duration || seekTo.t + 1) - 1)); seekTo = null; }',
    'else if (p && !p.done && p.pos > 5 && p.pos < vid.duration - 5) vid.currentTime = p.pos; }, { once: true });']) assert.ok(html.includes(w), w);
});
