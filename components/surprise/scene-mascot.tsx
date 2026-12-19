"use client";

import { useEffect, useRef } from "react";
import { sfx } from "@/lib/scene-sound";
import type { Pet } from "@/lib/scene-story";
import { Q, prepareHd } from "@/components/surprise/scene-kit";

/** Maskot piksel yang duduk di tepi atas adegan: berkedip, ekor bergoyang, bisa dielus. */
const MW = 40;
const MH = 24;
const INK = "#1d1226";

const PALETTE: Record<Pet, { body: string; light: string; dark: string; ear: string }> = {
  cat: { body: "#E8903A", light: "#F6B66B", dark: "#C46A22", ear: "#FF9DB8" },
  dog: { body: "#D9B27C", light: "#F2D9AE", dark: "#9A6B3C", ear: "#8A5A2E" },
  bunny: { body: "#F3E9E2", light: "#FFFFFF", dark: "#D5C2BB", ear: "#FF9DB8" },
};

type Heart = { x: number; y: number; life: number };

function px(c: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = color;
  if (w > 30) {
    c.fillRect(x, y, w, h);
    return;
  }
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(1.2, Math.min(w, h) * 0.34));
  c.fill();
}

function heart(c: CanvasRenderingContext2D, color: string, x: number, y: number, s: number) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x + 2.5 * s, y + 4 * s);
  c.bezierCurveTo(x - 1.5 * s, y + 1.2 * s, x + 0.2 * s, y - 1.2 * s, x + 2.5 * s, y + 0.8 * s);
  c.bezierCurveTo(x + 4.8 * s, y - 1.2 * s, x + 6.5 * s, y + 1.2 * s, x + 2.5 * s, y + 4 * s);
  c.fill();
}

function outlined(c: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) {
  px(c, INK, x - 1, y - 1, w + 2, h + 2);
  px(c, color, x, y, w, h);
}

function drawPet(c: CanvasRenderingContext2D, pet: Pet, t: number, blink: boolean, hearts: Heart[]) {
  const p = PALETTE[pet];
  c.clearRect(0, 0, MW, MH);
  // papan tempat duduk
  px(c, INK, 0, 21, MW, 3);
  px(c, "#8B5E48", 0, 21, MW, 2);
  px(c, "#B47A5C", 0, 21, MW, 1);

  const sway = Math.round(Math.sin(t * 2.4) * 1.4);
  const breathe = Math.round(Math.sin(t * 1.6) * 0.5 + 0.5);

  // ekor
  outlined(c, p.body, 30, 12 + sway, 6, 3);
  outlined(c, p.dark, 34, 10 + sway, 3, 4);
  // badan
  outlined(c, p.body, 11, 9 + breathe, 22, 12 - breathe);
  px(c, p.light, 12, 9 + breathe, 20, 2);
  px(c, p.dark, 17, 9 + breathe, 2, 5);
  px(c, p.dark, 23, 9 + breathe, 2, 5);
  px(c, p.dark, 28, 9 + breathe, 2, 4);
  // kaki depan
  outlined(c, p.light, 12, 18, 6, 3);
  outlined(c, p.light, 20, 18, 6, 3);
  // kepala
  outlined(c, p.body, 2, 7, 13, 12);
  if (pet === "cat") {
    outlined(c, p.body, 2, 3, 3, 5);
    outlined(c, p.body, 12, 3, 3, 5);
    px(c, p.ear, 3, 4, 1, 3);
    px(c, p.ear, 13, 4, 1, 3);
  } else if (pet === "dog") {
    outlined(c, p.ear, 0, 8, 3, 9);
    outlined(c, p.ear, 14, 8, 3, 9);
  } else {
    outlined(c, p.body, 4, 0, 3, 8);
    outlined(c, p.body, 10, 0, 3, 8);
    px(c, p.ear, 5, 1, 1, 6);
    px(c, p.ear, 11, 1, 1, 6);
  }
  // moncong
  px(c, p.light, 5, 13, 7, 5);
  px(c, "#FF7F9C", 8, 13, 2, 1);
  px(c, INK, 8, 14, 1, 1);
  px(c, INK, 6, 15, 2, 1);
  px(c, INK, 9, 15, 2, 1);
  // mata
  if (blink) {
    px(c, INK, 4, 11, 3, 1);
    px(c, INK, 10, 11, 3, 1);
  } else {
    px(c, INK, 5, 10, 2, 3);
    px(c, INK, 10, 10, 2, 3);
    px(c, "#FFFFFF", 5, 10, 1, 1);
    px(c, "#FFFFFF", 10, 10, 1, 1);
  }
  px(c, "#FF9DB8", 3, 14, 2, 1);
  px(c, "#FF9DB8", 12, 14, 2, 1);
  // zzz
  const z = Math.floor(t * 1.2) % 3;
  for (let i = 0; i <= z; i += 1) px(c, "#FFF4E0", 17 + i * 3, 5 - i * 2, 2, 1);
  // hati
  for (const h of hearts) {
    const a = Math.max(0, Math.min(1, h.life));
    c.globalAlpha = a;
    heart(c, "#FF5D8F", h.x, h.y, 1);
    c.globalAlpha = 1;
  }
}

export function SceneMascot({ pet, interactive, className }: { pet: Pet; interactive: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const hearts = useRef<Heart[]>([]);

  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    prepareHd(canvas, c, MW, MH);
    let raf = 0;
    let last = performance.now();
    let t = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      for (const h of hearts.current) {
        h.y -= dt * 9;
        h.life -= dt * 0.8;
      }
      hearts.current = hearts.current.filter((h) => h.life > 0);
      drawPet(c, pet, t, t % 3.4 > 3.25 || hearts.current.length > 0, hearts.current);
      raf = window.requestAnimationFrame(frame);
    };
    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [pet]);

  return (
    <canvas
      ref={ref}
      width={MW * Q}
      height={MH * Q}
      aria-hidden="true"
      onPointerDown={() => {
        if (!interactive) return;
        sfx("meow");
        hearts.current.push({ x: 6 + Math.random() * 10, y: 4, life: 1 }, { x: 18 + Math.random() * 10, y: 2, life: 1 });
      }}
      style={{ aspectRatio: `${MW} / ${MH}` }}
      className={`${interactive ? "pointer-events-auto" : "pointer-events-none"} ${className ?? ""}`}
    />
  );
}
