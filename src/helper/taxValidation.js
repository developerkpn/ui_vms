/**
 * Validate 16-digit numeric NPWP without punctuation or non-digit characters.
 * Returns true if valid (or empty when optional), or a clear error message.
 */
export function validateNpwp16(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    return true;
  }
  if (/[^0-9]/.test(trimmed)) {
    return "Nomor NPWP hanya boleh berisi angka (0-9) tanpa tanda baca";
  }
  if (trimmed.length !== 16) {
    return "Nomor NPWP harus tepat 16 digit angka";
  }
  return true;
}

/**
 * Validate 22-digit numeric NITKU without punctuation or non-digit characters.
 * Returns true if valid (or empty when optional), or a clear error message.
 */
export function validateNitku22(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    return true;
  }
  if (/[^0-9]/.test(trimmed)) {
    return "NITKU hanya boleh berisi angka (0-9) tanpa tanda baca";
  }
  if (trimmed.length !== 22) {
    return "NITKU harus tepat 22 digit angka";
  }
  return true;
}

/**
 * Build react-hook-form validation rules for 16-digit numeric NPWP.
 */
export function getNpwpRules(isRequired) {
  return {
    required: isRequired ? "Nomor NPWP wajib diisi (16 digit angka)" : false,
    validate: validateNpwp16,
  };
}

/**
 * Build react-hook-form validation rules for 22-digit numeric NITKU.
 */
export function getNitkuRules(isPkp) {
  return {
    required: isPkp ? "NITKU wajib diisi untuk vendor PKP (22 digit angka)" : false,
    validate: validateNitku22,
  };
}
