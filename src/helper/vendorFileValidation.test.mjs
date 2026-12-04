import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { getVendorFileRegisterOptions } from "./vendorFileValidation.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test("skips mandatory file validation when the current step cannot upload files (e.g. MDM / managers)", () => {
  const mandatoryFile = {
    file_code: "A014",
    file_type: "Bukti Verifikasi Lapangan – 1",
    is_mandatory: true,
  };
  const companyProfile = {
    file_code: "A010",
    file_type: "Company Profile",
    is_mandatory: false,
  };

  assert.equal(getVendorFileRegisterOptions(mandatoryFile, { allowUpload: false }), undefined);
  assert.equal(
    getVendorFileRegisterOptions(companyProfile, { allowUpload: false, isTender: true }),
    undefined
  );
});

test("enforces mandatory and tender file validation when upload is allowed (Vendor / Staff)", () => {
  const mandatoryFile = {
    file_code: "A014",
    file_type: "Bukti Verifikasi Lapangan – 1",
    is_mandatory: true,
  };
  const optionalFile = {
    file_code: "A015",
    file_type: "Bukti Verifikasi Lapangan – 2",
    is_mandatory: false,
  };
  const companyProfile = {
    file_code: "A010",
    file_type: "Company Profile",
    is_mandatory: false,
  };

  assert.deepEqual(getVendorFileRegisterOptions(mandatoryFile, { allowUpload: true }), {
    required: "Bukti Verifikasi Lapangan – 1",
  });
  assert.equal(getVendorFileRegisterOptions(optionalFile, { allowUpload: true }), undefined);
  assert.equal(
    getVendorFileRegisterOptions(companyProfile, { allowUpload: true, isTender: false }),
    undefined
  );
  assert.deepEqual(
    getVendorFileRegisterOptions(companyProfile, { allowUpload: true, isTender: true }),
    { required: "Company Profile" }
  );
});

test("lang_resource.json defines ID and EN labels for Bukti Verifikasi Lapangan 1–3", () => {
  const langPath = path.resolve(__dirname, "../assets/lang_resource.json");
  const resources = JSON.parse(fs.readFileSync(langPath, "utf8"));

  for (const [key, enLabel] of [
    ["Bukti Verifikasi Lapangan – 1", "Field Verification Proof – 1"],
    ["Bukti Verifikasi Lapangan – 2", "Field Verification Proof – 2"],
    ["Bukti Verifikasi Lapangan – 3", "Field Verification Proof – 3"],
  ]) {
    assert.equal(resources.id.translation[key], key);
    assert.equal(resources.en.translation[key], enLabel);
  }
});
