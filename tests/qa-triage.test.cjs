'use strict';
// Phase 2 QA triage helper (qa/phase2-triage.cjs) and harness no-op exclusions (tools/review-runs.cjs).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const triage = path.join(root, 'qa', 'phase2-triage.cjs');
function runTriage(lines) {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kg-triage-')), 'runs.jsonl');
  fs.writeFileSync(f, lines.map(l => JSON.stringify(l)).join('\n') + '\n');
  const out = execFileSync(process.execPath, [triage, f], { encoding: 'utf8' });
  const end = out.indexOf('\n}') + 2;
  return { summary: JSON.parse(out.slice(0, end)), rest: out.slice(end) };
}
test('triage dedupes by run, prefers the non-crashed record, and flags novel kinds', () => {
  const { summary, rest } = runTriage([
    { n: 101, hv: 3, crashed: true, features: 1, failed: 0, findings: [{ sev: 'S1', kind: 'error', feature: 'x', msg: 'boom' }] },
    { n: 101, hv: 3, features: 10, failed: 1, findings: [{ sev: 'S4', kind: 'tap', feature: 'y', msg: 'small' }] },
    { n: 102, hv: 3, features: 20, failed: 0, findings: [{ sev: 'S3', kind: 'noop', feature: 'a:conf', msg: 'changed nothing' }] },
  ]);
  assert.strictEqual(summary.records, 2);
  assert.strictEqual(summary.runs, '101..102');
  assert.deepStrictEqual(summary.crashed, []);
  assert.deepStrictEqual(summary.missing, []);
  assert.strictEqual(summary.features, 30);
  assert.strictEqual(summary.findings, 2);
  assert.deepStrictEqual(summary.kinds, { tap: 1, noop: 1 });
  assert.strictEqual(summary.novel, 1);
  assert.match(rest, /NOVEL run 102 S3 noop a:conf/);
});
test('triage reports missing run numbers between the first and last run', () => {
  const { summary } = runTriage([
    { n: 101, hv: 3, features: 0, failed: 0, findings: [] },
    { n: 103, hv: 3, features: 0, failed: 0, findings: [] },
  ]);
  assert.deepStrictEqual(summary.missing, [102]);
});
test('harness no-op exclusions skip idempotent summon and Start reviews, keep confidence clicks', () => {
  const src = fs.readFileSync(path.join(root, 'tools', 'review-runs.cjs'), 'utf8');
  const m = /const NOOP_SKIP = (\/[\s\S]*?\/i);/.exec(src);
  assert.ok(m, 'NOOP_SKIP regex present');
  const skip = new RegExp(m[1].slice(1, m[1].lastIndexOf('/')), 'i');
  assert.ok(skip.test('a:summon ⚔ Fight'));
  assert.ok(skip.test('a:kgsrgo Start reviews'));
  assert.ok(skip.test('a:stk 📊 First Mock'));
  assert.ok(skip.test('a:weekidea Ask Iroha for one idea'));
  assert.ok(skip.test('a:qconf sure'));
  assert.ok(skip.test('a:kgcdir Choose folder'));
  assert.ok(!skip.test('a:conf Okay'));
});
test('harness re-checks cover after scrolling and dismisses dialog popups inside the dialog', () => {
  const src = fs.readFileSync(path.join(root, 'tools', 'review-runs.cjs'), 'utf8');
  assert.match(src, /el\.scrollIntoView\(\{ block: 'center', inline: 'nearest' \}\); r = el\.getBoundingClientRect\(\)/);
  assert.match(src, /o\.matches\('#kg-news,#kg-one,#fy-pop,\[role=dialog\],\[aria-modal=true\]'\)/);
  assert.match(src, /order\.push\('overlay ' \+ \(res \|\| cover\)\)/);
});
test('harness fingerprint hashes storage contents and form-noop checks only the first submit', () => {
  const src = fs.readFileSync(path.join(root, 'tools', 'review-runs.cjs'), 'utf8');
  assert.match(src, /mix\(k \+ '=' \+ v\)/);
  assert.match(src, /if \(fBefore && hits\[curFeature\] === 1\)/);
});
test('harness only flags a no-op when the click actually landed', () => {
  const src = fs.readFileSync(path.join(root, 'tools', 'review-runs.cjs'), 'utf8');
  assert.match(src, /const acted = await act\(c, how\);\s*if \(!acted\)/);
  assert.match(src, /if \(beforeFP && acted\)/);
});
test('harness relaunches a dead browser between runs and waits out slow-network responses for any action', () => {
  const src = fs.readFileSync(path.join(root, 'tools', 'review-runs.cjs'), 'utf8');
  assert.match(src, /if \(!browser\.isConnected\(\)\)[^\n]*browser = await chromium\.launch\(launchOpts\)/);
  assert.match(src, /if \(S\.D === 'slow' && afterFP === beforeFP\) \{ for \(let k = 0; k < 24/);
  assert.doesNotMatch(src, /c\.key === 'a:syncpush'/);
});
test('harness only flags the first press of a control per run and skips the AI verdict action', () => {
  const src = fs.readFileSync(path.join(root, 'tools', 'review-runs.cjs'), 'utf8');
  assert.match(src, /clicked = new Map\(\), pressed = new Set\(\);/);
  assert.ok(src.indexOf('pressed = new Set()') < src.indexOf('for (const [sec, tab] of visits)'), 'pressed tracker spans the whole run, not one visit');
  assert.match(src, /const repeat = pressed\.has\(c\.key\); pressed\.add\(c\.key\);/);
  assert.match(src, /c\.key !== 'a:tab' && !repeat && !NOOP_SKIP\.test/);
  const skip = src.match(/const NOOP_SKIP = (\/[^\n]+\/i);/);
  assert.ok(skip, 'NOOP_SKIP regex present');
  assert.ok(new RegExp(skip[1].slice(1, -2), 'i').test('a:verdict Ask for their verdict'));
  assert.ok(new RegExp(skip[1].slice(1, -2), 'i').test('a:watch 👁 Screen watch: start or stop'));
  assert.ok(new RegExp(skip[1].slice(1, -2), 'i').test('a:kgnotesclear Clear'));
  assert.ok(new RegExp(skip[1].slice(1, -2), 'i').test('a:syncpush Save to cloud now'));
  assert.ok(new RegExp(skip[1].slice(1, -2), 'i').test('a:syncpull Load from cloud'));
});
test('harness single-clicks inputs instead of double-clicking them in rushed mode', () => {
  const src = fs.readFileSync(path.join(root, 'tools', 'review-runs.cjs'), 'utf8');
  assert.match(src, /else if \(how === 'dbl' && c\.tag !== 'INPUT'\) \{ await p\.dblclick\(sel, \{ timeout: 1500, force: true \}\);/);
  assert.doesNotMatch(src, /else if \(how === 'dbl'\) \{ await p\.dblclick/);
});
test('check waits for domcontentloaded before sampling the page', () => {
  const src = fs.readFileSync(path.join(root, 'tools', 'review-runs.cjs'), 'utf8');
  assert.match(src, /const check = async \(page, who, label\) => \{\s*await page\.waitForLoadState\('domcontentloaded'\)\.catch\(\(\) => \{\}\);\s*let r; try \{ r = await page\.evaluate\(pageCheck/);
});
test('form-noop is skipped when the submit triggered a file download', () => {
  const src = fs.readFileSync(path.join(root, 'tools', 'review-runs.cjs'), 'utf8');
  assert.match(src, /p\.on\('download', dl => \{ downloads\+\+; dl\.path\(\)/);
  assert.match(src, /const fd0 = dialogs\.length, dl0 = downloads, fBefore =/);
  assert.match(src, /if \(fAfter && fAfter === fBefore && dialogs\.length === fd0 && downloads === dl0\) \{ const fd = bad\('S3', 'form-noop'/);
});
test('covered check scrolls partially clipped elements before deciding the click point', () => {
  const src = fs.readFileSync(path.join(root, 'tools', 'review-runs.cjs'), 'utf8');
  assert.match(src, /if \(r\.bottom < 0 \|\| r\.top > innerHeight \|\| r\.right < 0 \|\| r\.left > innerWidth \|\| r\.bottom > innerHeight \|\| r\.right > innerWidth\) \{ el\.scrollIntoView/);
});
