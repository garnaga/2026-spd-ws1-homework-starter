# Evidence — TASK-7 whole-hour estimates

- Revision: `f13450fe6c1a11d910e3a8304ccbcf8667b9a300` (`git rev-parse HEAD`, the code commit
  "Reject fractional estimates"; only this evidence file changed after it)
- Ran: 2026-12-01 16:10 CET, macOS 27.2.1 (Darwin), Node v22.13.0
- Who ran it: @garnaga, driving Claude Code (claude-opus-5-5), which pasted the raw output below

## `npm test`

```text
> ws1-homework-starter@0.1.0 test
> vitest run


 RUN  v5.1.0 /Users/admin/IdeaProjects/2026-spd-ws1-homework-starter

(node:98451) ExperimentalWarning: SQLite is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)

 Test Files  1 passed (1)
      Tests  12 passed (12)
   Start at  16:10:30
   Duration  292ms (tests 39%, import 30%, transform 21%, worker 9%)
```

Exit code: 0

The 12 tests include the TASK-7 cases (`lib/tasks.test.ts`, describe "estimateHours is a whole number
1..40"): boundary `1` accepted, boundary `40` accepted, `0` / `41` / `1.5` / `"3"` / `"abc"` each rejected
with `estimateHours must be a whole number 1..40` and nothing stored, and `estimateHours: null` when omitted.

## `npm run typecheck`

```text
> ws1-homework-starter@0.1.0 typecheck
> tsc --noEmit

```

Exit code: 0

## Local trace gate (before push)

```text
$ node docs/ai/ci/trace-gate.mjs --base fork/main --head HEAD --title "TASK-7 Whole-hour estimates" --key-pattern "TASK-[0-9]+"
key TASK-7 (from the PR title)
2 commit(s), 2 with Assisted-by
::error::no commit carries an Evidence: trailer (e.g. Evidence: docs/evidence/<KEY>/<slice>.md)
trace gate: FAIL (1 error(s))
```

Exit code: 1 — the planned red check before the evidence commit; re-run green after this commit.

## Not verified

- The 422/201 HTTP status codes were not exercised over HTTP — the repo has no API-route test setup; the
  `RuleViolation` → 422 mapping in `app/api/tasks/route.ts` is pre-existing and unchanged by TASK-7.
- `npm run dev` smoke test of `POST /api/tasks` was not run; the guard is fully covered at unit level.
