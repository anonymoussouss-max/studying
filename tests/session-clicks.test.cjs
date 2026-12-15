'use strict';
// Session page: controls must stay clickable while the timer runs. The pinboard's open state is saved only when it
// really changes (a toggle fires on every fresh render, which used to redraw the desk in a loop and drop focus),
// fields in the session card keep focus through a redraw, and the practice painting's objects still reach their tabs
// while the session card sits on Today.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');

test('the pinboard fold only saves when its open state changes, so a render cannot redraw the desk forever', () => {
  const m = /document\.addEventListener\('toggle', e => \{ if \(e\.target\.matches && e\.target\.matches\('\[data-kgpin-fold\]'\)\) \{ (.*?) \} \}, true\);/.exec(html);
  assert.ok(m, 'the pinboard fold listener is on the page');
  assert.ok(m[1].includes('if (L.pinsOpen === e.target.open) return;'), 'a repeated toggle with the same state does nothing');
  assert.ok(m[1].includes('L.pinsOpen = e.target.open; M.save();'), 'a real change still saves');
});

test('the session card keeps focus in any field, including fields outside a <form>', () => {
  const start = html.indexOf("refresh(){const ae=document.activeElement;");
  assert.ok(start > 0, 'the guarded refresh is on the page');
  const src = html.slice(start, start + 600);
  assert.ok(src.includes("ae?.closest('#habit-desk')"), 'fields anywhere in the desk are protected');
  assert.ok(src.includes('/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)'), 'inputs, selects and textareas count');
  assert.ok(src.includes('ae.isContentEditable'), 'contenteditable fields count');
  assert.ok(src.includes("document.activeElement?.closest('#habit-desk form')") === false, 'protection is not limited to forms');
});

test('practice painting objects fall back to their Study tab during a session', () => {
  const start = html.indexOf("const t = a.slice(4), b =");
  assert.ok(start > 0, 'the painting object action is on the page');
  const src = html.slice(start, start + 700);
  assert.ok(src.includes("M?.SECTIONS?.study"), 'the Study tabs are consulted');
  assert.ok(src.includes("if (hit && M.go) M.go('study', hit[0]);"), 'the object opens its own Study tab when no tab button is on screen');
});

test('the lecture scroll never traps the wheel: the page keeps scrolling past the list', () => {
  const css = html.slice(html.indexOf("st.id='kg-ss-css'"), html.indexOf("document.head.appendChild(st);", html.indexOf("st.id='kg-ss-css'")));
  assert.ok(css, 'the lecture scroll styles are on the page');
  const list = /\.kg-ss-list\{([^}]*)\}/.exec(css);
  assert.ok(list, '.kg-ss-list is styled');
  assert.ok(!/overscroll-behavior:contain/.test(list[1]), 'the list does not swallow the scroll at its end');
  assert.ok(/overscroll-behavior:auto/.test(list[1]), 'the page chains after the list reaches its end');
  assert.ok(!/max-height/.test(list[1]), 'a short window lets the list grow so the page scrolls instead of nesting');
  assert.match(css, /@media\(min-height:760px\)\{\.kg-ss-list\{max-height:270px\}\}/, 'only a tall window keeps the compact list');
});
