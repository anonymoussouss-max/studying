# QA changelog

## Phase 1 — runs 1–100 (code at `b0a256b`)

- No code changes. All 1,082 findings triaged into 10 classes; none confirmed as an app bug (see `qa/phase-1-report.md` and `qa/bug-log.csv`).
- Open minor: 487 touch targets under 32 px (S4 accessibility), unfixed.
- Added QA records under `qa/`: `run-log.csv`, `feature-inventory.csv`, `button-inventory.csv`, `bug-log.csv`, `phase-1-report.md`, `RESUME.md`, `phase2-loop.sh`.

## Phase 2 — runs 101–600

- Job `qa-phase2` running `qa/phase2-loop.sh` (output `/tmp/kg-phase2/runs.jsonl`).
- Triage helper added: `qa/phase2-triage.cjs`.
- Runs 101–103: 19 findings, all known artifact classes (tap, stale redraw, reload timer); 0 novel.

## Phase 2 re-audit + harness v3 (22 Dec 2026)

- Re-audit of soft-dismissed classes with live repros:
  - stale view ("view not redrawn"): confirmed narrow bug — navigation without a click (`location.hash`, back/forward, programmatic `MoonLab.show`) left a view stale while visible. Fixed in `index.html` (`KgDesk` retries on `hashchange`, `popstate` and wrapped `MoonLab.show`); pinned by `tests/desk-bus.test.cjs` test "navigation without a click (hashchange, popstate, programmatic MoonLab.show) redraws stale views" (fails on old code, passes on fix).
  - backup restore one-off (run 13): not reproducible — 24 sequential fresh-profile export/restore roundtrips, 0 failures, all key lengths identical. `fullRestore` aborts safely with an alert if the recovery copy fails. Harness now waits for the reload, checks the fresh-profile state after it, and reports an explicit "restore was refused" finding when the alert aborts the restore.
  - sideways scroll at 1280 (run 67): not reproduced on exact replay or systematic sweep of every section/tab at 1280×800. Left as observation only.
- `tools/review-runs.cjs` v3 (records carry `hv: 3`, first appear at run 121+):
  - waits 3.2 s for the `KgBack.check()` timer before snapshots so reload diffs are real;
  - filters expected `net::ERR_CONNECTION_REFUSED` relay noise and only flags JSON storage keys that previously parsed;
  - `"null point/vector/space/cline"` text no longer flagged;
  - AI stub regexes tolerate escaped quotes; Iroha waits extended;
  - covered controls are activated through a DOM click instead of a force-click onto the floating panel;
  - new behaviour checks: `noop` (action with identical fingerprint: text, DOM state/classes/inputs, tab, dialogs, storage, L) and `form-noop` (valid form submit changes nothing); already-pressed controls, invalid forms and actions that opened a confirm dialog are excluded;
  - `data-rvid` / `data-rvform` tags are cleared before each pass (they used to restart at `c0`/`f0` while old elements kept their tag, so a click could hit a stale element from an earlier tab — the cause of the first smoke run's 20 no-op findings).
- `qa/phase2-triage.cjs`: reports `v3runs` and `kindsV3` separately.

## Phase 2 triage — runs 119–126 (22 Dec 2026)

- Triage via `node qa/phase2-triage.cjs`: 6 v3 runs (121–126), 0 crashed, 0 missing, 0 confirmed app bugs.
- Three `noop` (S3) findings triaged, all harness/config-side, no app change:
  - run 121 `a:conf "Okay"` on library/chapters: not reproduced on replay (harness now only flags a no-op when the click actually landed — `acted` check in `tools/review-runs.cjs`).
  - run 124 `a:kgsrgo "Start reviews"`: `srStart` routes to the spaced-reviews tab or only shows a companion bubble when that tab is already open; no state change by design. Added `a:kgsrgo` to `NOOP_SKIP`.
  - run 125 `a:summon "⚔ Fight"`: re-summoning an already-active boss only rewrites identical fields (`Object.assign`), so storage and DOM are identical by design. Added `a:summon` to `NOOP_SKIP`.
- Known artifact classes still dominate (tap targets under 32 px, stale view count, reload timer, expected relay console noise).

## Phase 2 triage — runs 121–139 (22 Dec 2026)

- Triage via `node qa/phase2-triage.cjs`: runs through 139, 0 crashed, 0 missing, 0 confirmed app bugs.
- Harness hardening in `tools/review-runs.cjs` (applies from the next batch process, runs 141+):
  - `behaveFP` now hashes the full contents of `localStorage`, not just value lengths, so state changes that keep the same byte length (e.g. confidence digit 3→4) are seen.
  - `form-noop` checks only the first submit of each form per run: resubmitting unchanged preferences repeats the same "Saved…" status and identical storage by design (verified live on `learningprefs`: first submit changes text and storage).
  - `NOOP_SKIP` adds `a:stk` (sticker banter) and `a:weekidea` (AI idea request): both only give companion-bubble feedback, which is silent when the companion is muted or offline.
- New no-op findings triaged from runs 130–138, all harness artifacts, no app change:
  - `a:conf` (runs 121, 136): confidence dots change only `on` classes and same-length storage — live probe confirmed the state changes. Covered by the storage-content hash.
  - `a:stk` (run 130): sticker banter suppressed while muted/on break; `a:lecset` (run 132): study set renders correctly on the notes tab (probe shows `.kg-studyset` and changed text); `a:weekidea` (run 134): offline AI request ends in a companion bubble only.
  - `form:learningprefs` (run 138): resubmission of unchanged prefs.
- `tests/qa-triage.test.cjs` extended (5 tests, 1089 total passing).

## Phase 2 triage — runs 140–151 (22 Dec 2026)

- Triage: runs through 151, 0 crashed, 0 missing, 0 confirmed app bugs. All no-op/form-noop findings traced to harness click/overlay issues, not app behaviour.
- `tools/review-runs.cjs` fixes (apply to the next batch process):
  - `act` scrolls an off-screen target into view before the cover check (it previously checked first, then Playwright scrolled and the forced click landed on a fixed overlay such as `kdl-box`).
  - Overlay closer now clicks the dismiss button inside real dialog popups (`#kg-news`, `#kg-one`, `#fy-pop`, `role=dialog`, `aria-modal`) — Escape does not close the bottom-right "What's new" panel (`#kg-news`, `index.html:26037-26043`) — and falls back to Escape for non-dialog panels like `kdl-box`.
  - `NOOP_SKIP` adds `a:qconf` (re-picking the already-selected choice is idempotent, `index.html:9080`) and `a:kgcdir` (OS directory picker, `index.html:25068`, cannot be answered by the harness).
- Triaged classes: `a:conf`, `a:studied`, `a:kgbook`, `a:kglecrev`, `a:kglecdel`, `a:cskstat` (run 141–145) were clicks landing on the leftover `kdl-box`/`kg-news` overlay; `a:cskstat` and `a:kglecdel` are also `confirm()`-gated; `a:verdict` is an AI verdict request handled like `a:weekidea`.
- `tests/qa-triage.test.cjs`: 7 tests, full suite 1090 passing.

## Phase 2 triage — runs 152–160 (22 Dec 2026)

- Triage: 52 valid records (101–152), runs 153–160 crashed and were dropped from `runs.jsonl` (backup `runs.jsonl.bak-crashed`) so the loop re-runs them; 0 confirmed app bugs.
- The batch process died after run 152 (`page.waitForTimeout: Target page, context or browser has been closed`) and every later run failed at `newContext` because a single Chromium process was shared across the batch. `tools/review-runs.cjs` now relaunches the browser between runs when `browser.isConnected()` is false.
- Run 152 `a:syncpush "Save to cloud now"` (settings/sync, slow network): `push()` (`index.html:9508`) does a GET then a POST to the sync endpoint; the harness route delays each by 0.8–3.3 s, so the sync message rendered after the 0.95 s fingerprint window. In the `slow` network profile the no-op check now keeps polling up to ~9.6 s before flagging any control, since any async response can land late.
- `tests/qa-triage.test.cjs`: new test for the browser relaunch and slow-network polling; full suite 1091 passing. Sweep resumed from run 153.

## Phase 2 triage — runs 153–166 (22 Dec 2026)

- Triage: 66 valid records (101–166), 0 crashed, 0 missing, 0 confirmed app bugs.
- Only two novel findings, both harness-side:
  - Run 153 `a:verdict "Ask for their verdict"` on progress/rank (aierror scenario): same companion/AI feedback class as `a:weekidea`; added to `NOOP_SKIP`.
  - Run 156 `a:syncpull "Load from cloud"` on settings/sync (conflict scenario): re-pressing the button when the cloud copy is empty just re-renders the same "Nothing saved under this code yet." message (`index.html:9524`), so the repeat press legitimately changes nothing. A live probe confirmed the first press does set the message. The no-op check now only looks at the first press of each control within a tab visit (`pressed` set), so idempotent repeat presses are not flagged as no-ops.
- `tests/qa-triage.test.cjs`: new test for the first-press rule and the verdict exclusion; sweep continues.

## Phase 2 triage — runs 167–180 (22 Dec 2026)

- Triage: 80 valid records (101–180), 0 crashed, 0 missing, 0 confirmed app bugs.
- Only one novel finding, harness-side: run 169 `a:watch "👁 Screen watch: start or stop"` on settings/companions (normal network). Live probe on the local app origin: headless Chromium rejects `navigator.mediaDevices.getDisplayMedia` with `NotSupportedError: Not supported` (no screen picker), and `startWatch()` (`index.html:7848`) deliberately swallows a cancelled/unsupported share, so nothing changes. Same class as `a:kgcdir` (OS directory picker); added to `NOOP_SKIP`.
- `tests/qa-triage.test.cjs` asserts the `a:watch` exclusion; sweep continues from run 181.

## Phase 2 triage — runs 181–193 (22 Dec 2026)

- Triage: 93 valid records (101–193), 0 crashed, 0 missing, 0 confirmed app bugs.
- No novel findings: every finding in runs 181–193 is in a known class (tap, count, reload, console, iroha). No harness or changelog code change this pass; sweep continues.

## Phase 2 triage — runs 194–205 (22 Dec 2026)

- Triage: 105 valid records (101–205), 0 crashed, 0 missing, 0 confirmed app bugs.
- No novel findings: every finding in runs 194–205 is in a known class (tap, count, reload, console, iroha). Sweep continues from run 206.

## Phase 2 triage — runs 206–217 (22 Dec 2026)

- Triage: 117 valid records (101–217), 0 crashed, 0 missing, 0 confirmed app bugs.
- One novel finding, harness-side: run 208 `a:kgnotesclear "Clear"` on library/memory (older/00:05, aierror, rushed). Screenshot shows the Saved notes search box empty and subject "All subjects" (8 of 8 lectures); `M.ACTIONS.kgnotesclear` (`index.html:12345`) just resets `noteQuery`/`noteSubject` and re-renders, so with no active filter the press is an idempotent reset. Added `a:kgnotesclear` to `NOOP_SKIP`.
- `tests/qa-triage.test.cjs` asserts the `a:kgnotesclear` exclusion; sweep continues from run 218.

## Phase 2 triage — runs 218–229 (22 Dec 2026)

- Triage: 129 valid records (101–229), 0 crashed, 0 missing, 0 confirmed app bugs.
- No novel findings: every finding in runs 218–229 is in a known class (tap, count, reload, console, iroha).
- After run 229 the loop process ended without an error line (0 batches exited non-zero) and the job supervisor restarted it (`restarts: 1`); it resumed from `runs.jsonl` at batch 230–239. No crashed records written.

## Phase 2 triage — runs 230–241 (22 Dec 2026)

- Triage: 141 valid records (101–241), 0 crashed, 0 missing, 0 confirmed app bugs.
- No novel findings: every finding in runs 230–241 is in a known class (tap, count, reload, console, iroha). Sweep continues from run 242.

## Phase 2 triage — runs 242–253 (22 Dec 2026)

- Triage: 153 valid records (101–253), 0 crashed, 0 missing, 0 confirmed app bugs.
- No novel findings: every finding in runs 242–253 is in a known class (tap, count, reload, console, iroha). Sweep continues from run 254.

## Phase 2 triage — runs 254–265 (22 Dec 2026)

- Triage: 165 valid records (101–265), 0 crashed, 0 missing, 0 confirmed app bugs.
- No novel findings: every finding in runs 254–265 is in a known class (tap, count, reload, console, iroha). Sweep continues from run 266.

## Phase 2 triage — runs 266–277 (22 Dec 2026)

- Triage: 177 valid records (101–277), 0 crashed, 0 missing, 0 confirmed app bugs.
- One novel finding, harness-side: run 276 `a:kgdockfont "Small"` reported on settings/lecture (empty/21:55/1280×800/conflict/hostile). Screenshot shows the settings sidebar with Companions active — a random click on the sidebar had switched the page from Lecture source to Companions mid-visit, and the Companions-only "Small" dock-font button was already set from an earlier visitors pass in the same run, so pressing it again is an idempotent no-op. The first-press tracker (`pressed`) was per tab visit, so it missed this; it now spans the whole run.
- `tests/qa-triage.test.cjs` updated to assert the per-run tracker; sweep continues from run 278.

## Phase 2 triage — runs 278–290 (22 Dec 2026)

- Triage: 190 valid records (101–290), 0 crashed, 0 missing, 0 confirmed app bugs.
- No novel findings: every finding in runs 278–290 is in a known class (tap, count, reload, console, iroha, or the already-triaged noop/form-noop exclusions). Sweep continues from run 291.

## Phase 2 triage — runs 291–302 (22 Dec 2026)

- Triage: 202 valid records (101–302), 0 crashed, 0 missing, 0 confirmed app bugs.
- No novel findings: every finding in runs 291–302 is in a known class (tap, count, reload, console, iroha, or the already-triaged noop/form-noop exclusions). Sweep continues from run 303.

## Phase 2 triage — runs 303–314 (22 Dec 2026)

- Triage: 214 valid records (101–314), 0 crashed, 0 missing, 0 confirmed app bugs.
- No novel findings: every finding in runs 303–314 is in a known class (tap, count, reload, console, iroha, or the already-triaged noop/form-noop exclusions). Sweep continues from run 315.

## Phase 2 triage — runs 315–331 (22 Dec 2026)

- Triage: 231 valid records (101–331), 0 crashed, 0 missing, 0 confirmed app bugs.
- Three novel findings in runs 315–326, none in 327–331:
  - Run 323 `a:automem "on"` (company/memories, rushed): the harness's rushed-mode double-click toggles a checkbox twice, a net no-op. `tools/review-runs.cjs` now single-clicks INPUT elements even when `how === 'dbl'`; `tests/qa-triage.test.cjs` pins it.
  - Run 317 `tab:today/today` (844×390): sideways scroll 18883px > 844px, widest `div.kgd-day`; evidence `run-317/f20.png`. Did not reproduce on replay (`tools/review-runs.cjs --from=317 --to=317`) or targeted live probes at 844×390, 768×1024, 390×844 and 1280×800.
  - Run 325 `btn:⤢` (company/letters, 768×1024): sideways scroll 830px > 768px, widest `button.kd-spot`; evidence `run-325/f2.png` (wide dock open). Did not reproduce on replay (`--from=325 --to=325`) or a live probe with the wide dock open at 768×1024.
  - Both layout findings stay in the check (not excluded) as open watch items; no app code changed. Sweep continues from run 332.

## Phase 2 triage — runs 332–347 (22 Dec 2026)

- Triage: 247 valid records (101–347), 0 crashed, 0 missing. Two confirmed app bugs logged in `qa/bug-log.csv`; no app code changed during triage.
- **BUG-011 (confirmed, P3 layout)** — runs 325 and 337: sideways scroll 830px > 768px at 768×1024 with the wide chat dock open. Live probe: `kg-text='l'` sets `html { zoom: 1.15 }`; the 721–1099px wide-dock rule `--dw:min(820px,94vw)` then renders 830px at 768 (dock left -62px, `documentElement.scrollWidth` 830); at 844×512 it is 912px > 844px. Screenshots `evidence/run-337/f2.png` and `f3.png` show the dock clipped on the left. Run 325 is re-classified from watch item to this bug.
- **BUG-012 (confirmed, P3 dead control)** — run 333 `a:cvol` Volume slider in Settings › Companions: the only `[data-a]` delegate (`index.html:8190`) returns early for non-checkbox inputs and no input/change delegate calls `M.ACTIONS.cvol` (`index.html:9355`). Live probe: click, tap, keyboard ArrowRight and dispatched input/change all move `el.value` while `kg-lab-v1` `cset.vol` stays 0.2.
- **Run 343 `a:kginb "Doubt"` no-op is a harness artifact**: the Doubt button was partly clipped at the viewport bottom; `covered` only scrolled fully-outside elements, then Playwright's auto-scroll moved the button under the fixed petal offer box, which swallowed the click. `tools/review-runs.cjs` now scrolls when any edge is outside the viewport; `tests/qa-triage.test.cjs` pins it. Exact-seed replay (`--from=343 --to=343`) produced no no-op.
- Run 317 (844×390, 18883px) remains unreproduced (replay and probes found no overflow); not confirmed.
- Sweep continues from run 348.

## Phase 2 triage — runs 348–349 (22 Dec 2026)

- Triage: 249 valid records (101–349), 0 crashed, 0 missing, no novel findings since run 347.
- Run 349 (`huge` data, 768×1024, took 1659 s) had one `count` finding, `form:hb-cue` on plan/countdown ("habit view was not redrawn after a desk change"). Known transient stale-redraw class: `KgDesk.changed()` debounces the redraw by 120 ms (`index.html:5463`) and the check runs before the timer fires; screenshot shows the "Cue saved." toast with the card updated. No app bug.
- Sweep continues from run 350.

## Phase 2 triage — runs 350–362 (22 Dec 2026)

- Triage: 262 valid records (101–362), 0 crashed, 0 missing.
- Run 354 (`normal`, 05:00, 768×1024, midnight) confirmed BUG-011 three more times — `btn:⤢` on study/reviewroom, study/session and progress/mocks all report 830px > 768px with `button.kd-spot` / `#mp-widget` widest (evidence `run-354/f3–f5.png`, modal open over the wide-dock page). Bug log updated (runs 325 337 354).
- Run 362 (`offline`) `a:syncpush "Save to cloud now"` no-op is a harness artifact: `a:syncnew "Create a sync code"` had already run a push that failed offline and rendered "Sync failed: Failed to fetch"; pushing again fails with the identical message and no storage change. `a:syncpush` added to `NOOP_SKIP` in `tools/review-runs.cjs`; `tests/qa-triage.test.cjs` pins it.
- Sweep continues from run 363.

## Phase 2 triage — runs 363–376 (22 Dec 2026)

- Triage: 276 valid records (101–376), 0 crashed, 0 missing.
- Run 370 (`corrupt`/`hostile`, 360×740) `a:forgetchat` on library/savednotes reported "page scrolls sideways (30631px > 1440px)". The click cleared `iroha-chat`/`ame-chat` and called `location.reload()`, so the check sampled while the reload was in flight (the mobile layout width expands to 1440 = 4×360 when a non-fixed element overflows); 30631px matches a 3000-char unbroken hostile string at ~10px/char. Exact-seed replay (`--from=370 --to=370`) gave 11 findings with none layout, so not confirmed; kept as a watch item and not excluded from the check.
- Harness: `check()` now waits for `domcontentloaded` before evaluating `pageCheck`, so a page mid-reload is never sampled; `tests/qa-triage.test.cjs` pins it.
- Sweep continues from run 377.

## Phase 2 triage — runs 377–386 (22 Dec 2026)

- Triage: 286 valid records (101–386), 0 crashed, 0 missing.
- Run 382 `form hb-friend` no-op on plan/countdown is a harness artifact: the "Download 25-minute co-study invite" submit button had just been clicked as an action, showing the "Invite downloaded…" toast; submitting the form again downloads `kaguya-co-study.ics` and re-shows the identical toast, so the fingerprint matches (live probe confirmed the `download` event fires on submit). `tools/review-runs.cjs` now counts page `download` events and skips the form-noop finding when a submit triggered one; `tests/qa-triage.test.cjs` pins it.
- Sweep continues from run 387 (job re-started fresh with keepalive 12 h to reset its supervisor restart counter).

## Phase 2 triage — runs 387–402 (22 Dec 2026)

- Triage: 302 valid records (101–402), 0 crashed, 0 missing, no novel findings since run 382 (the 31 flagged novel items are the already-triaged runs 121–382).
- Runs 387–388 had been recorded as crashed only because the job was stopped mid-batch in the previous cycle; re-run with `--from=387 --to=388 --seed=20261212 --out=/tmp/kg-phase2-rerun387` completed both (run 387: 220 features, 11 findings; run 388: 230 features, 15 findings) and the non-crashed records were merged into `runs.jsonl`.
- Run 387's one S2 `count` finding (`a:grade` on study/reviewroom: "pinboard says 12 due, the due list has 11") is the known transient stale-redraw class: the grading click passed one card and the pinboard text still held the pre-click count inside the 120 ms redraw debounce (evidence `/tmp/kg-phase2-rerun387/evidence/run-387/f10.png`, "Saved your win" toast). Run 388's one S2 `count` finding (`btn:↩ Return to quarters` on settings/backup: "the sun view is on screen but was not redrawn after a desk change") is the same debounce class.
- Sweep continues from run 403.

## Phase 2 triage — runs 403–412 (22 Dec 2026)

- Triage: 312 valid records (101–412), 0 crashed, 0 missing, no novel findings since run 382.
- All non-tap findings in 403–412 are known classes: run 403 S1 `reload` timer diffs (same-length `lectures`/`skills`/`attempts` moving overdue dates after `KgBack.check()`); runs 404, 406, 411 S2 `count` on `tq:kgbackundo` (pinboard text still shows the pre-undo count — 5 vs 258, 3 vs 11, 5 vs 13 — inside the 120 ms redraw debounce after undo restored an earlier snapshot); run 412 S2 `count` sun-view stale redraw on "Return to quarters".
- Job `qa-phase2` auto-restarted once at 19:36:19 UTC (restarts 1) and is on batch 413–422. Sweep continues from run 413.

## Phase 2 triage — runs 413–424 (22 Dec 2026)

- Triage: 324 valid records (101–424), 0 crashed, 0 missing. The only novel item since run 382 was run 414 (`corrupt` scenario, 1280×800) S3 `noop` on `a:syncpull "Load from cloud"` in settings/app.
- Run 414 is a harness artifact: submitting the `synccode` form already runs `pull()` itself and prints "Nothing saved under this code yet." (visible in `evidence/run-414/f1.png`); the harness then clicked "Load from cloud", which ran the same fetch (second GET `/api/sync?key=…`) and re-showed the identical message, so the DOM fingerprint was unchanged. The `pressed` set only records explicit `a:` clicks, not the form handler's pull.
- Harness fix: added `\ba:syncpull\b` to `NOOP_SKIP` in `tools/review-runs.cjs` (with comment) and pinned it in `tests/qa-triage.test.cjs`. `node --test tests/qa-triage.test.cjs` 12/12 pass; `node --test tests/*.test.cjs` 1096 tests, 1096 pass, 0 fail.
- Other non-tap findings in 413–424 are known classes: S1 `reload` timer diffs (runs 417, 424), S2 `count` stale redraws after "Return to quarters" / "Return to your session" / `a:tab` / `tq:kgbackundo` (runs 417, 419, 421, 422, 424).
- Job `qa-phase2` is running (restarts 1). Sweep continues from run 425.

## Phase 2 triage — runs 425–436 (22 Dec 2026)

- Triage: 336 valid records (101–436), 0 crashed, 0 missing, no novel findings since run 414.
- Run 427 hit the same `a:syncpull` repeat noop as run 414; with the new `NOOP_SKIP` entry it was correctly not flagged novel.
- Other non-tap findings are known classes: S2 `count` stale redraws (`tq:kgbackundo`, "Return to quarters", "Return to your session" in runs 426, 429, 431, 436); S1 `reload` timer diffs (run 431); S2 `iroha` (run 435); run 431 S2 `console` on `tab:library/memory` from the `aierror` mock — HTTP 500 logged by `aiReact`, then `res.json()` on the already-read error body throws "body stream already read" (`index.html:3625-3626`) and the catch still shows the fallback line.
- Job `qa-phase2` is running (restarts 1). Sweep continues from run 437.

## Phase 2 triage — runs 437–448 (22 Dec 2026)

- Triage: 348 valid records (101–448), 0 crashed, 0 missing. The only novel item since run 414 was run 445 S3 `noop` on `a:cvol` (Volume slider, settings/companions) — a duplicate of already-logged BUG-012 (run 333, open P3 dead control). Updated BUG-012 in `qa/bug-log.csv` to runs `333 445`, occurrences 2.
- Other non-tap findings are known classes: S2 `count` stale redraws (`tq:kgbackundo`, "Return to quarters", "Return to your session", `id:kg-resume`, `a:go` in runs 438, 443, 447, 448), S1 `reload` timer diffs (runs 438, 440), S2 `iroha` (run 444), run 444 S3 `layout` on `a:rkask` (existing layout class, see BUG-011/known `layout` kinds).
- Job `qa-phase2` is running (restarts 1). Sweep continues from run 449.

## Phase 2 triage — runs 449–460 (22 Dec 2026)

- Triage: 360 valid records (101–460), 0 crashed, 0 missing, no novel findings since run 445 (the already-logged BUG-012 duplicate).
- Run 459 S2 `count` on `sync.merge` ("after sync load: pinboard says 6 due, the due list has 5") is the known reload-timer class, identical to run 382: `pull()` ends in `location.reload()`, and the first `KgBack.check()` 2.5 s after load re-dates one overdue review (count drops 6→5) before the next redraw. No app bug.
- Other non-tap findings are known classes: S2 `count` stale redraws after `tq:kgbackundo` (runs 449, 457, 458: pinboard 5 vs due list 13), "Return to your session" / `id:kt-return` / "Return to quarters" (runs 455, 460), S2 `iroha` (run 456).
- Job `qa-phase2` is running (restarts 1). Sweep continues from run 461.

## Phase 2 triage — runs 461–470 (22 Dec 2026)

- Triage: 370 valid records excluding crashed run 471; runs 101–470 complete with 0 missing (run 471 crashed when the job was stopped to reset its restart counter and is being re-run into `/tmp/kg-phase2-rerun471`).
- No novel findings in 461–470. Non-tap findings are known classes: S2 `count` stale redraws after `tq:kgbackundo` (runs 464, 465, 468), `id:kt-return` (467), S1 `reload` timer diffs (run 466), S2 `iroha` (runs 462, 468).
- Job `qa-phase2` had auto-restarted twice on resumes (restarts 2), so it was stopped and restarted fresh at 22:11:29 UTC with keepalive 12 h to reset the counter; it resumes from run 472. Run 471 is being re-run separately.
- Sweep continues from run 472.

## Phase 2 triage — runs 471–472 (22 Dec 2026)

- Run 471 re-run completed into `/tmp/kg-phase2-rerun471` (imported/01:25/360×740/slow/keyboard: 242 features, 11 failed, 12 findings — all tap targets) and the record was merged into `runs.jsonl`. The crashed line from the stop is superseded; triage now reports 372 valid records (101–472), 0 crashed, 0 missing.
- Run 472 has only the known stale-redraw `count` on "Return to quarters" plus tap findings. No novel findings.
- Job `qa-phase2` restarted fresh at 22:11:29 UTC (restarts 0) and continues from run 473; run 472 finished at 22:13.

## Phase 2 triage — runs 473–480 (22 Dec 2026)

- Triage: 380 valid records (101–480), 0 crashed, 0 missing. The only novel item since run 445 was run 477 S3 `noop` on `a:cvol "0.2"` (settings/lecture, 844×390 offline/interrupted) — the same dead Volume slider as BUG-012; the "0.2" in the label is the slider's current `L.cset.vol` default. Updated BUG-012 in `qa/bug-log.csv` to runs `333 445 477`, occurrences 3.
- Other non-tap findings are known classes: S2 `count` stale redraws on "Return to quarters" (473), "Moon banner" habit view (474), `tq:kgbackundo` (475), `id:kt-return` / "Return to your session" (479); S1 `reload` timer diffs (473).
- Job `qa-phase2` auto-restarted once on this resume at 22:45:08 UTC (restarts 1) and is running batch 481–490. Sweep continues from run 481.

## Phase 2 triage — runs 481–492 (22 Dec 2026)

- Triage: 392 valid records (101–492), 0 crashed, 0 missing. The only novel item since run 477 was run 484 S3 `layout` on `a:tab` (settings/backup, 844×390, `realistic/monday/aierror/rushed`): page scrolls sideways (879px > 844px), widest `#mp-widget` (`evidence/run-484/f14.png`).
- Run 484 triaged as a new P3 layout bug, **BUG-013**: at 844×390 the top bar (`#kg-bar`) overflows when the session controls are shown — "Study / Quiet company / Short break", "Talk to Iroha about today" (`#kg-council-launch`), "⏱ Back to session" (`#kg-resume`), "Night", music (`#mp-widget`), search — clipping the search icon at the right edge. A fresh replay of run 484 did not reproduce the layout finding because the shuffled visit order reached the Backup tab before the timer was running; a live probe at 844×390 with a running timer (`ame-habit-v1.active.running = true`, `kd-who=ayan`) showed the bar children extending past the viewport (rightmost `mp-toggle` at 1052px against the 844px viewport), confirming the crowded bar overflows.
- Other non-tap findings in 481–492 are known classes: S2 `count` stale redraws ("Start timer" habit view, 484; "Return to quarters", 489; `tq:kgspread`, 484; `id:kt-return`, 490), S1 `reload` timer diffs (484, 491), S2 `console` from the `aierror` mock on `form:qotd` (run 489: HTTP 429 logged, then `res.json()` body-stream error; same `aiReact` path as run 431).
- Runs 493–494 (batch 491–500) have no novel findings (tap/count only). Job `qa-phase2` is running (restarts 1). Sweep continues from run 495.

## Phase 2 triage — runs 495–507 (22 Dec 2026)

- Triage: 404 valid records (101–504) with 0 crashed, 0 missing; runs 505–507 followed during the cycle with no novel kind. Triage does not flag `text` findings (known kind), so run 497 was caught by inspecting its non-tap findings.
- Run 497 S2 `text` on library/notes a:kgrevsubj and progress/stickers id:kg-cloud shows `[Desk refused: ask: Cannot read properties of undefined (reading 'id').]` in Iroha's chat — logged as **BUG-014** (P2, robustness). Reproduced deterministically by replaying run 497 with `RV_DUMP=1` (`/tmp/replay497`: same refusal on `iroha.review`, `grade: unknown skill; ask: Cannot read properties of undefined (reading 'id')`).
- Cause: the review block opened at order 101 (`a:kglecrev "Revise with Iroha"`) kept `ws.sk = [sk-lecseed0-0, sk-lecseed0-1]`; later `a:kglecoff` (order 134) removed that lecture's skills from `L.skills` (`index.html:12756`), leaving `ws.sk` dangling. On the next answer, `OPS.grade` rejected its act with "unknown skill" (`need(s, 'unknown skill')`, `index.html:17788`), but `checkAsk` accepted the stale id (it validates against `ws.sk` only, `index.html:17510`) and `OPS.ask` read `sk(c.skill).id` without a guard (`index.html:17761-17765`). The grading prompt's "Skills, weakest first" section was empty, confirming `c.skills = ws.sk.map(sk).filter(Boolean)` resolved nothing.
- Other non-tap findings: S2 `count` stale redraws on "Return to your session" (501), "Return to quarters" (501, 503), `id:kg-resume` (506); run 495's 37 findings were all tap targets.
- Job `qa-phase2` auto-restarted once on this resume at 23:52:01 UTC (restarts 2). Sweep continues from run 508.

## Phase 2 triage — runs 508–518 (23 Dec 2026)

- Triage: 418 valid records (101–518), 0 crashed, 0 missing, no novel findings and no `text` findings since run 497.
- Run 510 S3 `layout` on `btn:⤢` (settings/gentle, 768×1024, `exam3/00:05/normal/careful`): page scrolls sideways (830px > 768px), widest `#mp-widget` — the existing BUG-011 wide-dock class. Updated BUG-011 in `qa/bug-log.csv` to runs `325 337 354 444 510`, occurrences 5.
- Other non-tap findings are known classes: S2 `count` stale redraws ("Moon banner", 508; "Return to quarters" / "Return to your session", 513), S1 `reload` timer diff (508).
- Job `qa-phase2` is running (restarts 2), batch 515–524 in progress. Sweep continues from run 519.

## Phase 2 triage — runs 519–531 (23 Dec 2026)

- Triage: 431 valid records (101–531), 0 crashed, 0 missing, no novel or `text` findings since run 497.
- Non-tap findings are known stale-redraw `count` classes: `tq:kgbackundo` (runs 519, 523), `id:kt-return` (520), `a:tab` (525), "Return to quarters" (527).
- Job `qa-phase2` is running (restarts 2), batch 525–534 in progress. Sweep continues from run 532.

## Phase 2 triage — runs 532–544 (23 Dec 2026)

- Triage: 444 valid records (101–544), 0 crashed, 0 missing; 101,789 feature checks, 2,515 failed checks, 3,079 findings (S4 2,584 / S2 301 / S1 144 / S3 50). No novel findings since run 477 and no `text` findings in 532–544.
- Run 538 (844×390, hostile) hit BUG-011 three times with the same 912px > 844px wide-dock signature (`button.kd-spot`, `span.`, `button.kl-ghost`); BUG-011 now 6 occurrences, runs `325 337 354 444 510 538`.
- New BUG-015 (P3, layout, open): run 533 (1280×800, conflict, hostile) on today/today "Start timer" reports the page scrolls sideways 22575px > 1280px with no `widest:` element (the harness ignores elements ≥4000px wide). Third long-wide case after runs 317 (18883px) and 370 (30631px), all in hostile scenarios. The storage diff at run 533 shows the 3000-char unbroken `x` hostile string stored in `ame-habit-v1` (3783 chars) and chat metadata (`kg-chat-meta` 3059), but the widening element is not confirmed: a quick seed probe at 1280×800 (active habit task and chat message of 3000 `x`s) stayed at 1280px on the landing view because first-run gates blocked tab navigation. Logged for investigation; no fix.
- Runs 539 and 541 S2 `iroha` `iroha.review` ("the review block opened but no question was asked after Iroha's reply") are the known stub class.
- Other findings in 532–544 are known classes: S2 `count` stale redraws ("Moon banner" 532, `id:kt-return` 532, `tq:kgbackundo` 535/538, "Lacquer chest" 537/544, "Return to quarters" 539/544), S1 `reload` timer day-spread diffs (536, 543) and S4 tap targets.
- Job `qa-phase2` hit its restart limit at 01:31 UTC; it was stopped and started fresh at 01:32 UTC (batch 544–553). The stop marked run 543 crashed; run 543 was re-run separately (216 features, 9 failed, 13 findings: 10 tap, 3 known `reload`) and merged into the sweep log. Run 544 completed (220 features, 2 findings, both known `count`). Sweep continues from 545.

## Phase 2 triage — runs 545–555 (23 Dec 2026)

- Triage: 455 valid records (101–555), 0 crashed, 0 missing; 104,368 feature checks, 2,604 failed checks, 3,187 findings (S4 2,681 / S2 308 / S1 148 / S3 50). No novel findings since run 477 and no `text` or `layout` findings in 545–555 (both `text` findings remain run 497, BUG-014).
- Non-tap findings in 545–555 are known classes: S2 `count` stale redraws (`tq:kgbackundo` 545/548/553, "Return to quarters" 549, "Return to your session" 549, `id:kt-return` 551, `a:tab` 551), S1 `reload` timer day-spread diffs (550) and S4 tap targets.
- Job `qa-phase2` is running (restarted 01:32 UTC), batch 554–563 in progress: runs 554 and 555 finished. Sweep continues from run 556.

## Phase 2 triage — runs 556–570 (23 Dec 2026)

- Triage: 470 valid records (101–570), 0 crashed, 0 missing; 107,937 feature checks, 2,681 failed checks, 3,279 findings (S4 2,753 / S2 322 / S1 153 / S3 51). No `text` findings since run 497 (BUG-014).
- New BUG-016 (P2, spaced repetition, open): "Remove from spaced repetition" (`M.FORMS.kglecbatch`, index.html:12340-12341) and "off the spaced schedule" (`kglecoff`, index.html:12756) remove the lecture's skills from `L.skills` but leave `noSkill` unset, while `skillsFromLectures` (index.html:1373) only skips `e.noSkill || e.astro` and `syncSkills()` runs on every load (index.html:12059). So the topic skill is re-created on the next reload: run 564 S1 `reload` "skills changed across a reload (8155 → 8343 chars)" and run 565 "skills changed across a reload (3666 → 3856 chars)" — one skill object each (~188 chars). Confirmed with a deterministic check through the real `StudyPlan.skillsFromLectures` in index.html: after removal skills are empty, after the reload pass `sk-l1` is back. Replays of 564 and 565 (`/tmp/replay564`) did not reproduce the reload diff (action order differs), but the code path is fixed. Logged for a fix phase; no fix made.
- Run 568 S3 `layout` (new signature, logged BUG-017, P3, open/not reproduced): `settings/companions a:watch` at 1440×900 reports "page scrolls sideways (1689px > 1440px) widest: #kg-main". The screenshot (`evidence/run-568/f2.png`) shows the docked Iroha & Kaguya chat drawer open over the settings page. A replay of run 568 (`/tmp/replay568`, 207 features, 2 findings) did not reproduce it. No CSS rule was found that sets `#kg-main` wider than 1000px at 1440 (`index.html:24408`, `27212`), so the exact cause is unconfirmed.
- Remaining non-tap findings in 556–570 are known classes: S2 `count` stale redraws (`tq:kgbackundo`, "Return to quarters", "Return to your session", `id:kt-return`, `a:tab`), S1 `reload` timer day-spread diffs and S4 tap targets.
- Job `qa-phase2` is running (0 restarts, batch 564–573): runs 556–570 done. Sweep continues from run 571.

## Phase 2 triage — runs 571–584 (23 Dec 2026)

- Triage: 484 valid records (101–584), 0 crashed, 0 missing; 111,149 feature checks, 2,752 failed checks, 3,365 findings (S4 2,832 / S2 325 / S1 156 / S3 52). No novel findings since run 477 and no `text` findings since run 497 (BUG-014).
- BUG-016 extended: run 572 S1 `reload` "skills changed across a reload (13487 → 13863 chars)" (+376 chars, two skill objects), the same skills-growth-across-reload signature as 564 and 565. While tracing it, found a second path with the same root: a notes-only lecture added from the lecture finder's add form with "revision schedule" unchecked is pushed without a skill and without `noSkill` (index.html:12666-12668), and `syncSkills()` (index.html:12059) adds a skill for it on the next load. BUG-016 title, notes and runs updated (`564 565 572`, 3 occurrences); still open, no fix.
- New BUG-018 (P3, layout, open, not reproduced): run 580 at 1440×900 reports "settings/backup a:fullbackup: page scrolls sideways (1465px > 1440px) widest: g." The screenshot (`evidence/run-580/f1.png`) shows the "sit with me" room (`#kg-room`) still open (the earlier Escape steps do not close it; its Leave button does) over the moon-lab scene, with the "Your corner is saved." toast; the 25px overflow is an SVG `g` behind the room. Replay of run 580 (`/tmp/replay580`, 218 features, 1 finding) did not reproduce it. Watch for repeats while the room is open at 1440×900.
- Remaining non-tap findings in 571–584 are known classes: S2 `count` stale redraws (`tq:kgbackundo`, "Return to quarters", "Return to your session", `id:kt-return`, `a:tab`), S1 `reload` timer day-spread diffs (same length) and S4 tap targets.
- Job `qa-phase2` is running (0 restarts, batch 584–593): runs 571–584 done. Sweep continues from run 585.

## Phase 2 triage — runs 585–596 (23 Dec 2026)

- Triage: 496 valid records (101–596), 0 crashed, 0 missing; 114,047 feature checks, 2,826 failed checks, 3,455 findings (S4 2,910 / S2 330 / S1 162 / S3 53). No novel findings since run 477 and no `text` findings since run 497 (BUG-014).
- BUG-016 extended: runs 591 (`skills changed across a reload (2889 → 3062 chars)`, +173) and 592 (`3031 → 3211 chars`, +180) show the same skills-growth-across-reload signature as 564, 565 and 572. BUG-016 now 5 occurrences, runs `564 565 572 591 592`; still open, no fix.
- BUG-011 extended: run 594 (768×1024, company/hangout `btn:⤢`) reported the known 830px > 768px wide-dock signature (`widest: #mp-widget`). BUG-011 now 7 occurrences, runs `325 337 354 444 510 538 594`.
- Remaining non-tap findings in 585–596 are known classes: run 585 same-length `reload` timer day-spread diffs (lectures, skills, attempts, cards), S2 `count` stale redraws (`tq:kgbackundo` 585/594, `id:kt-return` 587, "Return to quarters" 592, `a:tab` 592) and S4 tap targets.
- Job `qa-phase2` is running (0 restarts, batch 594–600): runs 585–596 done. Sweep continues from run 597.

## Phase 2 triage — runs 597–600, sweep complete (23 Dec 2026)

- Triage: 500 valid records (101–600), 0 crashed, 0 missing; 115,070 feature checks, 2,835 failed checks, 3,470 findings (S4 2,920 / S2 331 / S1 166 / S3 53). No novel findings since run 477 and no `text` findings since run 497 (BUG-014); 18 `layout` findings total, all mapped to BUG-011, BUG-013, BUG-015, BUG-017 or BUG-018 or the earlier logged layout rows.
- Runs 597–600: 597 and 598 clean (0 findings each); 599 S1 `reload` same-length timer day-spread diffs (lectures, skills, attempts, cards) plus a known `count` stale redraw (`id:kt-return`); 600 known S2 `count` and S4 tap targets.
- Job `qa-phase2` finished with exit 0 and log line "done through run 600": the loop's END cap (`qa/phase2-loop.sh:8`) is 600, so Phase 2 has no further runs and the triage wakeup was not re-scheduled.
- Open bugs from Phase 2 triage: BUG-011 (P3 wide dock, 7 runs), BUG-013 (P3 844×390 timer top bar), BUG-014 (P2 `a:kgrevsubj` undefined error, run 497), BUG-015 (P3 hostile-string page width, 3 runs), BUG-016 (P2 lecture skill re-created on reload, 5 runs), BUG-017 (P3 1440 docked chat layout, 1 run, not reproduced), BUG-018 (P3 room-open layout, 1 run, not reproduced). None fixed during triage.
