/** Kode brankas 3 angka untuk game Brankas Surat. Boleh dipakai di server maupun browser. */
export const DEFAULT_VAULT_CODE = "143";

/** Kembalikan "123" bila valid (tepat 3 angka), selain itu null. */
export function normalizeVaultCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  // "000" sama dengan posisi awal roda, jadi dianggap tidak valid (pakai kode bawaan).
  return /^\d{3}$/.test(text) && text !== "000" ? text : null;
}

/** Kode yang dipakai game: isian pembuat, atau bawaan bila kosong/tidak valid. */
export function vaultDigits(value: unknown): [number, number, number] {
  const code = normalizeVaultCode(value) ?? DEFAULT_VAULT_CODE;
  return [Number(code[0]), Number(code[1]), Number(code[2])];
}

/** Hindari kode yang langsung terbuka dari posisi awal roda (000). */
export function randomVaultCode(): string {
  let code = "000";
  while (code === "000") code = String(Math.floor(Math.random() * 1000)).padStart(3, "0");
  return code;
}
