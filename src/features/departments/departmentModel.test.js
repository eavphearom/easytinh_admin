import assert from "node:assert/strict";
import test from "node:test";
import { departmentSchema, departmentPayload, departmentSelectionError } from "./departmentModel.js";
import { createProductSchema } from "../products/schemas/productSchema.js";

test("department JSON payload trims and normalizes fields and preserves inactive status", () => {
  assert.deepEqual(departmentPayload({ code: " women ", name: " Women ", is_active: false, id: 1 }),
    { code: "WOMEN", name: "Women", is_active: false });
});
test("department fields obey API limits", () => {
  const valid = { code: "MEN", name: "Men", is_active: true };
  for (const change of [{ code: " " }, { code: "x".repeat(101) }, { name: "" }, { name: "x".repeat(151) }, { is_active: "false" }])
    assert.equal(departmentSchema.safeParse({ ...valid, ...change }).success, false);
});
test("department selection requires a currently active option", () => {
  const options = [{ value: "1", label: "Men" }];
  assert.equal(departmentSelectionError("1", options), "");
  assert.match(departmentSelectionError("", options), /required/);
  assert.match(departmentSelectionError("2", options), /active/);
  assert.match(departmentSelectionError("1", []), /active/);
});
test("product schema reports missing department", () => {
  const result = createProductSchema.safeParse({});
  assert.equal(result.success, false);
  assert.ok(result.error.issues.some(issue => issue.path[0] === "department"));
});
