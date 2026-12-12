// The wake-up core (12 Dec 2026): opened by ?wake (the desk helper at login), Ctrl+Alt+Shift+F8, or Ctrl+Alt+J through the helper.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), ps = fs.readFileSync(path.join(__dirname, '..', 'tools', 'desk-helper', 'KaguyaDeskHelper.ps1'), 'utf8');
test('the desk wakes from ?wake or Ctrl+Alt+Shift+F8, can be dismissed, and its voice can be turned off', () => {
  assert.match(html, /window\.__kgWake = wake;/);
  assert.match(html, /e\.key === 'F8' && e\.ctrlKey && e\.altKey && e\.shiftKey/);
  assert.match(html, /\/\[\?&\]wake\\b\/\.test\(location\.search\)/);
  assert.match(html, /e\.key === 'Escape' \|\| e\.key === 'Enter'/);
  assert.match(html, /localStorage\.getItem\(VK\) !== '0'/);
  assert.match(html, /prefers-reduced-motion: reduce/);
});
test('the helper wakes the desk at login and on Ctrl+Alt+J, and -Quiet keeps the old hidden start', () => {
  assert.match(ps, /param\(\[switch\]\$Test, \[switch\]\$Quiet\)/);
  assert.match(ps, /New-Object KdHotkeyWindow 0x0003, 0x4A/);
  assert.match(ps, /\?wake=1/);
  assert.match(ps, /SendWait\('\^%\+\{F8\}'\)/);
  assert.match(ps, /\} else \{ Wake-Desk \}/);
});
