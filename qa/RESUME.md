# Resume notes — 600-run browser QA mission

## State as of Phase 1 completion

- Code: `main` at `b0a256b`; no code changes from Phase 1 triage.
- Phase 1 (runs 1–100): complete, 0 unresolved crashes, 0 confirmed app bugs. Deliverables in `qa/` (`run-log.csv`, `feature-inventory.csv`, `button-inventory.csv`, `bug-log.csv`, `phase-1-report.md`).
- Phase 2 (runs 101–600): background job `qa-phase2` started, output in `/tmp/kg-phase2/runs.jsonl` (one JSON record per run, appended; evidence in `/tmp/kg-phase2/evidence/run-N/`).
- Phase 2 is a sweep only: when a batch finishes or findings accumulate, a session must triage `runs.jsonl`, fix confirmed bugs, add regression tests to existing test files, commit, then continue.

## Exact commands

Run one batch of 10 runs (resumes automatically after the last completed run in `runs.jsonl`):

```bash
mkdir -p /tmp/kg-phase2 && cd /vercel/sandbox/repo
NODE_PATH=/tmp/pw/node_modules PLAYWRIGHT_BROWSERS_PATH=/tmp/pw-browsers bash qa/phase2-loop.sh
```

Re-run a crashed run N with its original scenario:

```bash
NODE_PATH=/tmp/pw/node_modules PLAYWRIGHT_BROWSERS_PATH=/tmp/pw-browsers \
  node tools/review-runs.cjs --from=N --to=N --seed=20261212 --out=/tmp/kg-phase2
```

Single run replay (triage): same command with `--from=N --to=N --seed=20261212 --out=/tmp/replayN`.

Checks before reporting any fix:

```bash
cd /vercel/sandbox/repo
node --test tests/*.test.cjs
node evals/run-proof-grader-eval.cjs
```

## Known harness artifacts (do not re-triage as bugs)

Harness v3 (records with `"hv": 3`, starting at run 121) fixed the first five items below: it waits 3.2 s for the `KgBack.check()` timer before snapshots, filters expected relay `ERR_CONNECTION_REFUSED` noise, only flags storage keys that previously parsed as JSON, matches `null point/vector/...` as content, and tolerates escaped quotes with longer Iroha waits. It also adds behaviour checks: `noop` and `form-noop` are real findings (review them), and covered controls are activated by DOM click so a floating panel no longer swallows clicks.

Artifact list for records without `hv` (runs before v3):

- `reload` S1 "changed across a reload (N → N chars)": `KgBack.check()` timer at `index.html:26195` fires at 2.5 s, after the harness snapshot.
- `console` S2 `ERR_CONNECTION_REFUSED`: optional local relay `localhost:8787` is not running.
- `text` "shows null": physics topic "null point" is real content.
- `storage` `kg-ai-backend-url`: raw string by design; hostile `{` input trips the harness JSON probe.
- `iroha` no question asked under `D=slow` or `E=hostile`: AI stub timing/quoting limit.
- `tap` S4 under-32 px targets: real minor accessibility list, no functional failure.
- `count` S2 view-not-redrawn: transient mid-flush flag; live probes show correct values. The navigation part (hashchange/popstate/programmatic `MoonLab.show` while a view was stale) is fixed in `index.html` and covered by `tests/desk-bus.test.cjs`.

## Phase 2 triage checklist

0. Quick status and novel-class scan: `node qa/phase2-triage.cjs` (reads `/tmp/kg-phase2/runs.jsonl`, dedupes by run, lists missing/crashed runs and any finding kind outside the known artifact list).
1. Aggregate new records: `cat /tmp/kg-phase2/runs.jsonl` (dedupe by `n`, prefer non-crashed).
2. Retry any crashed runs with their original seed/scenario.
3. For any finding class not in the artifact list above, replay its run with `--from=N --to=N --seed=20261212 --out=/tmp/replayN` and inspect `evidence/run-N/f*.png` and `.json`.
4. Confirmed bug: minimal fix in `index.html` (or `universe/`), regression test appended to the matching existing `tests/*.test.cjs`, run full suite and grader eval, commit.
5. Update `qa/bug-log.csv` and `qa/changelog.md`.
