'use strict';
// (16 Dec 2026) a proof answer often carries the working ("total length = 4", "product = -16/5"): the final answer
// after the last "=" or "is" is read, and a fraction like -16/5 is handled, instead of only a number at the start.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const rootSrc = /const rootSum = s => \{([\s\S]*?)\n  \};/.exec(html);
const src = /const answerNum = s => \{([\s\S]*?)\n  \};/.exec(html);
const SUPD = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
const M = { num: s => { const t = String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, c => SUPD[c]).replace(/,/g, '').replace(/\s/g, '').replace(/[x×*·]10\^?/i, 'e').replace(/−/g, '-'); const m = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(t); return m ? Number(m[0]) : NaN; } };
const rootSum = new Function('return s => {' + rootSrc[1] + '\n};')();
const answerNum = new Function('SUPD', 'M', 'rootSum', 'return s => {' + src[1] + '\n};')(SUPD, M, rootSum);

test('proof answers with working are read from the final answer', () => {
  assert.strictEqual(answerNum('total length = 4'), 4);
  assert.strictEqual(answerNum('product = -16/5'), -16 / 5);
  assert.strictEqual(answerNum('belongs to [1/3, 1] U [2, 3], greatest integer is 3'), 3);
  assert.strictEqual(answerNum('-4/5 and x = 4, product = -16/5'), -16 / 5);
  assert.strictEqual(answerNum('4'), 4);
  assert.strictEqual(answerNum('-2/3'), -2 / 3);
  assert.strictEqual(answerNum('6 + root 13 + root 3'), 6 + Math.sqrt(13) + Math.sqrt(3));
  assert.strictEqual(answerNum('5 + √13'), 5 + Math.sqrt(13));
  assert.strictEqual(answerNum('1 + root 3'), 1 + Math.sqrt(3));
});

test('a proof stuck on loading can be retried or closed', () => {
  assert.match(html, /p\.state === 'loading'\) html \+= `<h3>\$\{esc\(c\.name\)\}<\/h3><p>\$\{p\.at && Date\.now\(\) - p\.at > 120000/);
  assert.match(html, /data-a="proofnew">Try again<\/button>/);
  assert.match(html, /for \(const k of \['proof', 'sprint', 'raid'\]\) if \(L\[k\] && L\[k\]\.state === 'loading'\)/);
});

test('a failed new proof can restore the last finished one', () => {
  assert.match(html, /if \(L\[kind\] && L\[kind\]\.state === 'done' && Array\.isArray\(L\[kind\]\.qs\)\) L\[kind \+ 'Prev'\] = L\[kind\];/);
  assert.match(html, /proofrestore: \(\) => \{/);
  assert.match(html, /data-a="proofrestore">Restore the last proof<\/button>/);
});

test('self-marking is gone: Iroha analyses the paper instead', () => {
  assert.ok(!html.includes('data-a="qmark"'), 'no Mark correct button');
  assert.ok(!html.includes('data-a="proofmaster"'), 'no Mark as mastered button');
  assert.ok(!html.includes('data-a="proofremark"'), 'no Re-mark this paper button');
  assert.match(html, /async function analyzeProof\(set\) \{/);
  assert.match(html, /IROHA'S ANALYSIS/);
  assert.match(html, /if \(kind === 'proof'\) \{ proofResult\(true\); analyzeProof\(set\); \}/);
});

test('a failed proof has a 24-hour cooldown before the next attempt', () => {
  assert.match(html, /set\.doneAt = Date\.now\(\)/);
  assert.match(html, /p\.doneAt \+ 24 \* 3600 \* 1000 - Date\.now\(\)/);
  assert.match(html, /Next proof in \$\{cdH\} h/);
  assert.match(html, /The cooldown stops retrying on a bad day/);
});

test('Abandon closes the proof/sprint, not the lecture study set', () => {
  assert.match(html, /setclose: b => \{ if \(b && b\.dataset && b\.dataset\.set\) \{ L\[b\.dataset\.set\] = null; save\(\); M\.render\(\); return; \} setId = ''; setCards = \[\]; M\.render\(\); \},/);
});

test('a busy AI backend is waited out and retried instead of failing the proof paper', async () => {
  const a = html.indexOf('  const sleep = ms => new Promise'), b = html.indexOf('  async function verify', a);
  assert.ok(a > 0 && b > a, 'askWait and sleep present');
  const make = ask => { const waits = []; const askWait = new Function('ask', 'setTimeout', html.slice(a, b) + '\nreturn askWait;')(ask, (fn, ms) => { waits.push(ms); fn(); }); return { askWait, waits }; };
  let calls = 0;
  const busyThenOk = make(async () => (++calls < 3 ? { error: 'busy' } : { reply: '{"q":[]}' }));
  assert.deepStrictEqual(await busyThenOk.askWait('make a paper'), { reply: '{"q":[]}' });
  assert.strictEqual(calls, 3, 'both busy errors were retried');
  assert.deepStrictEqual(busyThenOk.waits, [20000, 20000], 'each retry waits long enough for the minute limit to reset');
  let n = 0;
  const limited = make(async () => (++n < 2 ? { reply: 'Rate limited, try again soon' } : { reply: 'ok' }));
  assert.deepStrictEqual(await limited.askWait('x'), { reply: 'ok' });
  assert.strictEqual(n, 2);
});

test('getSet stops after one busy result instead of hammering the backend', async () => {
  const a = html.indexOf('  async function getSet'), b = html.indexOf('  async function writeSet', a);
  assert.ok(a > 0 && b > a, 'getSet present');
  let writes = 0;
  const getSet = new Function('M', 'writeSet', 'verify', html.slice(a, b) + '\nreturn getSet;')({}, async () => { writes++; return { error: 'busy' }; }, async () => {});
  const r = await getSet([], 10, null, { fromNotes: true });
  assert.deepStrictEqual(r, { error: 'busy' });
  assert.strictEqual(writes, 1, 'a busy backend is not hit with eight instant retries');
});

test('a notes paper is written in at most two fast requests of five problems', async () => {
  const a = html.indexOf('  async function getSet'), b = html.indexOf('  async function writeSet', a);
  const sizes = []; let checks = 0;
  const writeSet = async (chs, n) => { sizes.push(n); return { qs: Array.from({ length: n }, (_, i) => ({ t: 'q' + i, a: i })) }; };
  const verify = async qs => { checks++; qs.forEach(q => { q.chk = 'ok'; }); return qs; };
  const getSet = new Function('M', 'writeSet', 'verify', html.slice(a, b) + '\nreturn getSet;')({}, writeSet, verify);
  const r = await getSet(['m-basic-mathematics'], 10, null, { fromNotes: true, hard: true });
  assert.deepStrictEqual(sizes, [5, 5], 'all 10 problems are asked for in two short requests');
  assert.strictEqual(checks, 2, 'each five-problem answer key is double-checked once');
  assert.strictEqual(r.qs.length, 10);
  assert.ok(r.qs.every(q => q.chk === 'ok'));
});

test('a timed-out write stops at once instead of retrying eight times', async () => {
  const a = html.indexOf('  async function getSet'), b = html.indexOf('  async function writeSet', a);
  let writes = 0;
  const getSet = new Function('M', 'writeSet', 'verify', html.slice(a, b) + '\nreturn getSet;')({}, async () => { writes++; return { error: 'timeout' }; }, async () => {});
  const r = await getSet(['m-basic-mathematics'], 10, null, { fromNotes: true });
  assert.deepStrictEqual(r, { error: 'timeout' });
  assert.strictEqual(writes, 1, 'one timeout is not followed by seven more slow requests');
});

test('a timed-out answer check keeps the written paper as unverified instead of writing it again', async () => {
  const a = html.indexOf('  async function getSet'), b = html.indexOf('  async function writeSet', a);
  const writes = [];
  const writeSet = async (chs, n) => { writes.push(n); return { qs: Array.from({ length: n }, (_, i) => ({ t: 'q' + i, a: i })) }; };
  const verify = async qs => { qs.forEach(q => { q.chk = 'unknown'; }); return qs; };
  const getSet = new Function('M', 'writeSet', 'verify', html.slice(a, b) + '\nreturn getSet;')({}, writeSet, verify);
  const r = await getSet(['m-basic-mathematics'], 10, null, { fromNotes: true });
  assert.deepStrictEqual(writes, [5, 5], 'each batch is written once and not rewritten just because its check failed');
  assert.strictEqual(r.qs.length, 10);
  assert.ok(r.qs.every(q => q.unv === true && q.chk === 'unknown'), 'the paper is kept and flagged unverified');
});

test('the proof cancel handle reaches the backend as an AbortSignal, not the AbortController', () => {
  assert.match(html, /const ask = \(who, text, image, long\) => window\.__kgAsk \? window\.__kgAsk\(who, text, image, long, setSig \? setSig\.signal : null\) : Promise\.resolve\(\{ error: 'network' \}\);/);
  assert.ok(!/window\.__kgAsk\(who, text, image, long, setSig\)/.test(html), 'postChat calls signal.addEventListener, which an AbortController does not have');
});

test('Try again cancels the old proof attempt and ignores its late result', () => {
  assert.match(html, /if \(setSig && setSigKind === kind\) \{ try \{ setSig\.abort\(\); \} catch \(e\) \{\} \}/);
  assert.match(html, /setSig = typeof AbortController !== 'undefined' \? new AbortController\(\) : null;/);
  assert.match(html, /if \(!L\[kind\] \|\| L\[kind\]\.at !== at \|\| L\[kind\]\.state !== 'loading'\) return;/);
  assert.match(html, /if \(signal\) \{ if \(signal\.aborted\) \{ clearTimeout\(to\); return \{ error: "aborted" \}; \} signal\.addEventListener\("abort", onAbort, \{ once: true \}\); \}/);
  assert.match(html, /if \(signal && signal\.aborted\) return \{ error: "aborted" \};/);
  assert.match(html, /p\.err === 'timeout' \? 'The AI backend took too long to write the paper\. Tap Try again\.'/);
  assert.match(html, /long === "set" \? 90000 : long \? 55000/);
});

test('Case N answers and thousands commas are read cleanly', () => {
  assert.strictEqual(answerNum('Case 3'), 3);
  assert.strictEqual(answerNum('case #2: length is 4'), 2);
  assert.strictEqual(answerNum('1,000'), 1000);
  assert.strictEqual(answerNum('1,200/4'), 300);
});

test('Submit warns before grading comma lists or multi-number sentences, then grades on the second tap', () => {
  const m = /    setgrade: b => \{([\s\S]*?)\n    \},\n    qoverride:/.exec(html);
  assert.ok(m, 'setgrade handler present');
  const graded = [], msgs = [];
  const L = { proof: { state: 'open', qs: [
    { x: '1, 2' },
    { x: '3' },
    { x: 'length is 4 and width is 5' },
    { x: 'Case 3 gives 4' },
    { x: 'total length = 4' },
    { x: '1,000' },
    { x: '1/2, 3' },
    { x: '5 + root 13 + root 3' },
    { x: '' },
  ] } };
  const handlers = new Function('L', 'I', 'grade', 'return { setgrade: b => {' + m[1] + '\n} };')(L, msg => msgs.push(msg), kind => graded.push(kind));
  handlers.setgrade({ dataset: { set: 'proof' } });
  assert.deepStrictEqual(graded, [], 'the first Submit is held back by the warning');
  assert.strictEqual(msgs.length, 1);
  assert.match(msgs[0], /^Q1, Q3, Q7 looks like a list or sentence instead of a single number\./);
  handlers.setgrade({ dataset: { set: 'proof' } });
  assert.deepStrictEqual(graded, ['proof'], 'the second Submit grades as-is');
  assert.strictEqual(msgs.length, 1, 'the warning is shown once');
});

test('Mark as right (format slip) overrides a wrong key and recomputes the score', () => {
  const m = /    qoverride: b => \{([\s\S]*?)\n    \},\n    setclose:/.exec(html);
  assert.ok(m, 'qoverride handler present');
  const calls = [];
  const L = { proof: { qs: [{ ok: false, x: '1,2' }, { ok: true }, { ok: false }] } };
  const M = { render: () => calls.push('render'), checkStickers: () => calls.push('stickers') };
  const qoverride = new Function('L', 'proofResult', 'save', 'M', 'return b => {' + m[1] + '\n};')(L, v => calls.push('result:' + v), () => calls.push('save'), M);
  qoverride({ dataset: { set: 'proof', i: '0' } });
  assert.strictEqual(L.proof.qs[0].ok, true);
  assert.strictEqual(L.proof.qs[0].overridden, true);
  assert.strictEqual(L.proof.score, 2);
  assert.deepStrictEqual(calls, ['result:false', 'save', 'render', 'stickers']);
  qoverride({ dataset: { set: 'proof', i: '2' } });
  assert.strictEqual(L.proof.qs[2].overridden, true);
  assert.deepStrictEqual(calls.slice(4), ['result:false', 'save', 'render', 'stickers']);
});

test('the numeric answer box asks for one number and offers a format-slip override button', () => {
  assert.match(html, /placeholder="Number only \(e\.g\. 3 or 9\/2\)\$\{q\.u \? ' in ' \+ esc\(q\.u\) : ''\}"/);
  assert.match(html, /data-a="qdispute" data-set="\$\{kind\}" data-i="\$\{i\}">Dispute this key<\/button><button class="kl-ghost" data-a="qoverride" data-set="\$\{kind\}" data-i="\$\{i\}">Mark as right \(format slip\)<\/button>/);
});

test('Basic Mathematics proof papers draw from the checked questions in maths.json', async () => {
  const bankJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'maths.json'), 'utf8'));
  const a = html.indexOf('  M.bankPick = async'), b = html.indexOf('  const qbad', a);
  assert.ok(a > 0 && b > a, 'bankPick present');
  const L = { seenQ: {}, badBank: {} };
  const banks = {};
  const loadBank = async s => { banks[s] = bankJson.q; };
  const chap = () => ({ subj: 'Maths' });
  const toQ = x => x;
  const save = () => {};
  const today = () => '2026-12-21';
  const M = {};
  new Function('M', 'chap', 'loadBank', 'banks', 'L', 'toQ', 'save', 'today', html.slice(a, b) + '\nreturn M.bankPick;')(M, chap, loadBank, banks, L, toQ, save, today);
  const matched = bankJson.q.filter(x => /modulus|logarithm|log_|inequalit|\|x|wavy/i.test((x.topic || '') + ' ' + (x.t || '')));
  assert.strictEqual(matched.length, 51, 'maths.json holds the 51 checked Basic Mathematics questions');
  assert.strictEqual(bankJson.q.filter(x => x.ch === 'm-basic-mathematics').length, 0, 'none carry the m-basic-mathematics chapter id');
  const qs = await M.bankPick(['m-basic-mathematics'], 10, { hard: true });
  assert.strictEqual(qs.length, 10, 'a Basic Mathematics paper gets a full pool instead of an empty one');
  const ids = new Set(qs.map(q => q.id));
  assert.ok(qs.every(q => matched.some(x => x.id === q.id)), 'every picked question is one of the checked Basic Mathematics questions');
  assert.strictEqual(ids.size, 10);
});

test('the Chapter Proof grader eval set passes its shipping thresholds', () => {
  const { execFileSync } = require('node:child_process');
  const runner = path.join(__dirname, '..', 'evals', 'run-proof-grader-eval.cjs');
  let out;
  try { out = execFileSync(process.execPath, [runner, '--json'], { encoding: 'utf8' }); }
  catch (e) { assert.fail('eval runner exited below threshold: ' + (e.stdout || e.message)); }
  const report = JSON.parse(out);
  assert.ok(report.overall.total >= 30, 'eval set holds at least 30 cases');
  assert.ok(report.overall.passRate >= report.thresholds.minPass, `overall pass rate ${report.overall.passRate} is below ${report.thresholds.minPass}`);
  assert.ok(report.splits.regression.passRate >= report.thresholds.minRegression, `regression pass rate ${report.splits.regression.passRate} is below ${report.thresholds.minRegression}`);
});

test('a notes-only proof asks two five-question batches with distinct prompts and is flagged unverified', async () => {
  const a = html.indexOf('  async function getSet'), b = html.indexOf('  async function writeSet', a);
  const sizes = [], avoids = []; let checks = 0;
  const writeSet = async (chs, n, avoid) => {
    sizes.push(n); avoids.push(avoid);
    return { qs: Array.from({ length: n }, (_, i) => ({ t: 'q' + sizes.length + '-' + i, a: i })) };
  };
  const verify = async qs => { checks++; qs.forEach(q => { q.chk = 'ok'; }); return qs; };
  const getSet = new Function('M', 'writeSet', 'verify', html.slice(a, b) + '\nreturn getSet;')({}, writeSet, verify);
  const r = await getSet(['m-basic-mathematics'], 10, null, { fromNotes: true, hard: true, skipVerify: true });
  assert.deepStrictEqual(sizes, [5, 5], 'ten problems are requested in two fast five-problem batches');
  assert.strictEqual(checks, 0, 'a proof answer key is not double-checked');
  assert.strictEqual(r.qs.length, 10);
  assert.ok(r.qs.every(q => q.unv === true && q.chk === 'unknown'));
  assert.strictEqual(avoids[1].length, 5, 'the second batch avoids the first five questions');
});

test('postChat accepts an AbortController and startSet always releases the active proof signal', () => {
  assert.match(html, /async function postChat\(messages, context, who, ms = 15000, image, long, signal\) \{\s*signal = signal && signal\.signal \? signal\.signal : signal;/);
  assert.match(html, /const mySig = setSig;[\s\S]{0,1500}r = await getSet\(/);
  assert.match(html, /\} catch \(err\) \{\s*r = \{ error: \(err && err\.message\) \|\| 'network' \};/);
  assert.match(html, /\} finally \{\s*if \(setSig === mySig\) \{ setSig = null; setSigKind = ''; \}/);
  assert.match(html, /setclose: b => \{ if \(setSig && setSigKind === b\.dataset\.set\) \{ try \{ setSig\.abort\(\); \} catch \(e\) \{\} setSig = null; setSigKind = ''; \}/);
  assert.match(html, /\.kl-card\.kl-proof\{font-weight:400;cursor:default\}/);
});
