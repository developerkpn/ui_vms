import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  validateNpwp16,
  validateNitku22,
  getNpwpRules,
  getNitkuRules,
} from "./taxValidation.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test("validateNpwp16 accepts 16 digits only", () => {
  assert.equal(validateNpwp16("0123456789010000"), true);
  assert.equal(validateNpwp16(" 0123456789010000 "), true);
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
  assert.equal(validateNitku22(" 0123456789010000000001 "), true);
  assert.equal(validateNitku22(""), true);
});

test("validateNitku22 rejects punctuation, letters, and non-22-digit lengths", () => {
  assert.match(validateNitku22("012345678901-000000001"), /angka/i);
  assert.match(validateNitku22("012345678901000000000Z"), /angka/i);
  assert.match(validateNitku22("012345678901000000000"), /22 digit/i);
  assert.match(validateNitku22("01234567890100000000012"), /22 digit/i);
});

test("getNpwpRules and getNitkuRules enforce required flags and reject whitespace-only input", () => {
  const reqNpwp = getNpwpRules(true);
  assert.equal(typeof reqNpwp.required, "string");
  assert.match(reqNpwp.validate("   "), /wajib diisi/i);
  assert.equal(reqNpwp.validate("0123456789010000"), true);

  const optNpwp = getNpwpRules(false);
  assert.equal(optNpwp.required, false);
  assert.equal(optNpwp.validate("   "), true);

  const reqNitku = getNitkuRules(true);
  assert.equal(typeof reqNitku.required, "string");
  assert.match(reqNitku.validate("   "), /wajib diisi/i);
  assert.equal(reqNitku.validate("0123456789010000000001"), true);

  const optNitku = getNitkuRules(false);
  assert.equal(optNitku.required, false);
  assert.equal(optNitku.validate("   "), true);
});

test("getNpwpRules and getNitkuRules skip validation when field is disabled", () => {
  assert.deepEqual(getNpwpRules(true, { disabled: true }), {});
  assert.deepEqual(getNitkuRules(true, { disabled: true }), {});
});

test("lang_resource.json defines ID and EN translations for NPWP and NITKU messages", () => {
  const langPath = path.resolve(__dirname, "../assets/lang_resource.json");
  const resources = JSON.parse(fs.readFileSync(langPath, "utf8"));

  for (const key of [
    "NITKU",
    "16 digit angka tanpa tanda baca",
    "Wajib diisi untuk vendor PKP, 22 digit angka",
    "22 digit angka (opsional untuk Non-PKP)",
    "Nomor NPWP wajib diisi (16 digit angka)",
    "Nomor NPWP hanya boleh berisi angka (0-9) tanpa tanda baca",
    "Nomor NPWP harus tepat 16 digit angka",
    "NITKU wajib diisi untuk vendor PKP (22 digit angka)",
    "NITKU hanya boleh berisi angka (0-9) tanpa tanda baca",
    "NITKU harus tepat 22 digit angka",
  ]) {
    assert.equal(typeof resources.id.translation[key], "string");
    assert.equal(typeof resources.en.translation[key], "string");
  }
});
