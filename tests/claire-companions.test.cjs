// Claire's desk, brought level with Ayan's: Iroha and Kaguya in the study, the quick bar, a chat button, a countdown, true proportions
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), claire = fs.readFileSync(path.join(root, 'claire.html'), 'utf8');

test('the companions stand in the study, with art that exists, and can be switched off in settings', () => {
  const m = claire.match(/const PALS = \{ iroha: \{ img: '([^']+)', box: \[([\d, ]+)\] \}, kaguya: \{ img: '([^']+)', box: \[([\d, ]+)\] \} \};/);
  assert.ok(m, 'both companions are placed');
  for (const p of [m[1], m[3], 'kaguya-p-idle.webp', 'iroha-idle.webp']) assert.ok(fs.existsSync(path.join(root, p)), p + ' exists');
  // clear of the home card (artwork x 492–1428 below y 764 at 1600×900) so neither hides behind it
  const [ix, , iw] = m[2].split(', ').map(Number), [kx] = m[4].split(', ').map(Number);
  assert.ok(ix + iw <= 492 && kx >= 1428);
  assert.match(claire, /pals: true \};/); assert.match(claire, /data-k="pals"/);
  assert.match(claire, /S\.routine\.pals === false \|\| document\.hidden/, 'quiet when switched off or in the background');
});

test('their lines come only from her own desk, without pronouns for her, and say nothing during focus beyond one quiet line', () => {
  const lines = claire.slice(claire.indexOf('function palLines'), claire.indexOf('function palSay'));
  assert.ok(!/\b(she|her|hers|he|him|his)\b/i.test(lines.replace(/\$\{[^}]*\}/g, '')), 'no pronouns for Claire');
  assert.ok(!/Ayan|DV\.|LINK/.test(lines), 'nothing from Ayan or the room');
  assert.match(lines, /if \(S\.timer\) \{ L\.push\(.*?\); return L; \}/);
  assert.match(lines, /n >= R\.end/, 'after her study window: rest');
});

test('the quick bar, the chat button and the countdown', () => {
  assert.match(claire, /<span id="cd-quick">[\s\S]*data-go="practice">Focus<[\s\S]*data-go="company">Short break<[\s\S]*data-a="talk" data-who="iroha">Talk to Iroha about today</);
  assert.match(claire, /<button id="cd-dock" type="button" data-a="talk"/);
  assert.match(claire, /' · in ' \+ hm\(next\.from - n\)/);
});

test('the painting keeps its proportions; the bands show a blurred copy of the room', () => {
  assert.match(claire, /--w:min\(100vw,calc\(100dvh \* var\(--R\)\)\);--h:calc\(var\(--w\) \/ var\(--R\)\)/);
  assert.match(claire, /body::before\{[^}]*background:var\(--art\) center\/cover[^}]*blur\(22px\)/);
});
