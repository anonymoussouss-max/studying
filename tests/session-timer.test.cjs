const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// Doubt review round 1 (9 Dec 2026), study sessions. Checked in the preview: a session started 10 min ago and last seen
// 8 min ago (a closed lid) paused on load with 2 min counted, and said why.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('sleep or a closed desk is not study: a running session nobody has seen for 3 minutes pauses where it was last seen', () => {
  assert.match(html, /const seen=Math\.max\(\+a\.lastSeen\|\|0,\+a\.lastStart\|\|0\),now=Date\.now\(\),gap=seen\?now-seen:0;/);
  // a hidden tab is not a sleeping laptop: while the page is hidden the timer keeps counting, and a gap over two hours
  // always pauses (16 Dec 2026)
  assert.match(html, /if\(gap>180000&&\(!document\.hidden\|\|gap>7200000\)\)\{a\.accruedMs=\(\+a\.accruedMs\|\|0\)\+Math\.max\(0,seen-\(\+a\.lastStart\|\|seen\)\);a\.running=false;/);
  assert.match(html, /else if\(now-\(\+a\.lastSeen\|\|0\)>30000\)\{a\.lastSeen=now;save\(true\);\}/);
});

test('closing one tab no longer pauses the timer in the others', () => {
  assert.match(html, /window\.addEventListener\('pagehide',\(\)=>\{if\(h\.active\?\.running\)\{h\.active\.lastSeen=Date\.now\(\);save\(\);\}stopAudio\(\);\}\);/);
  assert.doesNotMatch(html, /addEventListener\('pagehide',\(\)=>\{if\(h\.active\?\.running\)\{h\.active\.accruedMs=C\.elapsed\(h\.active\);h\.active\.running=false;/);
});

test('a short break or a visit to Claire\'s desk pauses through the desk, not a button that may be off screen; Resume resumes', () => {
  assert.match(html, /if \(window\.HabitDesk\?\.pauseActive\) window\.HabitDesk\.pauseActive\(\); else \$\('hb-session-card'\)/);
  assert.strictEqual((html.match(/window\.HabitDesk\?\.pauseActive \? window\.HabitDesk\.pauseActive\(\) :/g) || []).length, 2);
  assert.match(html, /if \(act && !act\.running && act\.phase !== 'closeout' && mode\(\) !== 'break' && !window\.__kgGentleStopped\?\.\(\)\) window\.HabitDesk\?\.resumeActive\?\.\(\);/);
});
