# Phase 1 QA sweep report — 100 browser-simulation runs

- Repository: anonymoussouss-max/studying
- Code under test: `main` at commit `b0a256b` (no code changes were made in this pass)
- Harness: `tools/review-runs.cjs` (Playwright Chromium, three browser profiles, local static server, stubbed AI backend, local Pavilion room, randomized scenario matrix A–E, timezone `Asia/Kolkata`, seeded per run)
- Runs: 101 executed (runs 1–100 plus one retry batch), 100 valid, 0 unresolved crashes. Run 67 was additionally replayed with its exact seed as a triage check.

## Results

| Metric | Value |
| --- | --- |
| Valid runs | 100 |
| Features walked (sum) | 21,803 (avg 218 per run) |
| Distinct features / controls clicked (page + key) | 2,444 features / 2,669 button-like controls |
| Checks failed (features with at least one finding) | 601 |
| Findings | 1,082 — S1 47, S2 547, S3 1, S4 487 |
| Confirmed app bugs | 0 |
| Sum of run durations | 20,027 s (avg 200 s, max 554 s) |

Finding sources:

- S4 tap target too small: 487 findings in 55 runs (413 of the 601 failed checks).
- S2 wrong console error: 438 findings in 20 runs, all `net::ERR_CONNECTION_REFUSED` to the optional local relay at `localhost:8787`.
- S2 view not redrawn after a desk change: 105 findings in 79 runs (stale redraw timing race).
- S1 data changed across reload: 38 findings in 13 runs (due-date spread timer).
- S1 backup roundtrip: 7 findings in run 13 only.
- S1 load timeout: 2 findings (page.goto 30 s timeout under parallel load).
- S2 Iroha review block asked no question: 2 findings (AI stub timing / hostile-quote input).
- S2 text `null`, storage unparseable, S3 sideways scroll: 1 each.

## Triage of every finding class

| Class | Count | Verdict | Evidence |
| --- | --- | --- | --- |
| Tap targets under 32 px (`tap`, S4) | 487 | Open minor accessibility item, not a functional bug. Recurring targets: `StudyStudy` tab pills 39×22, 17×17 inputs, `LIVE · 1 viewer` chip 107×17, `To Iroha ⇄` 93×27, `To Kaguya ⇄` 108×27, `Seen it` 24×44, `Coins` 75×31. | Harness tap check messages; see `bug-log.csv` BUG-001 |
| Console errors (`console`, S2) | 438 | Environment noise. Optional local chat relay not running in the test environment. | 100% of messages are `ERR_CONNECTION_REFUSED` |
| View not redrawn (`count`, S2) | 105 | Transient stale-flag race in habit/lab/sun views; views redraw on the desk-changed flush (120 ms) and `retry()`. Live probe on the preview showed `KgDue.count()` and `pinLine()` matching immediately after the due-date spread and undo (20 → 5 → 20). | `index.html:5449-5457` (`KgDesk` bus); probe output |
| Reload diffs (`reload`, S1) | 38 | Harness timing artifact. `KgBack.check()` runs on a 2.5 s timeout after load (`index.html:26195`) and re-dates overdue items once per day. The harness snapshots storage before and after the timer; data length is identical. | Reproduced on preview: lecture due date 12-11 → 12-12 |
| Backup roundtrip (`backup`, S1) | 7 | One-off environment race in run 13; not reproducible. A standalone fresh-profile roundtrip (`buildFull` → `fullRestore`, dialogs accepted, clock advanced, 2,000 ms) restored all 8 seeded lectures; an exact replay of run 13 was clean. | Standalone roundtrip and replay logs |
| Load timeout (`load`, S1) | 2 | Environment noise under parallel browser load; the affected runs were retried and passed. | Run records for runs 96 and 99 |
| Iroha review block (`iroha`, S2) | 2 | AI-stub timing/format artifact. Run 20 used `D=slow` (AI reply delay vs the harness 10 s wait); run 48 used `E=hostile` (quotes in text break the stub's ask regex). The flow passed in 98/100 runs. | Run 20 and 48 scenario records |
| Text `null` (`text`, S2) | 1 | False positive. The physics question's sub-skill is literally `error diagnosis — null point` (electrostatic null point, `physics.json` `p-electrostatics-v2-bias-a3f47a7607187387`). | Run 35 screenshot `f11.png` |
| Storage unparseable (`storage`, S2) | 1 | Harness false positive. `kg-ai-backend-url` is intentionally a raw URL string; the hostile form input `{...}` starts with `{`, so the harness JSON-parse probe reports it. | Run 48 `form:kgbackendurl` |
| Sideways scroll (`layout`, S3) | 1 | Not reproduced. Run 67 at 1280 px had scroll width 1990 px (widest `p.kl-eyebrow`); an exact seed replay (`--seed=20261212`, run 67, seed 20791785) produced 0 findings. Likely a transient drawer slide-in frame. | Replay `/tmp/replay67`: 214 features, 0 findings |

No confirmed app bug was found, so no code or tests were changed in this pass.

## Checks run on the final code

- `node --test tests/*.test.cjs` — 1083 tests, 1083 pass, 0 fail (exit 0).
- `node evals/run-proof-grader-eval.cjs` — overall and regression thresholds PASS (46/46 cases), cost $0.

## Deliverables

- `qa/run-log.csv` — 100 rows: run id, seed, scenario, features checked, failed checks, findings, duration.
- `qa/feature-inventory.csv` — 2,444 features with page(s), runs exercised, times walked, failed-run count.
- `qa/button-inventory.csv` — 2,669 page + control pairs clicked across the 100 runs, with label, run count and click count.
- `qa/bug-log.csv` — 10 grouped issue classes with severity, runs, occurrences, sample evidence and triage status.

## Open items

- Accessibility (minor): 487 small touch targets (< 32 px) remain unfixed. No functional failure observed; fixing would be a UI sizing pass.
- Not reproduced: one transient sideways scroll during a drawer transition (run 67).
- Harness accuracy: `tools/review-runs.cjs` snapshots reload/backup storage without waiting for the 2.5 s `KgBack.check()` timer, which creates false S1 reload findings; it also probes every localStorage value as JSON.
- Phase 2 (runs 101–600): see `qa/RESUME.md`.
