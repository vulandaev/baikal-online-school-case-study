// One independent connection per worker. The flags let the test overlap the calls on purpose.
import { parentPort, workerData } from "node:worker_threads";
import { applyLessonCredit, openDatabase } from "./lesson-credit.mjs";

const { file, event, role, shared } = workerData;
const flags = new Int32Array(shared); // 0: ready count, 1: first writer is inside, 2: second call has started
const raise = (i) => { Atomics.add(flags, i, 1); Atomics.notify(flags, i); };
const waitFor = (i, value) => {
  for (let now = Atomics.load(flags, i); now < value; now = Atomics.load(flags, i)) {
    if (Atomics.wait(flags, i, now, 5000) === "timed-out") throw new Error("Timed out waiting for the other worker");
  }
};
const db = openDatabase(file);
let blockedMs = 0;
let result;

if (role === "first") {
  result = applyLessonCredit(db, event, {
    afterEventRecorded() {
      raise(1); // the event is written, the balance is not, the transaction is still open
      waitFor(2, 1);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200); // keep it open while the second call waits
    },
  });
} else {
  if (role === "second") waitFor(1, 1);
  else { raise(0); waitFor(0, workerData.total); } // "crowd": everyone starts together
  const started = performance.now();
  if (role === "second") raise(2);
  result = applyLessonCredit(db, event);
  blockedMs = performance.now() - started;
}
db.close();
parentPort.postMessage({ role, result, blockedMs });
