/**
 * Mengubah kisi bit (sel menyala) menjadi bentuk halus: tepi sel ditelusuri lalu sudutnya
 * dipotong berulang (Chaikin). Dipakai kanvas game dan ikon SVG agar tidak tampak kotak piksel.
 */
export type Vec = [number, number];

function chaikin(points: Vec[], rounds: number): Vec[] {
  let pts = points;
  for (let r = 0; r < rounds; r += 1) {
    const next: Vec[] = [];
    for (let i = 0; i < pts.length; i += 1) {
      const a = pts[i] as Vec;
      const b = pts[(i + 1) % pts.length] as Vec;
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    pts = next;
  }
  return pts;
}

/** Lingkar tepi (satuan = 1 sel) dari sel yang menyala, sudah dihaluskan. */
export function gridLoops(lit: (cx: number, cy: number) => boolean, cols: number, rows: number, rounds = 3): Vec[][] {
  const edges = new Map<string, Vec[]>();
  const add = (ax: number, ay: number, bx: number, by: number) => {
    const key = `${ax},${ay}`;
    const list = edges.get(key);
    if (list) list.push([bx, by]);
    else edges.set(key, [[bx, by]]);
  };
  const push = (ax: number, ay: number, bx: number, by: number) => {
    const opposite = edges.get(`${bx},${by}`);
    const i = opposite ? opposite.findIndex((e) => e[0] === ax && e[1] === ay) : -1;
    if (opposite && i >= 0) opposite.splice(i, 1);
    else add(ax, ay, bx, by);
  };
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      if (!lit(x, y)) continue;
      push(x, y, x + 1, y);
      push(x + 1, y, x + 1, y + 1);
      push(x + 1, y + 1, x, y + 1);
      push(x, y + 1, x, y);
    }
  }
  const loops: Vec[][] = [];
  for (const [key, list] of edges) {
    while (list.length > 0) {
      const [sx, sy] = key.split(",").map(Number) as Vec;
      const loop: Vec[] = [[sx, sy]];
      let cur = list.pop() as Vec;
      let guard = 0;
      while (guard < 600 && !(cur[0] === sx && cur[1] === sy)) {
        loop.push(cur);
        const nxt = edges.get(`${cur[0]},${cur[1]}`)?.pop();
        if (!nxt) break;
        cur = nxt;
        guard += 1;
      }
      const keep = loop.filter((p, i) => {
        const a = loop[(i + loop.length - 1) % loop.length] as Vec;
        const b = loop[(i + 1) % loop.length] as Vec;
        return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
      });
      loops.push(chaikin(keep.length >= 3 ? keep : loop, rounds));
    }
  }
  return loops;
}

/** Atribut d untuk elemen path SVG. */
export function gridPathD(rows: readonly string[], on: (ch: string) => boolean = (ch) => ch === "1"): string {
  const cols = Math.max(...rows.map((r) => r.length), 1);
  // 0 putaran penghalusan = sudut tetap tajam (gaya piksel)
  return gridLoops((x, y) => on(rows[y]?.[x] ?? " "), cols, rows.length, 0)
    .map((loop) => `M${loop.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join("L")}Z`)
    .join("");
}
