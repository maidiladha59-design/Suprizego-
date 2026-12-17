import { NextResponse } from "next/server";
import { markPageOpened } from "@/lib/page-edit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { slug?: unknown };
    if (typeof body.slug === "string") await markPageOpened(body.slug);
  } catch {
    /* pencatatan ini tidak boleh mengganggu penerima */
  }
  return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
