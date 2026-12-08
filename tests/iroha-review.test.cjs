const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// Review blocks run by Iroha (8 Dec 2026): the rules are a separate script so they can be checked here.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const a = html.indexOf('<script id="kg-review-core">'), b = html.indexOf('</script>', a);
const window = {};
eval(html.slice(html.indexOf('>', a) + 1, b));
const C = window.KgReviewCore;

test('next review follows the agreed bands, then adapts to the skill', () => {
  assert.strictEqual(C.nextIvl({}, 'wrong'), 1);
  assert.strictEqual(C.nextIvl({ ivl: 30 }, 'wrong'), 1, 'a miss always comes back the next day');
  for (const v of ['hinted', 'guess']) for (const ivl of [0, 2, 5, 12]) { const n = C.nextIvl({ ivl }, v); assert.ok(n >= 1 && n <= 3, v + ' ' + ivl + ' → ' + n); }
  for (const ivl of [0, 2, 5, 20]) { const n = C.nextIvl({ ivl }, 'hesitant'); assert.ok(n >= 3 && n <= 7, 'hesitant ' + n); }
  for (const ivl of [0, 3, 6, 20]) { const n = C.nextIvl({ ivl }, 'confident'); assert.ok(n >= 7 && n <= 14, 'confident ' + n); }
  const n = C.nextIvl({ ivl: 10, okStreak: 1, last: 'ok' }, 'confident'); assert.ok(n >= 14 && n <= 60, 'repeated recall ' + n);
  assert.strictEqual(C.nextIvl({ ivl: 40, okStreak: 3, last: 'ok' }, 'confident'), 60);
});

test('a guess does not count like reasoned recall', () => {
  assert.strictEqual(C.V.guess.r, 'hint');
  assert.ok(C.nextIvl({ ivl: 10 }, 'guess') < C.nextIvl({ ivl: 10 }, 'hesitant'));
  assert.ok(C.nextPct({ pct: 60 }, 'guess') < C.nextPct({ pct: 60 }, 'confident'));
  assert.strictEqual(C.normV('Correct but guessed'), 'guess');
  assert.strictEqual(C.normV('incorrect'), 'wrong');
  assert.strictEqual(C.normErr('algebraic slip'), 'algebra');
  assert.strictEqual(C.normErr('none'), '');
});

test('actions are read as data: LaTeX survives, the lines are hidden, junk is reported', () => {
  const r = C.parseActs('Try this.\n<<act {"op":"ask","skill":"sk-1","q":"Solve \\frac{1}{x} > 2","page":"28"}>>\n<<act {not json}>>');
  assert.strictEqual(r.acts.length, 1);
  assert.strictEqual(r.acts[0].q, 'Solve \\frac{1}{x} > 2');
  assert.strictEqual(r.clean, 'Try this.');
  assert.deepStrictEqual(r.bad, ['unreadable action']);
  const r2 = C.parseActs('<<act {"op":"ask","q":"\\\\theta and \\nu with \\"quotes\\"\\nnext line"}>>');
  assert.strictEqual(r2.acts[0].q, '\\theta and \\nu with "quotes"\nnext line', 'escaped LaTeX, bare LaTeX, quotes and a real newline all read right');
});

const ws = { title: 'Maths · Modulus', d: '2026-12-08', start: 0, plan: 4, items: [{ title: 'Maths · Modulus' }],
  qs: [{ n: 1, sk: 'sk-1', text: 'For which k does |x-2| = k have two roots?', ans: 'k > 0', v: 'hesitant', err: '' }, { n: 2, sk: 'sk-2', text: 'Solve |x+1| = 2x', ans: '', v: '' }], pdf: { ok: false, why: 'a PDF has no readable text, probably a scan' } };
const ctx = { ws, skills: [{ id: 'sk-2', name: 'Case separation', pct: 40, lastV: 'wrong', lastErr: 'approach' }, { id: 'sk-1', name: 'Root counting', pct: 70, inBlock: 'hesitant' }], timer: 'desk timer running, 20 min left on it', block: 'Maths revision, 35 min left', notes: '"Misconceptions"', lastSaid: '', started: '9:00 PM', minIn: 12 };

test("Iroha is told where she is: the exact last question, answers, skills, time, and that she can't read a scan", () => {
  const n = C.note(ctx);
  assert.match(n, /Your last question \(Q2, waiting for my answer\): "Solve \|x\+1\| = 2x"/);
  assert.match(n, /Q1 \[sk-1\] .*→ my answer "k > 0" → hesitant/);
  assert.match(n, /sk-2 · Case separation · 40% · last: wrong \(approach\)/);
  assert.match(n, /desk timer running, 20 min left on it\. Study block: Maths revision, 35 min left/);
  assert.match(n, /no readable PDF \(a PDF has no readable text, probably a scan\).*never invent its contents/);
  assert.match(n, /formula .*algebra .*interpretation .*approach .*concept/);
  assert.match(n, /don't give the solution straight away/);
  assert.match(n, /You may not delete notes or history, change cultivation progress, or touch accounts or private settings/);
});

test('the report counts questions answered on your own and lists the changes, not the questions asked', () => {
  const r = C.report({ ...ws, start: 0 }, [{ op: 'ask', text: 'asked Q1' }, { op: 'grade', text: 'graded Q1' }, { op: 'note', text: 'created the note' }], 42 * 60000, 'Stable.', 'iroha');
  assert.deepStrictEqual([r.n, r.indep, r.min, r.summary], [1, 1, 42, 'Stable.']);
  assert.deepStrictEqual(r.changes, ['graded Q1', 'created the note']);
});

test('what Iroha may and may not do on the desk', () => {
  const mod = html.slice(html.indexOf('<script id="kg-iroha-workspace">'), html.indexOf('</script>', html.indexOf('<script id="kg-iroha-workspace">')));
  const ops = (mod.match(/const OPS = \{([\s\S]*?)\n  \};/) || [])[1] || '';
  for (const k of ['ask', 'grade', 'note', 'misconception', 'reschedule', 'session', 'finish']) assert.match(ops, new RegExp('\\n    ' + k + '\\('), k);
  assert.doesNotMatch(ops, /\n    (delete|remove|cultivation|breakthrough|account|settings)\(/);
  assert.match(mod, /if \(who === 'iroha' && answer\)/, 'only her replies to something you typed change anything');
  assert.match(mod, /'Provisional AI assessment \(Iroha\)'/);
  const now = (html.match(/const IROHA_NOW = new Set\(\[([^\]]*)\]\)/) || [])[1] || '';
  for (const k of ['plan', 'food', 'block', 'focus']) assert.ok(now.includes(`'${k}'`), k);
  for (const k of ['set', 'dayoff', 'meds', 'exam', 'examday', 'progress', 'lecturedone', 'addchapter', 'german', 'diploma']) assert.ok(!now.includes(`'${k}'`), k + ' still waits for Apply');
});

test('the review block is kept in the saved lab data, so a refresh keeps her place', () => {
  assert.match(html, /L\(\)\.ws = \{ id: uid\(\), kind: 'review'/);
  assert.match(html, /window\.__kgTutorNote = \(\) => L\(\)\.ws \? C\.note\(ctxFor\(L\(\)\.ws\)\)/);
  assert.match(html, /setTimeout\(\(\) => \{ paint\(true\); if \(L\(\)\.ws\) attachPdf\(\); \}, 2500\)/);
});
