"use client";

import { useCallback } from "react";
import { sfx } from "@/lib/scene-sound";
import { SceneCanvas, W, label, loop, rect, type Ctx, type SceneSetup } from "@/components/surprise/scene-kit";
import { backdrop, drawPad, drawRocketPx, type RocketStage } from "@/components/surprise/scene-rocket-art";
import { pixelTheme } from "@/lib/pixel-themes";

/** Pendaratan terakhir roket di Planet Impian (otomatis), lalu lanjut ke surat. Gambar memakai ulang adegan Roket. */
const ST: RocketStage = { sky: ["#06222E", "#0B3B4F", "#1B6B7A"], ground: ["#35BBA5", "#17806F"], deco: "bintang" };
const GROUND_Y = 150;
const PAD = 100;
const HALF = 14;

export function FinalLanding({ text, onDone }: { text: string; onDone: () => void }) {
  const theme = pixelTheme("wisuda", null, "roket");
  const setup = useCallback<SceneSetup>(
    (c: Ctx, _canvas, _to, opts) => {
      let landed = false;
      let done = false;
      const stop = loop((_dt, t) => {
        c.drawImage(backdrop(ST, 2, GROUND_Y), 0, 0);
        for (let i = 0; i < 12; i += 1) {
          if (Math.sin(t * 2.4 + i * 1.9) > 0.2) {
            const x = (i * 71 + 13) % W;
            const y = (i * 41 + 9) % (GROUND_Y - 30);
            rect(c, "#FFFFFF", x - 1, y, 3, 1);
            rect(c, "#FFFFFF", x, y - 1, 1, 3);
          }
        }
        drawPad(c, PAD, HALF, GROUND_Y, t);
        const k = Math.min(1, t / 2.4);
        const ease = 1 - Math.pow(1 - k, 3);
        const bottom = -14 + ease * (GROUND_Y + 14);
        const flame = k < 1 ? 1 - ease * 0.6 : 0;
        if (k >= 1 && !landed) {
          landed = true;
          sfx("ting");
        }
        drawRocketPx(c, PAD, bottom, 0, flame, t);
        if (landed) {
          for (let i = 0; i < 6; i += 1) rect(c, "#C9C2D8", PAD - 18 + i * 7, GROUND_Y - 3 - Math.round(Math.min(1, t - 2.4) * 4), 3, 2);
          label(c, text, 80, 40, "#FFFFFF", 9);
        }
        if (t > 3.6 && !done) {
          done = true;
          opts.current.onWin();
        }
      });
      return stop;
    },
    [text],
  );
  return <SceneCanvas aria="Roket mendarat" caption="" setup={setup} onWin={onDone} theme={theme} />;
}
