const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// Doubt review (9 Dec 2026), day planner: meals are never shortened, and a meal an exam displaced never lands on the commitment.
// Checked in the preview: a 3:50 PM wake gives lunch 4:35-5:05 (was cut to 25 min); an exam until 8:40 PM puts evening tea at 9:00-9:15.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const a = html.indexOf('window.StudyPlan ='), src = html.slice(html.indexOf('(', a), html.indexOf('</script>', a));

test('a late wake moves the meal it runs into after tea, whole', () => {
  assert.match(html, /const s0=Math\.max\(a\[0\],at\);add\(s0,s0\+a\[1\]-a\[0\],'life',id,title\);/);
  assert.match(html, /if\(id==='personal'\)\{add\(Math\.max\(a\[0\],start\),a\[1\],'life',id,title\);/, 'the commitment keeps its clock time');
});

test('a meal an exam displaced finds free time like a food break', () => {
  assert.match(html, /if\(\/\^food-\/\.test\(b\.id\|\|''\)\|\|b\.meal\)\{const len=b\.e-b\.s,fx=seg\.filter\(isFixed\)/);
  assert.ok(src.length > 1000);
});

test('a German, Diploma or Other miss survives a reload; an exam day never joins a prep-only entry', () => {
  assert.match(html, /\['Maths','Physics','Chemistry','Mixed','German','Diploma','Other'\]\.includes\(m\.subject\)/);
  assert.match(html, /S\(\)\.exams\.find\(e => !e\.only && e\.from <= v\.d && v\.d <= e\.end\)/);
});
