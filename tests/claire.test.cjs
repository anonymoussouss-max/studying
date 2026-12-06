const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), claire = fs.readFileSync(path.join(root, 'claire.html'), 'utf8');

test('who is at the desk: asked before anything else runs, remembered per device', () => {
  const head = index.slice(0, index.indexOf('</head>'));
  const first = head.indexOf('<script');
  assert.ok(first > 0 && head.indexOf('id="kd-who-script"') === first + '<script '.length, 'the chooser is the first script');
  assert.match(head, /localStorage\.getItem\('kd-who'\)/);
  assert.match(head, /w === 'claire'\) \{ location\.replace\('claire\.html'\)/);
  assert.match(head, /html\.kd-choose body>\*:not\(#kd-who\)\{visibility:hidden!important\}/, 'Ayan\'s desk stays hidden until someone is chosen');
  assert.match(index, /M\.ACTIONS\.kdwho = /, 'Ayan can switch person from settings');
});

test('Claire\'s desk keeps to its own data and sends anyone else back to the chooser', () => {
  assert.match(claire, /if \(w !== 'claire'\) location\.replace\('index\.html'\)/);
  // the one exception: her own Our Little Universe sign-in on this device, used only to reach the desk link as Claire
  assert.match(claire, /c\.mid === 'partner' \? \{ server: c\.server, token: c\.token \}/);
  const code = claire.replace(/kd-who/g, '').replace(/'kg-universe-v1'/g, '').replace(/ame-bkend321/g, ''); // and the companion service's address
  assert.ok(!/kg-|ame-|MoonLab|HabitCore|olu-/.test(code), 'no reads of Ayan\'s desk or pavilion storage');
  assert.match(claire, /const KEY = 'claire-desk-v1'/);
});

test('every place has all four paintings, and the study objects sit inside the painting', () => {
  const places = ['quarters', 'table', 'cabinet', 'library', 'practice', 'company', 'progress', 'plan', 'settings'];
  for (const p of places) for (const t of ['day', 'night']) for (const d of ['desktop', 'phone'])
    assert.ok(fs.existsSync(path.join(root, 'art', 'claire', `${p}-${t}-${d}.webp`)), `${p}-${t}-${d}`);
  const spots = JSON.parse(claire.match(/const SPOTS = (\[[\s\S]*?\]\]);/)[1].replace(/'/g, '"'));
  for (const [, to, x, y, w, h] of spots) { assert.ok(places.includes(to)); assert.ok(x >= 0 && y >= 0 && x + w <= 1920 && y + h <= 1080, to); }
});

test('the quote byline uses a plain hyphen', () => {
  assert.match(index, /const BY = 'Ayan - The Path Beyond Light'/);
});

test('Claire\'s progress has no streak counter, and her courses are the starting subjects', () => {
  assert.ok(!/streak/i.test(claire.replace(/No streaks/g, '')), 'no streaks');
  for (const c of ['Psychopathology', 'Child Psychology', 'Social Psychology', 'Counselling', 'Psychology Practicals', 'Literary Criticism', 'Linguistics', 'Media Writing']) assert.ok(claire.includes(`'${c}'`), c);
});
