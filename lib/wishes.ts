import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "./supabase/server";
import type { PlanId } from "./pricing";

export const WISH_LIMIT: Record<PlanId, number> = { coba: 5, dasar: 10, plus: 50, abadi: 100, hemat: 200 };

export type Wish = { id: string; name: string; message: string };

function table() {
  const supabase = getSupabaseAdmin() as unknown as SupabaseClient | null;
  return supabase?.from("wishes") ?? null;
}

export async function listWishes(slug: string): Promise<Wish[]> {
  const result = await table()?.select("id,name,message").eq("slug", slug).order("created_at").limit(200);
  return (result?.data as Wish[] | null) ?? [];
}

export async function addWish(slug: string, plan: PlanId, name: string, message: string) {
  if (!name || !message || (await listWishes(slug)).length >= WISH_LIMIT[plan]) return false;
  const result = await table()?.insert({ slug, name, message });
  return Boolean(result && !result.error);
}
