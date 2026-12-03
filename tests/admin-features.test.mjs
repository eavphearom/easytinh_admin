import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { sizeSchema } from "../src/features/sizes/schemas/sizeSchema.js";
import { createBannerSchema } from "../src/features/banners/schemas/bannerSchema.js";
import { createUserRoleSchema } from "../src/features/userRoles/schemas/userRoleSchema.js";

test("clothing sizes stay text and reject empty or overly long values", () => {
  for (const value of ["S", "XL", "One Size", "40", "38.5"]) assert.equal(sizeSchema.parse({ value }).value, value);
  for (const value of ["", "  ", "a".repeat(31)]) assert.equal(sizeSchema.safeParse({ value }).success, false);
});
test("new banners require an image; edits keep the existing image", () => {
  const values = { title: "Sale", subtitle: "", image: null, is_active: true };
  const result = createBannerSchema().safeParse(values);
  assert.equal(result.success, false);
  assert.equal(result.error.issues[0].message, "Image is required");
  assert.equal(createBannerSchema(true).safeParse(values).success, true);
  assert.equal(createBannerSchema().safeParse({ ...values, image: new File([], "empty.png") }).success, false);
  assert.equal(createBannerSchema().safeParse({ ...values, image: new File(["data"], "banner.png", { type: "image/png" }) }).success, true);
});
test("users require a password on creation but not on update", () => {
  const user = { name: "Customer", email: "customer@example.test", phone: "123", role: "USER", password: "" };
  assert.equal(createUserRoleSchema().safeParse(user).success, false);
  assert.equal(createUserRoleSchema(true).safeParse(user).success, true);
  assert.equal(createUserRoleSchema().safeParse({ ...user, password: "secret" }).success, true);
});
async function mockedService(path) {
  const source = (await readFile(new URL(path, import.meta.url), "utf8"))
    .replace(/import apiClient from [^;]+;/, `const apiClient = { post: async (url, body) => ({ data: { url, body } }), put: async (url, body) => ({ data: { url, body } }), get: async (url, config) => ({ data: { url, config } }) };`);
  return (await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"))).default;
}
for (const [feature, field] of [["brands", "logo"], ["categories", "image"]]) {
  test(`${feature} omit empty optional uploads and preserve actual files`, async () => {
    const service = await mockedService(`../src/features/${feature}/services/${feature === "brands" ? "brand" : "category"}Service.js`);
    const values = { name: "Clothes", description: "", is_active: true, [field]: null };
    assert.equal((await service.create(values)).body.has(field), false);
    assert.equal((await service.update({ id: 1, values: { ...values, [field]: "/existing.png" } })).body.has(field), false);
    assert.equal((await service.create({ ...values, [field]: new File(["image"], "image.png") })).body.get(field).name, "image.png");
  });
}
test("user multipart payload omits empty password on update", async () => {
  const service = await mockedService("../src/features/userRoles/services/userRoleService.js");
  const result = await service.update({ id: 2, values: { name: "User", email: "u@test.local", phone: "123", role: "USER", password: "" } });
  assert.equal(result.url, "/admin/users/2");
  assert.equal(result.body.has("password"), false);
});
test("recent orders use the existing orders endpoint without pagination metadata", async () => {
  const service = await mockedService("../src/features/orders/services/orderService.js");
  const response = await service.getAll({ paginate: false, perPage: 5 });
  assert.equal(response.url, "/admin/orders");
  assert.equal(response.config.params.paginate, false);
});
