import test from "node:test";
import assert from "node:assert/strict";
import { allow } from "../server/limit.js";

test("limits AI requests per visitor", () => {
  for (let i = 0; i < 10; i++) assert.equal(allow("a", "/api/ai"), true);
  assert.equal(allow("a", "/api/ai"), false);
  assert.equal(allow("b", "/api/ai"), true);
});

test("caps source checks per day for everyone", () => {
  for (let i = 0; i < 10; i++) assert.equal(allow(`v${i}`, "/api/check"), true);
  assert.equal(allow("another", "/api/check"), false);
});
