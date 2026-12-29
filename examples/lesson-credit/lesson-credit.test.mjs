import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Worker } from "node:worker_threads";
import { EventConflictError, applyLessonCredit, balanceOf, createSchema, openDatabase } from "./lesson-credit.mjs";

const event = { eventId: "payment-1", enrollmentId: "enrollment-1", lessons: 4 };
const eventCount = (db) => db.prepare("SELECT count(*) AS n FROM payment_events").get().n;

function setup(t) {
  const folder = mkdtempSync(join(tmpdir(), "lesson-credit-"));
  const file = join(folder, "demo.sqlite");
  const db = openDatabase(file);
  t.after(() => { db.close(); rmSync(folder, { recursive: true, force: true }); });
  createSchema(db);
  db.exec("INSERT INTO enrollments VALUES ('enrollment-1', 2), ('enrollment-2', 0)");
  return { db, file };
}

function runWorkers(file, roles) {
  const shared = new SharedArrayBuffer(12);
  return Promise.all(roles.map((role) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./race-worker.mjs", import.meta.url), { workerData: { file, event, role, shared, total: roles.length } });
    worker.once("message", resolve);
    worker.once("error", reject);
  })));
}

test("a new event adds its lessons: 2 + 4 = 6", (t) => {
  const { db } = setup(t);
  assert.equal(applyLessonCredit(db, event), "credited");
  assert.equal(balanceOf(db, "enrollment-1"), 6);
});

test("the same event again leaves the balance at 6", (t) => {
  const { db } = setup(t);
  applyLessonCredit(db, event);
  assert.equal(applyLessonCredit(db, event), "duplicate");
  assert.equal(balanceOf(db, "enrollment-1"), 6);
  assert.equal(eventCount(db), 1);
});

test("the same ID with different details is rejected and changes nothing", (t) => {
  const { db } = setup(t);
  applyLessonCredit(db, event);
  assert.throws(() => applyLessonCredit(db, { ...event, lessons: 8 }), EventConflictError);
  assert.throws(() => applyLessonCredit(db, { ...event, enrollmentId: "enrollment-2" }), EventConflictError);
  assert.equal(balanceOf(db, "enrollment-1"), 6);
  assert.equal(balanceOf(db, "enrollment-2"), 0);
});

test("a failure between the two writes undoes both, and a retry succeeds", (t) => {
  const { db } = setup(t);
  const afterEventRecorded = () => {
    assert.equal(eventCount(db), 1, "the event is written before the failure");
    throw new Error("simulated crash");
  };
  assert.throws(() => applyLessonCredit(db, event, { afterEventRecorded }), /simulated crash/);
  assert.equal(eventCount(db), 0);
  assert.equal(balanceOf(db, "enrollment-1"), 2);
  assert.equal(applyLessonCredit(db, event), "credited");
  assert.equal(balanceOf(db, "enrollment-1"), 6);
});

test("the database itself refuses a second row for one event", (t) => {
  const { db } = setup(t);
  applyLessonCredit(db, event);
  assert.throws(() => db.exec("INSERT INTO payment_events VALUES ('payment-1', 'enrollment-1', 4)"), /UNIQUE constraint failed/);
});

test("two connections overlap: the second waits, then sees a duplicate", async (t) => {
  const { db, file } = setup(t);
  const [first, second] = await runWorkers(file, ["first", "second"]);
  assert.equal(first.result, "credited");
  assert.equal(second.result, "duplicate");
  assert.ok(second.blockedMs >= 150, `the second call waited ${Math.round(second.blockedMs)} ms for the open transaction`);
  assert.equal(balanceOf(db, "enrollment-1"), 6);
  assert.equal(eventCount(db), 1);
});

test("eight connections start together: one credit, seven duplicates", async (t) => {
  const { db, file } = setup(t);
  const results = (await runWorkers(file, Array(8).fill("crowd"))).map((r) => r.result).sort();
  assert.deepEqual(results, ["credited", ...Array(7).fill("duplicate")]);
  assert.equal(balanceOf(db, "enrollment-1"), 6);
});

test("invalid IDs cannot change a balance, even on repeated calls", (t) => {
  const { db } = setup(t);
  for (const key of ["eventId", "enrollmentId"]) {
    for (const value of [null, null, undefined, "", " ", "\t", " event", "id\0suffix", 1]) {
      assert.throws(() => applyLessonCredit(db, { ...event, [key]: value }), TypeError);
    }
  }
  assert.equal(eventCount(db), 0);
  assert.equal(balanceOf(db, event.enrollmentId), 2);
});

test("invalid quantities leave the payment ID available for a corrected attempt", (t) => {
  const { db } = setup(t);
  for (const lessons of [0, -1, 1.5, "4", "oops", NaN, Infinity, 2 ** 53, null, undefined]) {
    assert.throws(() => applyLessonCredit(db, { ...event, lessons }), TypeError);
  }
  assert.equal(eventCount(db), 0);
  assert.equal(balanceOf(db, event.enrollmentId), 2);
  assert.equal(applyLessonCredit(db, event), "credited");
  assert.equal(balanceOf(db, event.enrollmentId), 6);
});

test("the schema also rejects null and empty keys, fractions and nonnumeric text", (t) => {
  const { db } = setup(t);
  const insert = db.prepare("INSERT INTO payment_events VALUES (?, ?, ?)");
  for (const [id, qty] of [[null, 4], ["", 4], ["   ", 4], ["id", 1.5], ["id", "oops"]]) {
    assert.throws(() => insert.run(id, event.enrollmentId, qty), /constraint failed|cannot store/i);
  }
  assert.equal(eventCount(db), 0);
});

test("a balance outside the safe integer range rolls back the event", (t) => {
  const { db } = setup(t);
  assert.throws(() => applyLessonCredit(db, { ...event, lessons: Number.MAX_SAFE_INTEGER }), /CHECK constraint failed/);
  assert.equal(eventCount(db), 0);
  assert.equal(balanceOf(db, event.enrollmentId), 2);
});
