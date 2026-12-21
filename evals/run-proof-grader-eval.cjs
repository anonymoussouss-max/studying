'use strict';
// Evaluates the Chapter Proof numeric answer reader and the format-slip submit guard
// against evals/chapter-proof-grader.jsonl. This is deterministic local logic (no model
// calls), so cost is $0 and latency is the local run time per case.
//
// Usage: node evals/run-proof-grader-eval.cjs [--html index.html] [--dataset file.jsonl]
//        [--min-pass 0.95] [--min-regression 1.0] [--json] [--verbose]
// Exits non-zero when the overall or regression-slice pass rate is below its threshold.
const fs = require('fs');
const path = require('path');

function parseArgs(argv) {
  const opts = {
    html: path.join(__dirname, '..', 'index.html'),
    dataset: path.join(__dirname, 'chapter-proof-grader.jsonl'),
    minPass: 0.95,
    minRegression: 1.0,
    json: false,
    verbose: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--html') opts.html = argv[++i];
    else if (a === '--dataset') opts.dataset = argv[++i];
    else if (a === '--min-pass') opts.minPass = Number(argv[++i]);
    else if (a === '--min-regression') opts.minRegression = Number(argv[++i]);
    else if (a === '--json') opts.json = true;
    else if (a === '--verbose') opts.verbose = true;
    else throw new Error('unknown argument: ' + a);
  }
  return opts;
}

const SUPD = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
const M = {
  num: s => {
    const t = String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, c => SUPD[c]).replace(/,/g, '').replace(/\s/g, '').replace(/[x×*·]10\^?/i, 'e').replace(/−/g, '-');
    const m = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(t);
    return m ? Number(m[0]) : NaN;
  },
};

function loadGrader(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8').replace(/\r\n/g, '\n');
  const rootSrc = /const rootSum = s => \{([\s\S]*?)\n  \};/.exec(html);
  const src = /const answerNum = s => \{([\s\S]*?)\n  \};/.exec(html);
  if (!rootSrc || !src) throw new Error('answerNum/rootSum not found in ' + htmlPath);
  const rootSum = new Function('return s => {' + rootSrc[1] + '\n};')();
  const answerNum = new Function('SUPD', 'M', 'rootSum', 'return s => {' + src[1] + '\n};')(SUPD, M, rootSum);
  const guard = /    setgrade: b => \{([\s\S]*?)\n    \},\n    qoverride:/.exec(html);
  const makeGuard = guard
    ? new Function('L', 'I', 'grade', 'return { setgrade: b => {' + guard[1] + '\n} };')
    : null;
  return { answerNum, makeGuard };
}

function closeEnough(actual, expected) {
  if (Number.isNaN(actual) || Number.isNaN(expected)) return false;
  return Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected));
}

function pct(n) { return (n * 100).toFixed(1) + '%'; }

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const { answerNum, makeGuard } = loadGrader(opts.html);
  const cases = fs.readFileSync(opts.dataset, 'utf8').split(/\r?\n/).filter(Boolean).map((line, i) => {
    try { return JSON.parse(line); } catch (e) { throw new Error('bad JSONL line ' + (i + 1) + ': ' + e.message); }
  });
  const results = [];
  const startedAll = process.hrtime.bigint();
  for (const c of cases) {
    const t0 = process.hrtime.bigint();
    const actualNum = answerNum(c.input);
    let warning = false, firstGraded = true, secondGraded = true;
    if (makeGuard) {
      const msgs = [];
      const L = { proof: { state: 'open', qs: [{ x: c.input }] } };
      let graded = false;
      const h = makeGuard(L, m => msgs.push(m), () => { graded = true; });
      h.setgrade({ dataset: { set: 'proof' } });
      warning = msgs.length > 0;
      firstGraded = graded;
      if (warning) {
        graded = false;
        h.setgrade({ dataset: { set: 'proof' } });
        secondGraded = graded;
      }
    }
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    const answerOk = c.expected.answerNum === null ? true : closeEnough(actualNum, c.expected.answerNum);
    const warningOk = warning === c.expected.warning && (c.expected.warning ? (!firstGraded && secondGraded) : firstGraded);
    results.push({
      id: c.id, input: c.input, tags: c.tags, split: c.split,
      expected: c.expected, actual: { answerNum: Number.isNaN(actualNum) ? null : actualNum, warning, firstGraded, secondGraded },
      pass: answerOk && warningOk, answerOk, warningOk, ms,
    });
  }
  const totalMs = Number(process.hrtime.bigint() - startedAll) / 1e6;
  const lat = results.map(r => r.ms).sort((a, b) => a - b);
  const q = p => lat.length ? lat[Math.min(lat.length - 1, Math.floor(p * lat.length))] : 0;

  const agg = list => {
    const passed = list.filter(r => r.pass).length;
    return { total: list.length, passed, passRate: list.length ? passed / list.length : 1 };
  };
  const tags = {};
  for (const r of results) for (const t of r.tags) (tags[t] = tags[t] || []).push(r);
  const perTag = {};
  for (const [t, list] of Object.entries(tags).sort()) perTag[t] = agg(list);
  const splits = {};
  for (const s of ['dev', 'regression']) splits[s] = agg(results.filter(r => r.split === s));
  const overall = agg(results);
  const thresholds = { minPass: opts.minPass, minRegression: opts.minRegression };
  const thresholdPass = overall.passRate >= thresholds.minPass && splits.regression.passRate >= thresholds.minRegression;
  const report = {
    grader: opts.html,
    dataset: opts.dataset,
    guard: makeGuard ? 'present' : 'absent',
    overall, splits, tags: perTag,
    latency: {
      totalMs: +totalMs.toFixed(2),
      meanMs: +(totalMs / results.length).toFixed(3),
      p50Ms: +q(0.5).toFixed(3),
      p95Ms: +q(0.95).toFixed(3),
      maxMs: +Math.max(...lat).toFixed(3),
    },
    costUsd: 0,
    costNote: 'deterministic local grader logic; no model calls',
    thresholds,
    thresholdPass,
    failures: results.filter(r => !r.pass).map(r => ({ id: r.id, input: r.input, expected: r.expected, actual: r.actual, answerOk: r.answerOk, warningOk: r.warningOk })),
  };

  if (opts.json) {
    process.stdout.write(JSON.stringify(report) + '\n');
  } else {
    console.log('Chapter Proof grader eval — ' + report.grader + (report.guard === 'absent' ? ' (no format guard found)' : ''));
    console.log('cases: ' + overall.total + ' | overall: ' + overall.passed + '/' + overall.total + ' (' + pct(overall.passRate) + ')');
    console.log('splits: dev ' + pct(splits.dev.passRate) + ' (' + splits.dev.passed + '/' + splits.dev.total + ') | regression ' + pct(splits.regression.passRate) + ' (' + splits.regression.passed + '/' + splits.regression.total + ')');
    console.log('per tag:');
    for (const [t, a] of Object.entries(perTag)) console.log('  ' + t.padEnd(24) + pct(a.passRate) + ' (' + a.passed + '/' + a.total + ')');
    console.log('latency: total ' + report.latency.totalMs + ' ms | mean ' + report.latency.meanMs + ' ms | p50 ' + report.latency.p50Ms + ' ms | p95 ' + report.latency.p95Ms + ' ms | cost $0');
    console.log('thresholds: overall >= ' + pct(thresholds.minPass) + ', regression >= ' + pct(thresholds.minRegression) + ' — ' + (thresholdPass ? 'PASS' : 'FAIL'));
    if (report.failures.length) {
      console.log('failures:');
      for (const f of report.failures) console.log('  ' + f.id + ' ' + JSON.stringify(f.input) + ' expected ' + JSON.stringify(f.expected) + ' got ' + JSON.stringify(f.actual));
    }
  }
  process.exit(thresholdPass ? 0 : 1);
}

main();
