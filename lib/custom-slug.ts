export const CUSTOM_SLUG_MIN = 4;
export const CUSTOM_SLUG_MAX = 30;

const CUSTOM_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{2,28}[a-z0-9]$/;

/** Dipakai saat mengetik: huruf kecil, spasi jadi tanda hubung, karakter lain dibuang. */
export function cleanSlugInput(value: string) {
  return value
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, CUSTOM_SLUG_MAX);
}

export function isValidCustomSlug(value: string) {
  return CUSTOM_SLUG_PATTERN.test(value);
}
