import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { cleanupMedia } from "@/lib/cleanup";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Dipanggil Vercel Cron setiap hari. Vercel mengirim "Authorization: Bearer CRON_SECRET". */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return NextResponse.json({ error: "CRON_SECRET belum diisi." }, { status: 503 });
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const result = await cleanupMedia({ dryRun: new URL(request.url).searchParams.get("dry") === "1" });
    console.info("Pembersihan media", JSON.stringify(result));
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Pembersihan media gagal.", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
