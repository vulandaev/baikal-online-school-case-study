import { DatabaseSync } from "node:sqlite";

export class EventConflictError extends Error {}

export function openDatabase(file) {
  const db = new DatabaseSync(file);
  // A second connection waits for the first writer instead of failing at once.
  db.exec("PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
  return db;
}

export function createSchema(db) {
  db.exec(`
    CREATE TABLE enrollments (
      id TEXT PRIMARY KEY NOT NULL CHECK (length(trim(id)) > 0),
      lesson_balance INTEGER NOT NULL CHECK (lesson_balance BETWEEN -9007199254740991 AND 9007199254740991)
    ) STRICT;
    CREATE TABLE payment_events (
      event_id TEXT PRIMARY KEY NOT NULL CHECK (length(trim(event_id)) > 0),
      enrollment_id TEXT NOT NULL REFERENCES enrollments(id),
      lessons INTEGER NOT NULL CHECK (lessons BETWEEN 1 AND 9007199254740991)
    ) STRICT;
  `);
}

export const balanceOf = (db, enrollmentId) =>
  db.prepare("SELECT lesson_balance FROM enrollments WHERE id = ?").get(enrollmentId).lesson_balance;

/**
 * Applies one confirmed payment event. Returns "credited" or "duplicate".
 * `afterEventRecorded` exists for the tests: it runs between the two writes.
 */
export function applyLessonCredit(db, { eventId, enrollmentId, lessons }, { afterEventRecorded } = {}) {
  // Keep IDs opaque. Reject ambiguous input rather than silently changing a key.
  for (const id of [eventId, enrollmentId]) {
    if (typeof id !== "string" || !id || id.trim() !== id || id.includes("\0")) {
      throw new TypeError("Expected a nonempty ID without surrounding whitespace or NUL");
    }
  }
  if (!Number.isSafeInteger(lessons) || lessons <= 0) {
    throw new TypeError("Expected a positive, safe integer lesson count");
  }

  db.exec("BEGIN IMMEDIATE"); // take the write lock before reading or writing anything
  try {
    const inserted = db
      .prepare("INSERT INTO payment_events (event_id, enrollment_id, lessons) VALUES (?, ?, ?) ON CONFLICT (event_id) DO NOTHING")
      .run(eventId, enrollmentId, lessons);

    if (inserted.changes === 0) {
      const saved = db.prepare("SELECT enrollment_id, lessons FROM payment_events WHERE event_id = ?").get(eventId);
      if (saved.enrollment_id !== enrollmentId || saved.lessons !== lessons) {
        throw new EventConflictError(`Event ${eventId} was already recorded with different details`);
      }
      db.exec("COMMIT");
      return "duplicate";
    }

    afterEventRecorded?.();
    db.prepare("UPDATE enrollments SET lesson_balance = lesson_balance + ? WHERE id = ?").run(lessons, enrollmentId);
    db.exec("COMMIT");
    return "credited";
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
