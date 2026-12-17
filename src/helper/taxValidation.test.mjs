import assert from "node:assert/strict";
import test from "node:test";
import {
  validateNpwp16,
  validateNitku22,
  getNpwpRules,
  getNitkuRules,
} from "./taxValidation.js";

test("validateNpwp16 accepts 16 digits only", () => {
  assert.equal(validateNpwp16("0123456789010000"), true);
  assert.equal(validateNpwp16(""), true);
});

test("validateNpwp16 rejects punctuation, letters, and non-16-digit lengths", () => {
  assert.match(validateNpwp16("01.234.567.8-901.000"), /angka/i);
  assert.match(validateNpwp16("012345678901000A"), /angka/i);
  assert.match(validateNpwp16("012345678901000"), /16 digit/i);
  assert.match(validateNpwp16("01234567890100001"), /16 digit/i);
});

test("validateNitku22 accepts 22 digits only", () => {
  assert.equal(validateNitku22("0123456789010000000001"), true);
  assert.equal(validateNitku22(""), true);
});

test("validateNitku22 rejects punctuation, letters, and non-22-digit lengths", () => {
  assert.match(validateNitku22("012345678901-000000001"), /angka/i);
  assert.match(validateNitku22("012345678901000000000Z"), /angka/i);
  assert.match(validateNitku22("012345678901000000000"), /22 digit/i);
  assert.match(validateNitku22("01234567890100000000012"), /22 digit/i);
});

test("getNpwpRules and getNitkuRules enforce required flags", () => {
  assert.equal(typeof getNpwpRules(true).required, "string");
  assert.equal(getNpwpRules(false).required, false);
  assert.equal(typeof getNitkuRules(true).required, "string");
  assert.equal(getNitkuRules(false).required, false);
});
