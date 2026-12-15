import "server-only";

// Basis data SuprizeGo di Vercel Blob (private). Nama fungsi lama dipertahankan
// supaya pemanggilnya tidak berubah; tidak ada koneksi ke Supabase.
import { del, get, list, put } from "@vercel/blob";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export const MEDIA_BUCKET = "surprise-media";

type Row = Record<string, unknown>;

async function read(path: string): Promise<Row | null> {
  const found = await get(path, { access: "private", useCache: false });
  if (!found?.stream) return null;
  return (await new Response(found.stream).json()) as Row;
}

async function write(path: string, row: Row, overwrite = true) {
  await put(path, JSON.stringify(row), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: overwrite,
    contentType: "application/json",
  });
}

const orderPath = (id: unknown) => `db/orders/${encodeURIComponent(String(id))}.json`;
const pagePath = (id: unknown) => `db/pages/${encodeURIComponent(String(id))}.json`;
const slugPath = (slug: unknown) => `db/slugs/${encodeURIComponent(String(slug))}.json`;

async function find(table: string, column: string, value: unknown): Promise<Row[]> {
  if (table === "wishes") {
    const { blobs } = await list({ prefix: `db/wishes/${encodeURIComponent(String(value))}/`, limit: 100 });
    const rows = await Promise.all(blobs.map((blob) => read(blob.pathname)));
    return rows
      .filter((row): row is Row => Boolean(row))
      .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
  }
  let path = table === "orders" ? orderPath(value) : pagePath(value);
  if (column === "slug") {
    const pointer = await read(slugPath(value));
    if (!pointer) return [];
    path = pagePath(pointer.id);
  }
  const row = await read(path);
  return row ? [row] : [];
}

async function insert(table: string, input: Row) {
  const now = new Date().toISOString();
  const row: Row = { id: crypto.randomUUID(), created_at: now, updated_at: now, ...input };
  if (table === "wishes") {
    await write(`db/wishes/${encodeURIComponent(String(row.slug))}/${row.id}.json`, row);
  } else if (table === "orders") {
    await write(orderPath(row.order_id), { snap_token: null, payment_type: null, paid_at: null, ...row });
  } else {
    // Penunjuk slug tidak boleh ditimpa: ini yang menjaga link custom tetap unik.
    try {
      await write(slugPath(row.slug), { id: row.id }, false);
    } catch (error) {
      if (await read(slugPath(row.slug))) return { code: "23505", message: "slug taken" };
      throw error;
    }
    await write(pagePath(row.id), { paid_at: null, active_until: null, ...row });
  }
  return null;
}

class Query {
  private action: "select" | "insert" | "update" | "delete" = "select";
  private input: Row = {};
  private column = "id";
  private value: unknown;
  constructor(private table: string) {}
  select() { return this; }
  order() { return this; }
  limit() { return this; }
  insert(row: Row) { this.action = "insert"; this.input = row; return this; }
  update(patch: Row) { this.action = "update"; this.input = patch; return this; }
  delete() { this.action = "delete"; return this; }
  eq(column: string, value: unknown) { this.column = column; this.value = value; return this; }

  private async run(): Promise<{ data: Row[] | null; error: { code?: string; message: string } | null }> {
    try {
      if (this.action === "insert") return { data: null, error: await insert(this.table, this.input) };
      const rows = await find(this.table, this.column, this.value);
      for (const row of rows) {
        const path = this.table === "orders" ? orderPath(row.order_id) : pagePath(row.id);
        if (this.action === "update") {
          await write(path, { ...row, ...this.input, updated_at: new Date().toISOString() });
        }
        if (this.action === "delete") await del(this.table === "orders" ? path : [path, slugPath(row.slug)]);
      }
      return { data: rows, error: null };
    } catch (error) {
      return { data: null, error: { message: error instanceof Error ? error.message : "unknown" } };
    }
  }

  async maybeSingle() {
    const { data, error } = await this.run();
    return { data: data?.[0] ?? null, error };
  }

  then<T>(resolve: (result: Awaited<ReturnType<Query["run"]>>) => T, reject?: (reason: unknown) => T) {
    return this.run().then(resolve, reject);
  }
}

/** Pengganti fungsi SQL aktivasi dan kegagalan pesanan. */
async function rpc(name: string, args: Row) {
  try {
    const order = (await find("orders", "order_id", args.p_order_id))[0];
    if (!order) return { error: { message: "Order tidak ditemukan." } };
    if (order.status === "settlement" || order.status === "capture") return { error: null };
    const page = (await find("pages", "id", order.page_id))[0];
    if (!page) return { error: { message: "Halaman tidak ditemukan." } };

    const now = new Date().toISOString();
    if (name === "activate_midtrans_order") {
      const days = args.p_active_days as number | null;
      const paidAt = String(args.p_paid_at);
      const until = days ? new Date(Date.parse(paidAt) + days * 86_400_000).toISOString() : null;
      await write(pagePath(page.id), { ...page, status: "active", paid_at: paidAt, active_until: until, updated_at: now });
      await write(orderPath(order.order_id), { ...order, status: "settlement", payment_type: args.p_payment_type, paid_at: paidAt, updated_at: now });
    } else {
      await write(orderPath(order.order_id), { ...order, status: args.p_status, payment_type: args.p_payment_type, updated_at: now });
      if (!page.paid_at) await write(pagePath(page.id), { ...page, status: "draft", updated_at: now });
    }
    return { error: null };
  } catch (error) {
    return { error: { message: error instanceof Error ? error.message : "unknown" } };
  }
}

export function getSupabaseAdmin(): SupabaseClient<Database> | null {
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) return null;
  const client = { from: (table: string) => new Query(table), rpc };
  return client as unknown as SupabaseClient<Database>;
}
