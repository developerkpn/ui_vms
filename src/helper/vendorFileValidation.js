export function getVendorFileRegisterOptions(item, { allowUpload, isTender = false } = {}) {
  if (!allowUpload) {
    return undefined;
  }
  if ((isTender && item?.file_code === "A010") || item?.is_mandatory) {
    return { required: item.file_type };
  }
  return undefined;
}
