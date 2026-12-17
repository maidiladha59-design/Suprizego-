// Aturan murni jatah amplop gratis (tanpa akses penyimpanan, jadi mudah diuji).
import type { Promo } from "./promos";

/** "first" = amplop pertama, "ref" = bonus kode teman, "promo-<id>" = promo musiman. */
export type ClaimType = "first" | "ref" | `promo-${string}`;

export const FREE_HOURS = 24;
/** Berapa amplop gratis yang boleh lewat satu perangkat (ponsel dipakai bergantian di rumah). */
export const DEVICE_SLOTS = 2;
/** Batas amplop gratis dari satu jaringan dalam 24 jam (Wi-Fi kampus atau kantor dipakai ramai). */
export const IP_LIMIT_PER_DAY = 4;

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com", "guerrillamail.com", "guerrillamail.net", "sharklasers.com", "10minutemail.com",
  "10minutemail.net", "tempmail.com", "temp-mail.org", "temp-mail.io", "yopmail.com", "yopmail.net",
  "trashmail.com", "throwawaymail.com", "getnada.com", "dispostable.com", "maildrop.cc", "fakeinbox.com",
  "mohmal.com", "emailondeck.com", "tempail.com", "mintemail.com", "mailnesia.com", "spamgourmet.com",
]);

/** Email disamakan supaya trik titik/plus di Gmail tidak membuat jatah baru. */
export function normalizeEmail(email: string): string {
  const [localRaw = "", domainRaw = ""] = email.trim().toLowerCase().split("@");
  let domain = domainRaw;
  if (domain === "googlemail.com") domain = "gmail.com";
  let local = localRaw.split("+")[0] ?? "";
  if (domain === "gmail.com") local = local.replace(/\./g, "");
  return `${local}@${domain}`;
}

export function isDisposableEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split("@")[1] ?? "";
  return DISPOSABLE_DOMAINS.has(domain);
}

/** IPv4 apa adanya; IPv6 dipotong ke 4 blok pertama (satu pelanggan biasanya memegang satu blok /64). */
export function normalizeIp(ip: string): string {
  const value = ip.trim().toLowerCase();
  if (!value.includes(":") || value.startsWith("::ffff:")) return value.replace(/^::ffff:/, "");
  return value.split(":").slice(0, 4).join(":");
}

/** Urutan pemakaian jatah: promo dulu (cepat hangus), lalu amplop pertama, lalu bonus kode teman. */
export function candidateTypes(used: ReadonlySet<string>, promo: Pick<Promo, "id"> | null, refValid: boolean): ClaimType[] {
  const out: ClaimType[] = [];
  if (promo && !used.has(`promo-${promo.id}`)) out.push(`promo-${promo.id}`);
  if (!used.has("first")) out.push("first");
  if (refValid && !used.has("ref")) out.push("ref");
  return out;
}

export function hoursFor(type: ClaimType, promo: Pick<Promo, "id" | "hours"> | null): number {
  return promo && type === `promo-${promo.id}` ? promo.hours : FREE_HOURS;
}
