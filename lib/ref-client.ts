// Kode ajakan teman disimpan di browser selama 30 hari, supaya tetap ada saat pengunjung
// berpindah halaman (beranda, pilih momen, editor) sebelum membuat halaman sendiri.
export const REF_STORAGE_KEY = "sg_ref";
const REF_PATTERN = /^[0-9a-f]{10}$/;
const REF_TTL_MS = 30 * 86_400_000;

export function storeRef(code: string | null | undefined) {
  if (!code || !REF_PATTERN.test(code)) return;
  try {
    localStorage.setItem(REF_STORAGE_KEY, JSON.stringify({ code, at: Date.now() }));
  } catch {
    // Penyimpanan diblokir: kode hanya berlaku di halaman yang sedang dibuka.
  }
}

export function readStoredRef(): string | null {
  try {
    const raw = localStorage.getItem(REF_STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as { code?: unknown; at?: unknown };
    if (typeof value.code === "string" && REF_PATTERN.test(value.code) && typeof value.at === "number" && Date.now() - value.at < REF_TTL_MS) {
      return value.code;
    }
  } catch {
    // abaikan
  }
  return null;
}
