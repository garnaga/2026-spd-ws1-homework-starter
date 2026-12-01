import { beforeEach, describe, expect, it } from "vitest";
import { openDb } from "./db";
import { createTask, listTasks, moveTask, RuleViolation } from "./tasks";
import type { DatabaseSync } from "node:sqlite";

let db: DatabaseSync;
beforeEach(() => {
  db = openDb(":memory:");
});

describe("tasks", () => {
  it("creates a task in todo", () => {
    const t = createTask(db, { title: "Write the team agreement", estimateHours: 2 });
    expect(t.status).toBe("todo");
    expect(listTasks(db)).toHaveLength(1);
  });

  it("rejects an empty title", () => {
    expect(() => createTask(db, { title: "  " })).toThrow(RuleViolation);
  });

  it("follows todo → doing → done and keeps done final", () => {
    const t = createTask(db, { title: "Add a hook" });
    moveTask(db, t.id, "doing");
    moveTask(db, t.id, "done");
    expect(() => moveTask(db, t.id, "todo")).toThrow(RuleViolation);
  });

  it("does not skip doing", () => {
    const t = createTask(db, { title: "Path rule" });
    expect(() => moveTask(db, t.id, "done")).toThrow(RuleViolation);
  });
});

// TASK-7: estimates in whole hours, 1..40
describe("estimateHours is a whole number 1..40", () => {
  it("accepts the boundary 1", () => {
    expect(createTask(db, { title: "Low boundary", estimateHours: 1 }).estimateHours).toBe(1);
  });

  it("accepts the boundary 40", () => {
    expect(createTask(db, { title: "High boundary", estimateHours: 40 }).estimateHours).toBe(40);
  });

  // The API passes raw JSON, so cast the rejected values to exercise the runtime guard.
  it.each([0, 41, 1.5, "3", "abc"])("rejects %p", (value) => {
    const attempt = () => createTask(db, { title: "Bad estimate", estimateHours: value as number });
    expect(attempt).toThrow(RuleViolation);
    expect(attempt).toThrow("estimateHours must be a whole number 1..40");
    expect(listTasks(db)).toHaveLength(0);
  });

  it("creates a task with estimateHours null when the field is omitted", () => {
    const t = createTask(db, { title: "No estimate" });
    expect(t.estimateHours).toBeNull();
  });
});
