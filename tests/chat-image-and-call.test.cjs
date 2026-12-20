'use strict';
// Two reports from 15 Dec 2026: a picture in the desk chat made the model refuse the request (413, which looked like a
// timeout), and a pavilion call that failed to connect had no way back except hanging up. These checks keep both fixed.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const uni = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8').replace(/\r\n/g, '\n');

test('a chat picture is shrunk to a byte budget, so the model can take it with the conversation', () => {
  const fn = /const shrink = async \(file, opt\) => \{([\s\S]*?)\n  \};/.exec(html);
  assert.ok(fn, 'shrink takes options');
  assert.ok(fn[1].includes('opt.budget'), 'a byte budget is honoured');
  assert.ok(fn[1].includes('data.length > budget'), 'the picture is re-encoded until it fits');
  assert.ok(fn[1].includes('opt.maxStrips'), 'the number of strips can be capped');
  assert.match(html, /const CHAT_PIC = \{ maxPx: 1024, q: \.7, budget: 100000, maxStrips: 1 \};/, 'chat pictures have their own size');
  assert.ok(html.includes('await shrink(f, files.length > 1 ? Object.assign({}, CHAT_PIC, { maxStrips: 1 }) : CHAT_PIC)'), 'the photo button uses it');
  assert.ok(html.includes('await shrink(file, CHAT_PIC)'), 'a pasted picture uses it');
});

test('more than one photo can be sent to Iroha at once', () => {
  assert.match(html, /pinput\.multiple = true/);
  assert.match(html, /for \(const f of files\.slice\(0, 3\)\)/);
  assert.match(html, /const image = imgs\.length === 1 \? imgs\[0\] : imgs;/);
  assert.match(html, /I sent \$\{image\.length\} pictures; read all of them/);
});

test('a picture message sends only the last few messages, so the picture has room', () => {
  assert.ok(html.includes('const msgs = image ? iconv.slice(-2).map(m => ({ role: m.role, content: m.content })) : ipdf ? withActivity(iconv.slice(-6), "iroha") : withActivity(iconv.slice(-6), "iroha");'),
    'the history is trimmed when a picture or PDF is attached');
});

test('the model refusing a request says so plainly instead of looking like a timeout', () => {
  assert.ok(html.includes('if (res.status === 413 || /too large|too many tokens|context length|maximum context/i.test(bodyText)) return { error: "toolarge", detail: res.status };'),
    '413 and its 502 are recognised');
  assert.ok(html.includes('if (r.error === "toolarge") return who === "iroha"'), 'the failure line explains it');
  assert.match(html, /That picture was too large for the model to take with this conversation\./, 'the line is actionable');
});

test('a call that fails to connect is retried before the page gives up', () => {
  assert.ok(uni.includes('async function retryIce()'), 'there is a retry');
  assert.ok(uni.includes("if (s === 'failed') retryIce();"), 'a failed connection retries');
  assert.ok(uni.includes("p.connectionState === 'disconnected'"), 'a long disconnect retries too');
  assert.ok(uni.includes('pc.restartIce()'), 'the retry restarts ICE');
  assert.ok(uni.includes('iceRetry >= 2'), 'it gives up after two tries');
  assert.ok(uni.includes('iceRetry = 0; try { pc && pc.close(); }'), 'a new call starts with a clean count');
});

test('a relay gets time to gather, and the failed state offers a retry button', () => {
  assert.ok(uni.includes('ICE.length > ICE0.length ? 8000 : 3500'), 'gathering waits longer when a relay is configured');
  assert.ok(uni.includes("cs === 'failed' ? '<button class=\"pri\" data-callctl=\"retry\">↻ Try again</button>'"), 'the failed state offers a retry');
  assert.ok(uni.includes("if (d.callctl === 'retry') { if (!c) return; const kind = c.kind, old = c.id; cleanup(); act('call.end', { call: old }); return startCall(kind); }"),
    'the retry ends the old call and starts a fresh one');
});
