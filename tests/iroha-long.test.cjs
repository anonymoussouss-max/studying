const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// 8 Dec 2026: study-mode Iroha got "HTTP 502" every time. Vercel logs: AIRouter aborted at the backend's 9 s limit,
// then Groq refused the size (413). Messages with a PDF or a review block now ask for the long budget (45 s).
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('Iroha asks for the long time budget when a PDF or a review block rides on her message', () => {
  assert.match(html, /const long = !image && \(!!ipdf \|\| !!window\.KgIroha\?\.ws\?\.\(\)\);/);
  assert.match(html, /postMine\(msgs, ameContext\(\), "iroha", image \? 45000 : long \? 50000 : 15000, image, long\)/, 'the page waits longer than the backend');
  assert.match(html, /async function postMine\(messages, context, who, ms, image, long\) \{\s*const r = await postChat\(messages, context, who, ms, image, long\);/);
});

test('an HTTP error shows the backend\'s reason, not only the code', () => {
  assert.match(html, /return \{ error: "http", detail: res\.status, why \};/);
  assert.match(html, /r\.error === "http" && r\.why \? " \(" \+ r\.why \+ "\)" : ""/);
});
