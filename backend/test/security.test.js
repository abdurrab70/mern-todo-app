import test from "node:test";
import assert from "node:assert/strict";
import {
  hashToken,
  newRecoveryCode,
  validRecoveryCode,
  serialFromNumber,
  escapeRegex,
  passwordIsStrong,
} from "../src/utils/security.js";
test("serials are padded without truncating larger IDs", () => {
  assert.equal(serialFromNumber(1), "TODO-0001");
  assert.equal(serialFromNumber(10000), "TODO-10000");
});
test("recovery codes have 256-bit format, differ, and hash deterministically", () => {
  const a = newRecoveryCode(),
    b = newRecoveryCode();
  assert.match(a, /^rc_[A-Za-z0-9_-]{43}$/);
  assert.equal(validRecoveryCode(a), true);
  assert.equal(validRecoveryCode(a + "a"), false);
  assert.notEqual(a, b);
  assert.notEqual(hashToken(a), a);
  assert.equal(hashToken(a), hashToken(a));
});
test("regex input is literal", () => {
  assert.ok(new RegExp(escapeRegex("a.*[b]")).test("a.*[b]"));
  assert.equal(new RegExp(escapeRegex("a.*[b]")).test("axxb"), false);
});
test("password policy", () => {
  assert.ok(passwordIsStrong("123456"));
  assert.ok(passwordIsStrong("abcdef"));
  assert.equal(passwordIsStrong("weak"), false);
  assert.equal(passwordIsStrong("é".repeat(40) + "A1"), false);
});
