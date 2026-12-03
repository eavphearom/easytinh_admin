import test from "node:test";
import assert from "node:assert/strict";
import { allowedStatuses, trackingSteps, statusLabel } from "../src/features/orders/orderStatusModel.js";
const options = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"].map(value => ({ value, label: value }));
const order = { order_status: "Pending", payment_status: "Pending", payments: [{ payment_method: "COD", payment_status: "Pending" }], created_at: "03-12-2026", status_history: [] };
test("pending COD can move directly to any later fulfillment stage", () => {
  assert.deepEqual(allowedStatuses(order, options).map(item => item.value), ["PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]);
  assert.equal(statusLabel("DELIVERED"), "Completed");
});
test("completed and cancelled orders cannot reopen; unpaid online cannot fulfill", () => {
  for (const status of ["Delivered", "Cancelled"]) assert.deepEqual(allowedStatuses({ ...order, order_status: status }, options), []);
  const online = { ...order, payments: [{ payment_method: "ONLINE", payment_status: "Pending" }] };
  assert.deepEqual(allowedStatuses(online, options).map(item => item.value), ["CANCELLED"]);
  assert.deepEqual(allowedStatuses({ ...online, payment_status: "Paid" }, options).map(item => item.value), ["PROCESSING", "SHIPPED", "DELIVERED"]);
});
test("tracking shows skipped stages without inventing completed dates", () => {
  const stages = trackingSteps({ ...order, order_status: "Delivered", status_history: [{ new_status: "Delivered", changed_at: "04-12-2026" }] });
  assert.equal(stages[0].time, "03-12-2026");
  assert.equal(stages[1].skipped, true);
  assert.equal(stages[1].visited, false);
  assert.equal(stages[2].time, null);
  assert.equal(stages[3].time, "04-12-2026");
  assert.equal(stages[3].current, true);
});
test("cancelled order never marks unseen fulfillment stages complete", () => {
  const stages = trackingSteps({ ...order, order_status: "Cancelled" });
  assert.equal(stages.filter(item => item.visited).length, 1);
  assert.equal(stages.some(item => item.skipped), false);
});
