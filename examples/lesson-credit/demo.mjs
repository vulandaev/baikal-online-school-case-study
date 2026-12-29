import { EventConflictError, applyLessonCredit, balanceOf, createSchema, openDatabase } from "./lesson-credit.mjs";

const db = openDatabase(":memory:");
createSchema(db);
db.exec("INSERT INTO enrollments VALUES ('demo-enrollment', 2)");

const event = { eventId: "demo-payment-1", enrollmentId: "demo-enrollment", lessons: 4 };
const show = (step) => console.log(step.padEnd(34), "balance:", balanceOf(db, event.enrollmentId));

show("Start");
show(`First delivery: ${applyLessonCredit(db, event)}`);
show(`Same event again: ${applyLessonCredit(db, event)}`);
try {
  applyLessonCredit(db, { ...event, lessons: 8 });
} catch (error) {
  if (!(error instanceof EventConflictError)) throw error;
  show("Same ID, 8 lessons: rejected");
}
db.close();
