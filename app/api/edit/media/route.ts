import { NextResponse } from "next/server";
import { MAX_EDIT_UPLOAD_BYTES, applyMediaEdit, type MediaAction } from "@/lib/media-edit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ACTIONS: MediaAction[] = ["photo-add", "photo-replace", "photo-remove", "voice-set", "voice-remove"];

function reply(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_EDIT_UPLOAD_BYTES + 100_000) {
    return reply({ error: "Berkasnya terlalu besar. Maksimal 4 MB." }, 413);
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply({ error: "Data tidak dapat dibaca." }, 400);
  }
  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value : "";
  };
  const action = ACTIONS.find((item) => item === text("action"));
  if (!action) return reply({ error: "Permintaan tidak dikenal." }, 400);
  const file = form.get("file");

  const result = await applyMediaEdit(text("slug"), text("token"), action, {
    file: file instanceof File ? file : null,
    photoId: text("photoId"),
    duration: Number(text("duration")),
  });
  if (!result.ok) return reply({ error: result.error }, result.status);
  return reply({ ...result }, 200);
}
