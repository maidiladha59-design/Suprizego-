import { READER_EN } from "@/lib/reader-en";
import { SITE_EN, SITE_EN_PATTERNS } from "@/lib/site-en";
import { SITE_EN_2, translateDynamic } from "@/lib/site-en-2";

export function translate(raw: string): string | null {
  const key = raw.replace(/\s+/g, " ").trim();
  if (!key) return null;
  const hit = SITE_EN[key] ?? SITE_EN_2[key] ?? READER_EN[key] ?? translateDynamic(key);
  if (hit) return hit;
  for (const [pattern, to] of SITE_EN_PATTERNS) if (pattern.test(key)) return key.replace(pattern, to);
  return null;
}

