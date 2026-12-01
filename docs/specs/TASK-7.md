# Spec — TASK-7: Estimates in whole hours

<!-- owner: @garnaga · why: implement docs/tickets/TASK-7.md · review-by: 2027-03-01 -->

**Status:** approved by @garnaga, 2026-12-01 (drafted with Claude Code; reviewed and approved by the author before
implementation). Source ticket: [docs/tickets/TASK-7.md](../tickets/TASK-7.md).

## Behaviour

`estimateHours` on task creation (both `createTask` in `lib/tasks.ts` and `POST /api/tasks`, which delegates to it):

- **Accepted:** an integer `n` with `1 <= n <= 40`. Stored and returned as that integer. `1` and `40` are
  accepted (boundary values).
- **Rejected:** everything else that is present — `0`, `41`, any non-integer number (`1.5`), any string (`"3"`,
  `"abc"`), `null` sent explicitly, `NaN`. Rejection is a `RuleViolation` with the exact message
  `estimateHours must be a whole number 1..40`.
- **Omitted:** still allowed; the task is created with `estimateHours: null`.

## API contract

- `POST /api/tasks` returns **422** with `{"error": "estimateHours must be a whole number 1..40"}` for a rejected
  estimate, and nothing is stored.
- `POST /api/tasks` returns **201** for an accepted estimate, as today for the other rules.
- The 422 mapping already exists in `app/api/tasks/route.ts` (`RuleViolation` → 422); this ticket only adds the
  validation rule, no route change.

## Test list (`lib/tasks.test.ts`)

1. `1` is accepted and stored (boundary low).
2. `40` is accepted and stored (boundary high).
3. `0`, `41`, `1.5`, `"3"`, `"abc"` are each rejected with `RuleViolation` and the message above.
4. A rejected estimate stores nothing (`listTasks` stays empty).
5. Omitting `estimateHours` creates the task with `estimateHours: null`.

(422/201 HTTP status codes come from the existing `RuleViolation` mapping in the route; not re-tested at HTTP
level — see Known gaps in the PR.)

## Non-goals

- No database migration; the column check in `db/migrations/` stays as it is.
- No UI change.
- No change to titles or status transitions.
- No change to other estimate-related messages (the old `estimateHours must be 1..40` text is replaced by the new
  wording, which is what the ticket specifies).

## Decisions the ticket left open

- **`null` sent explicitly** is treated as rejected (not the same as omitted): the JSON key is present, its value
  is not a whole number.
- **Type checking at the unit boundary:** `createTask`'s parameter is typed `number`, but the API passes raw JSON,
  so the guard checks `typeof value === "number"` and `Number.isInteger(value)` at runtime; unit tests cast the
  rejected values through `as number` to exercise that runtime path.
