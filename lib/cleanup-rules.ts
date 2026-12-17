// Aturan murni: kapan foto/suara/tanda tangan sebuah halaman boleh dihapus.

/** Tenggang setelah halaman berakhir, atau sejak dibuat bila tidak pernah dibayar. */
export const GRACE_DAYS = 7;
const GRACE_MS = GRACE_DAYS * 86_400_000;

export type CleanupRow = {
  status?: unknown;
  paid_at?: unknown;
  active_until?: unknown;
  created_at?: unknown;
  data?: unknown;
};

export function shouldDeleteMedia(row: CleanupRow, now: number): boolean {
  if (typeof row.paid_at === "string") {
    const until = typeof row.active_until === "string" ? Date.parse(row.active_until) : NaN;
    // Tanpa tanggal berakhir yang jelas, jangan hapus apa pun.
    if (Number.isNaN(until)) return false;
    // Kapsul waktu: masa aktif baru dihitung sejak halaman bisa dibuka (sama dengan halaman pembaca).
    const openAt = (row.data as { openAt?: unknown } | null)?.openAt;
    const opens = typeof openAt === "string" ? Date.parse(`${openAt}T00:00:00+07:00`) : NaN;
    const wait = Number.isNaN(opens) ? 0 : Math.max(0, opens - Date.parse(row.paid_at) || 0);
    return now > until + wait + GRACE_MS;
  }
  if (row.status === "active") return false;
  const created = typeof row.created_at === "string" ? Date.parse(row.created_at) : NaN;
  return !Number.isNaN(created) && now > created + GRACE_MS;
}
