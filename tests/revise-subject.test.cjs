'use strict';
// Revise a whole subject with Iroha: the Notes panel offers it, and the function gathers every lecture's notes.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');

test('the Notes panel offers a whole-subject revision with Iroha', () => {
  for (const s of ['REVISE A WHOLE SUBJECT', 'data-a="kgrevsubj" data-v="Maths"', 'data-a="kgrevsubj" data-v="Physics"', 'data-a="kgrevsubj" data-v="Chemistry"', 'Revise all Maths with Iroha'])
    assert.ok(html.includes(s), s);
});

test('reviseSubject gathers every lecture of the subject and attaches one combined PDF', () => {
  const fn = /async function reviseSubject\(subj\) \{([\s\S]*?)\n  \}/.exec(html);
  assert.ok(fn, 'reviseSubject is on the page');
  for (const s of ['L.lectures.filter', 'readNotes(e)', 'window.__kgAttachPdf', 'window.__kgOnce', 'window.__irohaAsk'])
    assert.ok(fn[1].includes(s), s);
  assert.ok(html.includes('kgrevsubj: b => reviseSubject(b.dataset.v)'), 'the action is wired');
});
