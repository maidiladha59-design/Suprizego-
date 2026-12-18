import { NextResponse } from "next/server";
import { revealSender } from "@/lib/anon-reveal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function reply(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 2_000) return reply({ error: "Data terlalu besar." }, 413);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return reply({ error: "Data tidak dapat dibaca." }, 400);
  }
  const source = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const slug = typeof source.slug === "string" ? source.slug : "";
  const mode = source.mode === "answer" ? "answer" : "guess";
  const guess = typeof source.guess === "string" ? source.guess : "";
  const result = await revealSender(slug, mode, guess);
  if (result.ok) return reply({ ok: true, name: result.name });
  return reply({ ok: false, left: result.left, error: result.error ?? null });
}
