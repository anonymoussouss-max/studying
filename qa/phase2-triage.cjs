'use strict';
// Triage helper for Phase 2 sweep records (/tmp/kg-phase2/runs.jsonl by default).
// Usage: node qa/phase2-triage.cjs [runs.jsonl]
const fs = require('fs');
const p = process.argv[2] || '/tmp/kg-phase2/runs.jsonl';
if (!fs.existsSync(p)) { console.log('no records yet at ' + p); process.exit(0); }
const byN = new Map();
for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
  if (!line.trim()) continue;
  let r; try { r = JSON.parse(line); } catch (e) { continue; }
  if (!r || !r.n) continue;
  const prev = byN.get(r.n);
  if (!prev || (prev.crashed && !r.crashed)) byN.set(r.n, r);
}
const recs = [...byN.values()].sort((a, b) => a.n - b.n);
// harness v3 (hv >= 3): behaviour checks add noop / form-noop. console / count / reload findings in
// earlier runs are known harness artifacts (relay refused, shared storage, KgBack 2.5 s timer landing late).
const KNOWN = new Set(['console', 'tap', 'count', 'reload', 'backup', 'load', 'iroha', 'text', 'storage', 'layout']);
const kinds = {}, kindsV3 = {}, novel = [], sev = {}, v3runs = [];
for (const r of recs) {
  if (r.hv >= 3) v3runs.push(r.n);
  for (const f of r.findings || []) {
    kinds[f.kind] = (kinds[f.kind] || 0) + 1;
    sev[f.sev] = (sev[f.sev] || 0) + 1;
    if (r.hv >= 3) kindsV3[f.kind] = (kindsV3[f.kind] || 0) + 1;
    if (!KNOWN.has(f.kind)) novel.push({ run: r.n, ...f });
  }
}
const crashed = recs.filter(r => r.crashed).map(r => r.n);
const nums = recs.map(r => r.n);
const missing = [];
for (let n = 101; n <= Math.max(...nums, 101); n++) if (!byN.has(n)) missing.push(n);
console.log(JSON.stringify({
  records: recs.length,
  runs: nums.length ? `${nums[0]}..${nums[nums.length - 1]}` : '',
  crashed, missing,
  features: recs.reduce((s, r) => s + (r.features || 0), 0),
  failedChecks: recs.reduce((s, r) => s + (r.failed || 0), 0),
  findings: recs.reduce((s, r) => s + (r.findings || []).length, 0),
  sev, kinds, v3runs: v3runs.length ? `${v3runs[0]}..${v3runs[v3runs.length - 1]} (${v3runs.length})` : 'none', kindsV3, novel: novel.length,
}, null, 1));
for (const f of novel.slice(0, 40)) console.log(`NOVEL run ${f.run} ${f.sev} ${f.kind} ${f.feature} | ${String(f.msg).slice(0, 160)} | ${f.evidence || ''}`);
