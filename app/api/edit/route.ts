import { NextResponse } from "next/server";
import { applyEdit } from "@/lib/page-edit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function reply(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 60_000) return reply({ error: "Data terlalu besar." }, 413);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return reply({ error: "Data tidak dapat dibaca." }, 400);
  }
  const source = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const slug = typeof source.slug === "string" ? source.slug : "";
  const result = await applyEdit(slug, source.token, source.values);
  if (!result.ok) return reply({ error: result.error }, result.status);
  return reply({ ok: true }, 200);
}
