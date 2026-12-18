import { SPRITES, type PixelTheme, type Sprite } from "@/lib/pixel-themes";
import type { OpenerId } from "@/lib/openers";

/** Thumbnail piksel per desain (64 x 48), tiap jenis pembuka punya adegan sendiri. */
const INK = "#111111";
const PAPER = "#FFF4E0";
const PINK = "#FF8FB8";
const SUN = "#FFCA3A";
const LIME = "#B6F22E";
const SKY = "#5CC8FF";
const DIRT = "#B5713C";

function R({ x, y, w = 1, h = 1, c, o }: { x: number; y: number; w?: number; h?: number; c: string; o?: number }) {
  return <rect x={x} y={y} width={w} height={h} fill={c} opacity={o} />;
}

function Spr({ name, x, y, s = 1, c }: { name: Sprite; x: number; y: number; s?: number; c: string }) {
  return (
    <g>
      {SPRITES[name].flatMap((row, ry) =>
        [...row].map((bit, rx) => (bit === "1" ? <R key={`${rx}-${ry}`} x={x + rx * s} y={y + ry * s} w={s} h={s} c={c} /> : null)),
      )}
    </g>
  );
}

const CONFETTI = [[6, 6], [18, 3], [30, 9], [44, 4], [58, 8], [10, 20], [52, 18], [36, 14]] as const;

function Ambient({ theme }: { theme: PixelTheme }) {
  if (theme.scene === "salju") return <>{CONFETTI.map(([x, y], i) => <R key={i} x={x} y={y} w={2} h={2} c="#FFFFFF" />)}</>;
  if (theme.scene === "pesta") return <>{CONFETTI.map(([x, y], i) => <R key={i} x={x} y={y} w={2} h={2} c={[PINK, SUN, SKY, LIME][i % 4] ?? PINK} />)}</>;
  if (theme.scene === "masjid") return <><R x={52} y={5} w={5} h={5} c={SUN} /><R x={54} y={5} w={4} h={4} c={theme.bg} /></>;
  if (theme.scene === "kota") return <><R x={0} y={30} w={8} h={14} c={theme.color} o={0.35} /><R x={10} y={24} w={10} h={20} c={theme.color} o={0.35} /><R x={46} y={28} w={9} h={16} c={theme.color} o={0.35} /></>;
  if (theme.scene === "kampus") return <><R x={6} y={22} w={20} h={22} c={theme.color} o={0.3} /><R x={14} y={16} w={4} h={6} c={theme.color} o={0.3} /></>;
  return <><R x={0} y={34} w={30} h={10} c={theme.color} o={0.25} /><R x={34} y={30} w={30} h={14} c={theme.color} o={0.2} /></>;
}

const MAZE = ["0001000", "1101010", "0000010", "0111110", "0100000", "0101110", "0001000"];
const STARS = [[100, 55], [138, 25], [178, 52], [165, 105], [100, 165], [35, 105], [22, 52], [62, 25]] as const;

function Scene({ kind, theme }: { kind: OpenerId; theme: PixelTheme }) {
  const t = theme;
  switch (kind) {
    case "amplop":
      return (
        <>
          <R x={15} y={19} w={40} h={26} c={INK} />
          <R x={12} y={14} w={40} h={26} c={PAPER} />
          {Array.from({ length: 13 }, (_, i) => <R key={i} x={12 + i} y={15 + i} w={40 - 2 * i} h={1} c={t.color} />)}
          <R x={12} y={14} w={40} h={1} c={INK} /><R x={12} y={39} w={40} h={1} c={INK} /><R x={12} y={14} w={1} h={26} c={INK} /><R x={51} y={14} w={1} h={26} c={INK} />
          <Spr name="hati" x={28} y={22} c={PINK} />
          <R x={8} y={8} w={3} h={1} c={SUN} /><R x={9} y={7} w={1} h={3} c={SUN} /><R x={55} y={10} w={3} h={1} c={SUN} /><R x={56} y={9} w={1} h={3} c={SUN} />
        </>
      );
    case "labirin":
      return (
        <>
          <R x={10} y={2} w={44} h={44} c={INK} />
          {MAZE.flatMap((row, r) => [...row].map((cell, c) => (cell === "0" ? <R key={`${r}${c}`} x={11 + c * 6} y={3 + r * 6} w={6} h={6} c={PAPER} /> : null)))}
          <Spr name="orang" x={11} y={3} c="#7C5CFF" />
          <Spr name={t.goal} x={47} y={39} c={t.color} />
        </>
      );
    case "tangkap":
      return (
        <>
          {([[10, 6], [27, 17], [44, 8], [53, 24]] as const).map(([x, y], i) => (
            <g key={i}><R x={x + 3} y={y - 5} w={1} h={4} c={t.color} o={0.5} /><Spr name={t.item} x={x} y={y} c={t.color} /></g>
          ))}
          <R x={0} y={44} w={64} h={4} c={INK} />
          <Spr name="keranjang" x={25} y={34} s={2} c={SUN} />
        </>
      );
    case "kembar": {
      const faces: Sprite[] = [t.item, t.goal, "hati", "bintang"];
      return (
        <>
          {Array.from({ length: 12 }, (_, i) => {
            const x = 5 + (i % 4) * 14;
            const y = 4 + Math.floor(i / 4) * 14;
            const open = [1, 6, 10].includes(i);
            return (
              <g key={i}>
                <R x={x + 1} y={y + 1} w={12} h={12} c={INK} />
                <R x={x} y={y} w={12} h={12} c={INK} />
                <R x={x + 1} y={y + 1} w={10} h={10} c={open ? PAPER : PINK} />
                {open ? <Spr name={faces[i % 4] ?? "hati"} x={x + 2} y={y + 2} c={t.color} /> : <R x={x + 5} y={y + 5} w={2} h={2} c={SUN} />}
              </g>
            );
          })}
        </>
      );
    }
    case "harta":
      return (
        <>
          <R x={6} y={3} w={52} h={42} c={INK} />
          {Array.from({ length: 20 }, (_, i) => {
            const x = 7 + (i % 5) * 10;
            const y = 4 + Math.floor(i / 5) * 10;
            const dug = [6, 13, 4].includes(i);
            return (
              <g key={i}>
                <R x={x} y={y} w={9} h={9} c={dug ? PAPER : DIRT} />
                {!dug ? <R x={x} y={y} w={9} h={1} c="#D08F55" /> : null}
                {i === 13 ? <Spr name={t.item} x={x + 1} y={y + 1} c={t.color} /> : null}
                {dug && i !== 13 ? <R x={x + 4} y={y + 3} w={2} h={3} c={INK} /> : null}
              </g>
            );
          })}
        </>
      );
    case "bintang": {
      const pts = STARS.map(([x, y]) => [5 + (x / 200) * 54, 4 + (y / 190) * 40] as const);
      return (
        <>
          <R x={0} y={0} w={64} h={48} c="#1B1530" />
          <polygon points={pts.map((p) => p.join(",")).join(" ")} fill={PINK} opacity={0.35} stroke={SUN} strokeWidth={1} />
          {pts.map(([x, y], i) => <g key={i}><R x={x - 1.5} y={y - 1.5} w={3} h={3} c={SUN} /><R x={x - 0.5} y={y - 0.5} w={1} h={1} c="#FFFFFF" /></g>)}
        </>
      );
    }
    case "kunci":
      return (
        <>
          <R x={0} y={38} w={64} h={10} c="#6B4A3A" />
          <R x={14} y={5} w={36} h={36} c={INK} />
          <R x={16} y={7} w={32} h={32} c="#E8627C" />
          <R x={16} y={7} w={32} h={2} c="#F59AAE" />
          <Spr name="hati" x={37} y={10} c={t.color} />
          <R x={20} y={12} w={14} h={6} c={PAPER} /><R x={22} y={14} w={2} h={2} c={INK} /><R x={26} y={14} w={2} h={2} c={INK} /><R x={30} y={14} w={2} h={2} c={INK} />
          <R x={19} y={20} w={26} h={12} c={INK} /><R x={20} y={21} w={24} h={10} c="#F2B13D" />
          {[0, 1, 2].map((i) => <g key={i}><R x={21 + i * 8} y={22} w={7} h={8} c={PAPER} /><R x={23 + i * 8} y={24} w={3} h={4} c={INK} /></g>)}
          <R x={23} y={34} w={18} h={3} c="#6B5B7B" />
          <R x={52} y={8} w={6} h={4} c="#C98B5E" /><R x={55} y={7} w={3} h={2} c="#FFB020" />
        </>
      );
    case "pinata":
      return (
        <>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <R key={i} x={i * 8} y={0} w={4} h={3} c={[PINK, SUN, SKY, LIME][i % 4] ?? PINK} />)}
          <R x={32} y={2} w={1} h={10} c="#6B5B4B" />
          <Spr name="bintang" x={25} y={11} s={2} c={t.color} />
          <R x={20} y={20} w={2} h={2} c={SUN} /><R x={44} y={24} w={2} h={2} c={SKY} /><R x={38} y={30} w={2} h={2} c={PINK} /><R x={24} y={32} w={2} h={2} c={LIME} />
          <R x={0} y={38} w={64} h={10} c="#B77B4A" />
          <R x={6} y={34} w={14} h={2} c={INK} /><R x={4} y={32} w={4} h={6} c={t.color} />
        </>
      );
    case "kelereng":
      return (
        <>
          {[0, 1, 2, 3].map((i) => <R key={i} x={0} y={i * 12} w={64} h={11} c={i % 2 ? "#C98B4E" : "#BD7F44"} />)}
          <R x={22} y={3} w={20} h={14} c={INK} /><R x={24} y={5} w={16} h={10} c="#DDF3FF" /><R x={27} y={7} w={10} h={6} c="#2B1B4E" />
          <R x={10} y={22} w={8} h={8} c="#FF6A9A" /><R x={44} y={26} w={8} h={8} c={SKY} />
          <R x={31} y={20} w={2} h={2} c={PAPER} /><R x={31} y={26} w={2} h={2} c={PAPER} />
          <R x={29} y={33} w={6} h={6} c={INK} /><R x={30} y={34} w={4} h={4} c={t.color} /><R x={30} y={34} w={1} h={1} c="#FFFFFF" />
        </>
      );
    case "siram":
      return (
        <>
          <R x={0} y={0} w={64} h={32} c="#A9DDF5" />
          <R x={0} y={32} w={64} h={16} c="#8FD36B" />
          <R x={26} y={34} w={14} h={10} c="#C4673A" /><R x={24} y={32} w={18} h={3} c="#D9784A" />
          <R x={32} y={18} w={2} h={14} c="#3FAE4A" /><R x={27} y={24} w={5} h={2} c="#3FAE4A" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <R key={i} x={27 + (i % 4) * 3} y={11 + Math.floor(i / 4) * 4} w={3} h={3} c={i % 2 ? t.color : PINK} />)}
          <R x={31} y={14} w={4} h={3} c={SUN} />
          <R x={4} y={12} w={14} h={9} c={INK} /><R x={5} y={13} w={12} h={7} c="#6FA8DC" /><R x={18} y={17} w={6} h={2} c="#6FA8DC" />
          <R x={24} y={20} w={1} h={3} c={SKY} /><R x={26} y={24} w={1} h={3} c={SKY} /><R x={25} y={28} w={1} h={3} c={SKY} />
        </>
      );
    case "toga":
      return (
        <>
          <R x={0} y={0} w={64} h={30} c="#A9DDF5" />
          <R x={8} y={18} w={48} h={14} c="#E9DCC0" /><R x={12} y={9} w={40} h={5} c={SUN} />
          <Spr name="bintang" x={8} y={2} c={SUN} /><Spr name="bintang" x={48} y={3} c={SUN} />
          <R x={24} y={14} w={16} h={3} c={INK} /><R x={28} y={17} w={8} h={3} c="#22264B" /><R x={39} y={17} w={1} h={5} c={SUN} />
          <R x={0} y={32} w={64} h={16} c="#7BC96F" />
          {[4, 14, 24, 36, 46, 54].map((x, i) => <g key={i}><R x={x} y={34} w={6} h={5} c="#F2C9A0" /><R x={x - 1} y={39} w={8} h={9} c={i % 2 ? "#1F6F5C" : "#22264B"} /></g>)}
        </>
      );
    case "balon":
      return (
        <>
          {([[6, 6, PINK], [19, 2, SUN], [31, 9, SKY], [43, 3, LIME], [53, 10, t.color]] as const).map(([x, y, c], i) => (
            <g key={i}>
              <R x={x + 1} y={y} w={6} h={1} c={c} /><R x={x} y={y + 1} w={8} h={5} c={c} /><R x={x + 1} y={y + 6} w={6} h={1} c={c} />
              <R x={x + 3} y={y + 7} w={2} h={1} c={INK} /><R x={x + 3} y={y + 8} w={1} h={14} c={INK} />
              <R x={x + 1} y={y + 1} w={2} h={2} c="#FFFFFF" o={0.7} />
            </g>
          ))}
          <R x={0} y={44} w={64} h={4} c={INK} />
        </>
      );
    case "petualangan": {
      const snow = t.scene === "salju";
      return (
        <>
          <R x={0} y={38} w={64} h={5} c={t.night ? "#2F5E3A" : snow ? "#FFFFFF" : "#6BBF59"} />
          <R x={0} y={43} w={64} h={5} c={t.night ? "#3B2A1A" : "#8B5A2B"} />
          <Spr name="orang" x={13} y={31} c={t.color} />
          {t.hat === "toga" ? <><R x={12} y={30} w={9} h={1} c={INK} /><R x={20} y={31} w={1} h={3} c={SUN} /></> : null}
          {t.hat === "santa" ? <R x={14} y={29} w={6} h={2} c="#D7263D" /> : null}
          {t.hat === "peci" ? <R x={15} y={29} w={4} h={2} c={INK} /> : null}
          {t.hat === "pesta" ? <R x={15} y={28} w={3} h={3} c={PINK} /> : null}
          {t.hat === "bunga" ? <R x={14} y={30} w={6} h={1} c={PINK} /> : null}
          {t.hat === "ikat" ? <R x={13} y={30} w={7} h={1} c="#C8102E" /> : null}
          {([[24, 24], [32, 19], [40, 22]] as const).map(([x, y], i) => <Spr key={i} name={t.item} x={x} y={y} c={t.color} />)}
          <Spr name="batu" x={44} y={32} c="#7B6A58" />
          <Spr name={t.goal} x={54} y={30} c={t.color} />
          {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><R x={2 + i * 4} y={2} w={3} h={3} c={INK} /><R x={3 + i * 4} y={3} w={1} h={1} c={i < 3 ? t.color : "#FFFFFF"} /></g>)}
        </>
      );
    }
  }
}

export function CardScene({ kind, theme }: { kind: OpenerId; theme: PixelTheme }) {
  const dark = kind === "bintang";
  return (
    <svg viewBox="0 0 64 48" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true" className="absolute inset-0 size-full">
      <rect width="64" height="48" fill={theme.night ? "#151A40" : theme.bg} />
      {dark ? null : <Ambient theme={theme} />}
      <Scene kind={kind} theme={theme} />
    </svg>
  );
}
