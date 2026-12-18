import { Cloud, Frame, Glow, Ground, Heart, Hills, Moon, Skyline, Sparkle, Stars, Sun, Title, W, H, rnd } from "@/components/landing/design-art-kit";

const INK = "#1b1226";

/** Pengakuan: tujuh adegan berbeda. */
export function Loker() {
  return (
    <Frame id="loker" top="#f7a58b" mid="#e98a9e" bottom="#6b4a8a">
      <Skyline y={210} c="#7a5a92" win="#ffe2a8" seed={2} density={0.3} />
      <Ground y={300} a="#5b4378" b="#7b5c98" />
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(${k ? 232 : -8} 90)`}>
          <rect width="76" height="214" rx="4" fill={k ? "#8f6fb0" : "#5ec2b6"} />
          <rect x="6" y="8" width="64" height="198" rx="3" fill="#000" opacity="0.12" />
          {[0, 1, 2].map((v) => <rect key={v} x="14" y={22 + v * 8} width="48" height="3" rx="1.5" fill="#000" opacity="0.28" />)}
          <rect x="30" y="110" width="16" height="34" rx="5" fill="#d8d3e8" />
        </g>
      ))}
      <g transform="translate(70 70)">
        <rect width="160" height="236" rx="6" fill="#f26b7c" />
        <rect x="8" y="8" width="144" height="220" rx="4" fill="#ff8693" />
        <rect x="8" y="8" width="144" height="220" rx="4" fill="none" stroke="#c9455b" strokeWidth="3" />
        {[0, 1, 2, 3].map((v) => <rect key={v} x="30" y={30 + v * 9} width="100" height="4" rx="2" fill="#c9455b" opacity="0.6" />)}
        <rect x="52" y="150" width="56" height="36" rx="5" fill="#2a1b3d" />
        {[0, 1, 2].map((d) => <rect key={d} x={58 + d * 17} y="158" width="13" height="20" rx="3" fill="#ffe2a8" />)}
        <rect x="64" y="200" width="32" height="8" rx="3" fill="#c9455b" />
      </g>
      <g transform="translate(160 36)"><ellipse cx="0" cy="12" rx="46" ry="14" fill="#f5a35b" /><circle cx="-32" cy="2" r="13" fill="#f5a35b" /><path d="M-40 -8l4 -9 6 8z M-30 -9l6 -8 4 9z" fill="#f5a35b" /><circle cx="-36" cy="1" r="1.8" fill={INK} /><circle cx="-28" cy="1" r="1.8" fill={INK} /></g>
      <Heart x={210} y={116} s={0.9} c="#ffd0dc" />
      <Title lines={["LOKER", "RAHASIA"]} y={118} c="#ffe08a" size={28} />
      <Sparkle x={52} y={80} s={7} c="#fff" /><Sparkle x={248} y={170} s={6} c="#fff" />
    </Frame>
  );
}

export function Jendela() {
  const lit = [[1, 1, "#ffd98a"], [0, 2, "#a8e0ff"], [2, 2, "#ffb3c8"], [1, 3, "#c9ffc2"], [2, 0, "#ffd98a"], [0, 0, "#cdb8ff"]] as const;
  return (
    <Frame id="jendela" top="#120f2e" mid="#2a2060" bottom="#5a3a78">
      <Stars n={50} seed={8} maxY={130} />
      <Moon x={252} y={46} r={14} />
      <rect x="16" y="86" width="268" height="274" fill="#6b3a4e" />
      <rect x="16" y="86" width="268" height="274" fill="#000" opacity="0.18" />
      {[0, 1, 2].flatMap((cx) => [0, 1, 2, 3].map((cy) => {
        const hit = lit.find(([a, b]) => a === cx && b === cy);
        return (
          <g key={`${cx}${cy}`} transform={`translate(${34 + cx * 84} ${100 + cy * 62})`}>
            <rect width="62" height="50" rx="3" fill={hit ? hit[2] : "#2b2240"} />
            {hit ? <path d="M16 50v-16a10 10 0 0 1 30 0v16z" fill="#000" opacity="0.5" /> : null}
            <rect width="62" height="50" rx="3" fill="none" stroke="#e8d2b8" strokeWidth="3" />
            <rect x="29" width="3" height="50" fill="#e8d2b8" />
          </g>
        );
      }))}
      <g transform="translate(104 140)"><rect width="92" height="116" rx="6" fill="#ffd98a" /><circle cx="46" cy="52" r="20" fill="#3b2a30" /><rect x="22" y="64" width="48" height="40" rx="14" fill="#7aa8d8" /><rect x="34" y="76" width="24" height="20" fill="#fff" /></g>
      <Glow x={150} y={200} r={80} c="#ffd98a" o={0.5} />
      <Title lines={["JENDELA", "SEBERANG"]} y={52} c="#cfe6ff" size={26} />
    </Frame>
  );
}

export function KotakPos() {
  return (
    <Frame id="kotakpos" top="#0d1230" mid="#1c2a5c" bottom="#3b4a8a">
      <Stars n={40} seed={4} maxY={150} />
      <Moon x={60} y={56} r={15} />
      <Skyline y={252} c="#141a3d" win="#ffd98a" seed={11} density={0.35} />
      <Ground y={288} a="#1a1f3f" b="#2b3566" />
      <rect x="196" y="118" width="6" height="172" fill="#2b2f4d" />
      <g><rect x="170" y="110" width="52" height="8" rx="3" fill="#2b2f4d" /><Glow x={176} y={124} r={50} c="#ffe08a" o={0.7} /><circle cx="176" cy="122" r="9" fill="#fff2b0" /></g>
      <g transform="translate(78 168)">
        <rect x="26" y="70" width="14" height="54" fill="#3a3a58" />
        <path d="M0 62a46 52 0 0 1 92 0v10H0z" transform="translate(-6 -22)" fill="#d73a52" />
        <rect x="-8" y="40" width="108" height="42" rx="8" fill="#d73a52" />
        <rect x="6" y="52" width="70" height="8" rx="3" fill="#2a1020" />
        <path d="M70 40h24v-26h-24z" fill="#ffe08a" />
        <path d="M-2 40Q46 8 98 40" fill="#ee5a70" />
      </g>
      {[[30, 250, -14], [244, 262, 12], [210, 230, -6]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><rect width="36" height="24" rx="2" fill="#fff4e0" /><path d="M0 0l18 13L36 0" fill="none" stroke="#e5487d" strokeWidth="2" /><Heart x={18} y={16} s={0.4} c="#ff8fb8" /></g>
      ))}
      <Title lines={["KOTAK POS", "MALAM"]} y={64} c="#ffe08a" size={26} />
    </Frame>
  );
}

export function Atap() {
  return (
    <Frame id="atap" top="#0a0a22" mid="#22164f" bottom="#6a3a7a">
      <Stars n={80} seed={21} maxY={210} />
      <Skyline y={258} c="#150f33" win="#ffcf80" seed={9} density={0.4} />
      <g transform="translate(150 70)" stroke="#ff9ec0" strokeWidth="2" fill="#ff9ec0">
        <path d="M-60 40L-28 0L0 22L30 -8L62 36" fill="none" /><path d="M-60 40L0 96L62 36" fill="none" strokeDasharray="3 4" />
        {[[-60, 40], [-28, 0], [0, 22], [30, -8], [62, 36], [0, 96]].map(([x, y], i) => <Sparkle key={i} x={x as number} y={y as number} s={7} c="#fff" />)}
        <Heart x={0} y={50} s={1.5} c="#ff5c8a" />
      </g>
      <Ground y={288} a="#1c1536" b="#33284f" />
      <g transform="translate(176 214) rotate(-24)"><rect width="84" height="14" rx="5" fill="#cfd6ee" /><rect x="64" y="-3" width="28" height="20" rx="4" fill="#8a94c4" /></g>
      <path d="M168 232l-26 56M168 232l8 56M168 232l30 56" stroke="#8a94c4" strokeWidth="4" />
      <g transform="translate(70 252)"><circle cx="0" cy="-26" r="9" fill="#f1c9a5" /><rect x="-9" y="-17" width="18" height="34" rx="8" fill="#ff7aa8" /></g>
      <g transform="translate(94 254)"><circle cx="0" cy="-26" r="9" fill="#f1c9a5" /><rect x="-9" y="-17" width="18" height="34" rx="8" fill="#7ab2ff" /></g>
      <Title lines={["ATAP", "BINTANG"]} y={48} c="#ffe08a" size={28} />
    </Frame>
  );
}

export function Lorong() {
  const bk = ["#e5487d", "#ffd24a", "#5cc8ff", "#7cffb2", "#a58cff", "#ff9a5c"];
  const r = rnd(13);
  return (
    <Frame id="lorong" top="#3a2a1a" bottom="#6a4a2e">
      <rect x="0" y="0" width={W} height="300" fill="#5a3b26" />
      {[0, 1, 2, 3].map((row) => (
        <g key={row}>
          <rect x="0" y={44 + row * 62} width={W} height="6" fill="#2a1a10" />
          {Array.from({ length: 14 }, (_, i) => {
            const w = 12 + r() * 12, h = 30 + r() * 20;
            return <rect key={i} x={i * 22 + 4} y={44 + row * 62 - h} width={w} height={h} rx="1.5" fill={bk[(i + row) % bk.length]} />;
          })}
        </g>
      ))}
      <Glow x={150} y={60} r={110} c="#ffe08a" o={0.5} />
      <Ground y={286} a="#c99a64" b="#e2b87c" />
      {[60, 150, 240].map((x) => <path key={x} d={`M${x} 286l-10 -18h20z`} fill="#a9784a" />)}
      <g transform="translate(120 224)"><rect width="46" height="14" rx="2" fill="#e5487d" /><rect y="14" width="40" height="12" rx="2" fill="#5cc8ff" /></g>
      <g transform="translate(60 230)"><circle cy="-24" r="10" fill="#f1c9a5" /><rect x="-10" y="-14" width="20" height="34" rx="9" fill="#7c5cff" /><path d="M-10 -30a10 10 0 0 1 20 0z" fill="#2a1b3d" /></g>
      {[[220, 150], [248, 200], [34, 130]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 12 - 10})`}><rect width="28" height="20" rx="2" fill="#fff4e0" /><Heart x={14} y={10} s={0.4} c="#ff6b94" /></g>)}
      <Title lines={["LARI DI", "LORONG BUKU"]} y={36} c="#fff4e0" size={24} />
    </Frame>
  );
}

export function Halte() {
  return (
    <Frame id="halte" top="#5a4a9a" mid="#f08a7a" bottom="#ffd9a0">
      <Sun x={216} y={196} r={26} c="#fff2b0" />
      <Skyline y={246} c="#4a3a78" win="#ffe2a8" seed={17} density={0.3} />
      <Ground y={286} a="#3b3358" b="#5a4f7e" />
      <rect x="0" y="296" width={W} height="6" fill="#ffe08a" opacity="0.7" />
      <g transform="translate(62 128)">
        <rect x="0" y="0" width="150" height="14" rx="3" fill="#e5487d" />
        <rect x="6" y="14" width="6" height="146" fill="#2a1b3d" /><rect x="138" y="14" width="6" height="146" fill="#2a1b3d" />
        <rect x="12" y="14" width="126" height="88" fill="#a8d8f0" opacity="0.35" />
        <text x="75" y="11" textAnchor="middle" fontSize="10" fontFamily="var(--font-display), Impact, sans-serif" fill="#fff">HALTE</text>
        <rect x="22" y="128" width="106" height="10" rx="2" fill="#8a5a3a" />
        <g transform="translate(46 108)"><circle cy="-8" r="9" fill="#f1c9a5" /><rect x="-9" y="2" width="18" height="30" rx="8" fill="#7ab2ff" /></g>
        <g transform="translate(78 108)"><circle cy="-8" r="9" fill="#f1c9a5" /><rect x="-9" y="2" width="18" height="30" rx="8" fill="#ff7aa8" /></g>
      </g>
      {[[40, 70, "#ff5c8a"], [92, 42, "#ffd24a"], [236, 64, "#5cc8ff"], [262, 128, "#7cffb2"]].map(([x, y, c], i) => (
        <g key={i}><path d={`M${x} ${Number(y) + 24}q-4 40 6 70`} stroke="#fff" strokeWidth="1.2" fill="none" opacity="0.7" /><ellipse cx={x as number} cy={y as number} rx="15" ry="19" fill={c as string} /><ellipse cx={(x as number) - 5} cy={(y as number) - 7} rx="4" ry="6" fill="#fff" opacity="0.5" /></g>
      ))}
      <Title lines={["HALTE", "SENJA"]} y={52} c="#fff4e0" size={30} />
    </Frame>
  );
}

export function Lampion() {
  const cols = ["#ff5c5c", "#ffb13b", "#ff7ab0", "#ffd24a", "#ff8a4a"];
  return (
    <Frame id="lampion" top="#150a2a" mid="#3a1450" bottom="#7a2a58">
      <Stars n={45} seed={31} maxY={170} />
      <path d="M-10 40Q150 90 310 30" stroke="#2a1b3d" strokeWidth="3" fill="none" />
      {[24, 78, 132, 186, 240].map((x, i) => {
        const y = 66 + Math.sin(i * 1.4) * 12 + (i === 2 ? 22 : 0);
        return (
          <g key={x}>
            <line x1={x} y1={y - 30} x2={x} y2={y - 14} stroke="#2a1b3d" strokeWidth="2" />
            <Glow x={x} y={y + 18} r={44} c={cols[i]!} o={0.7} />
            <rect x={x - 17} y={y - 14} width="34" height="6" rx="2" fill="#6a2a1a" />
            <ellipse cx={x} cy={y + 18} rx="21" ry="26" fill={cols[i]} />
            <ellipse cx={x - 7} cy={y + 14} rx="5" ry="12" fill="#fff" opacity="0.3" />
            <rect x={x - 17} y={y + 40} width="34" height="6" rx="2" fill="#6a2a1a" />
            <line x1={x} y1={y + 46} x2={x} y2={y + 66} stroke="#ffd24a" strokeWidth="2" />
          </g>
        );
      })}
      <Ground y={300} a="#2a1038" b="#4a2060" />
      <g transform="translate(150 236)">{[-44, 0, 44].map((x, i) => <g key={i}><ellipse cx={x} cy="30" rx="18" ry="6" fill="#000" opacity="0.3" /><circle cx={x} cy="14" r="14" fill={["#ff8fb8", "#7ab2ff", "#ffd24a"][i]} /><circle cx={x - 4} cy="10" r="4" fill="#fff" opacity="0.5" /></g>)}</g>
      <Title lines={["LAMPION", "MALAM"]} y={216} c="#ffe08a" size={26} />
    </Frame>
  );
}

/** Ulang Tahun: tujuh adegan berbeda. */
export function KueMalam() {
  return (
    <Frame id="kue" top="#2a2250" mid="#5a4a8a" bottom="#c9a0c0">
      <rect x="0" y="0" width={W} height="270" fill="#e9cfc2" />
      <rect x="0" y="0" width={W} height="270" fill="#2a2250" opacity="0.55" />
      <rect x="22" y="30" width="86" height="104" rx="4" fill="#0e0b2a" stroke="#c9b8a0" strokeWidth="5" />
      <Moon x={70} y={66} r={12} /><Stars n={12} seed={6} maxY={120} />
      <circle cx="226" cy="72" r="34" fill="#f5eee0" stroke="#8a6a50" strokeWidth="4" /><path d="M226 72V52M226 72l14 8" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <Ground y={262} a="#c9a0c0" b="#e0bcd4" />
      <ellipse cx="150" cy="292" rx="106" ry="26" fill="#f1e4ee" /><ellipse cx="150" cy="288" rx="92" ry="20" fill="#fff" opacity="0.7" />
      <path d="M62 226h176v50a88 20 0 0 1-176 0z" fill="#e2a870" /><ellipse cx="150" cy="226" rx="88" ry="22" fill="#f6d8a4" />
      <path d="M62 226q10 26 22 0t22 0 22 0 22 0 22 0 22 0 22 0 22 0v10H62z" fill="#ffb3d0" />
      {[96, 150, 204].map((x, i) => <g key={x}><rect x={x - 4} y="186" width="8" height="34" rx="2" fill={["#5cc8ff", "#ffd24a", "#ff7aa8"][i]} /><Glow x={x} y={178} r={20} c="#ffd98a" o={0.9} /><ellipse cx={x} cy="178" rx="4" ry="8" fill="#ffd24a" /></g>)}
      <Title lines={["KUE TENGAH", "MALAM"]} y={176} c="#fff4e0" size={22} />
      {[[40, 190], [262, 160], [250, 250]].map(([x, y], i) => <Sparkle key={i} x={x as number} y={y as number} s={7} c="#ffe08a" />)}
    </Frame>
  );
}

export function BalonKejutan() {
  const bl = [["#ff5c8a", 70, 124, 24], ["#ffd24a", 150, 90, 28], ["#5cc8ff", 228, 132, 25], ["#a58cff", 102, 210, 22], ["#7cffb2", 200, 228, 22]] as const;
  return (
    <Frame id="balon" top="#ffe3f0" mid="#ffc2dc" bottom="#ff94bd">
      {[...Array(9)].map((_, i) => <rect key={i} x={i * 36} y="0" width="18" height={H} fill="#fff" opacity="0.28" />)}
      <path d="M0 18h300" stroke="#fff" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${i * 40 + 6} 18l14 0l-7 22z`} fill={["#ff5c8a", "#ffd24a", "#5cc8ff", "#7cffb2"][i % 4]} />)}
      <Ground y={300} a="#b86a5a" b="#d98a6a" />
      {bl.map(([c, x, y, r], i) => (
        <g key={i}>
          <path d={`M${x} ${y + r * 1.2}q-8 50 6 90`} stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.8" />
          <ellipse cx={x} cy={y} rx={r} ry={r * 1.25} fill={c} /><ellipse cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.25} ry={r * 0.4} fill="#fff" opacity="0.55" />
          <rect x={x - 8} y={y - 7} width="16" height="14" rx="2" fill="#fff4e0" /><Heart x={x} y={y} s={0.35} c="#e5487d" />
        </g>
      ))}
      <g transform="translate(210 286)"><rect width="48" height="32" fill="#5cc8ff" /><rect x="20" width="8" height="32" fill="#ffd24a" /></g>
      <g transform="translate(40 290)"><rect width="38" height="28" fill="#ff7aa8" /><rect x="15" width="8" height="28" fill="#fff" /></g>
      <Title lines={["BALON", "KEJUTAN"]} y={86} c="#fff" size={30} />
    </Frame>
  );
}

export function PinataPesta() {
  return (
    <Frame id="pinata" top="#6ad0ff" mid="#bdeaff" bottom="#fff2c0">
      <Sun x={44} y={52} r={16} />
      <Cloud x={230} y={60} s={1.1} /><Cloud x={110} y={110} s={0.8} />
      <Hills y={260} a="#58b86a" b="#7ad07a" />
      <line x1="0" y1="40" x2={W} y2="40" stroke="#8a5a3a" strokeWidth="4" />
      <line x1="150" y1="40" x2="150" y2="96" stroke="#8a5a3a" strokeWidth="3" />
      <g transform="translate(150 150)">
        <ellipse cx="0" cy="0" rx="58" ry="46" fill="#ff5c8a" />
        {[-40, -20, 0, 20, 40].map((x, i) => <path key={x} d={`M${x - 14} ${36 - Math.abs(x) / 8}q14 -${14} 28 0q-14 10 -28 0z`} fill={["#ffd24a", "#5cc8ff", "#7cffb2", "#a58cff", "#ffd24a"][i]} />)}
        {[-30, -8, 14, 36].map((x, i) => <rect key={x} x={x - 12} y={-30 + (i % 2) * 6} width="24" height="10" rx="5" fill={["#ffd24a", "#5cc8ff", "#7cffb2", "#a58cff"][i]} />)}
        <path d="M-46 -16l-22 -18l14 -2l4 -12" fill="none" /><ellipse cx="-62" cy="6" rx="16" ry="12" fill="#ffd24a" /><ellipse cx="62" cy="6" rx="16" ry="12" fill="#ffd24a" />
        <circle cx="-48" cy="-30" r="12" fill="#ff5c8a" /><circle cx="-52" cy="-34" r="2" fill={INK} />
      </g>
      <g transform="translate(48 270) rotate(-30)"><rect width="84" height="9" rx="4" fill="#c98a4a" /><rect x="60" width="24" height="9" rx="4" fill="#ff5c8a" /></g>
      {[[90, 200, "#ff5c8a"], [210, 214, "#ffd24a"], [244, 170, "#5cc8ff"], [60, 168, "#7cffb2"], [172, 238, "#a58cff"]].map(([x, y, c], i) => <rect key={i} x={x as number} y={y as number} width="8" height="12" rx="2" fill={c as string} transform={`rotate(${i * 40} ${x} ${y})`} />)}
      <Title lines={["PUKUL", "PIÑATA"]} y={290} c="#fff4e0" size={26} />
    </Frame>
  );
}

export function KadoBertumpuk() {
  const gifts = [[70, 236, 98, 62, "#e5487d", "#ffd24a"], [168, 250, 88, 50, "#5cc8ff", "#fff4e0"], [100, 176, 72, 60, "#7c5cff", "#ffd24a"], [196, 194, 62, 56, "#ffb13b", "#e5487d"], [122, 122, 50, 54, "#2ec4a6", "#fff4e0"]] as const;
  return (
    <Frame id="kado" top="#ffd3a0" mid="#ffb08a" bottom="#d97a8a">
      <Sparkle x={40} y={60} s={9} c="#fff" /><Sparkle x={260} y={100} s={7} c="#fff" /><Sparkle x={220} y={50} s={5} c="#ffe08a" />
      <path d="M0 40l10 14-10 14z" fill="#fff" opacity="0.4" /><path d="M0 50h300" stroke="#fff" strokeWidth="2" opacity="0.5" />
      {[24, 60, 96, 132, 168, 204, 240, 276].map((x, i) => <path key={x} d={`M${x} 50l9 -6l9 6v20h-18z`} fill={["#ff5c8a", "#ffd24a", "#5cc8ff", "#7cffb2"][i % 4]} opacity="0.85" />)}
      <Ground y={300} a="#9a5a4a" b="#c27a5a" />
      {gifts.map(([x, y, w, h, c, rb], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} rx="5" fill={c} /><rect x={x} y={y} width={w} height="10" rx="4" fill="#000" opacity="0.15" />
          <rect x={x + w / 2 - 6} y={y} width="12" height={h} fill={rb} /><rect x={x} y={y + h / 2 - 6} width={w} height="12" fill={rb} opacity="0.9" />
          <path d={`M${x + w / 2} ${y}c-22 -22 -26 6 0 0c22 -22 26 6 0 0z`} fill={rb} />
        </g>
      ))}
      <Title lines={["KADO", "BERTUMPUK"]} y={96} c="#fff4e0" size={26} />
    </Frame>
  );
}

export function ToplesPermen() {
  const r = rnd(41);
  const cols = ["#ff5c8a", "#ffd24a", "#5cc8ff", "#7cffb2", "#a58cff", "#ff9a5c"];
  return (
    <Frame id="toples" top="#ffe9f2" mid="#ffd0e4" bottom="#ffb8d4">
      {[...Array(12)].map((_, i) => <circle key={i} cx={(i * 53) % 300} cy={30 + ((i * 37) % 180)} r={3 + (i % 3)} fill={cols[i % 6]} opacity="0.5" />)}
      <rect x="0" y="300" width={W} height="60" fill="#c27a8a" /><rect x="0" y="300" width={W} height="6" fill="#e098a8" />
      <g transform="translate(66 96)">
        <rect x="0" y="0" width="168" height="196" rx="30" fill="#fff" opacity="0.5" />
        <rect x="14" y="-22" width="140" height="28" rx="10" fill="#ff5c8a" /><circle cx="84" cy="-32" r="10" fill="#ffd24a" />
        {Array.from({ length: 34 }, (_, i) => { const x = 16 + r() * 130, y = 80 + r() * 100; return <circle key={i} cx={x} cy={y} r={9 + r() * 4} fill={cols[i % 6]} />; })}
        {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={20 + (i * 47) % 120} cy={90 + (i * 29) % 90} r="3" fill="#fff" opacity="0.5" />)}
        <rect x="0" y="0" width="168" height="196" rx="30" fill="none" stroke="#fff" strokeWidth="5" opacity="0.8" />
        <rect x="14" y="14" width="10" height="120" rx="5" fill="#fff" opacity="0.55" />
      </g>
      <circle cx="40" cy="300" r="11" fill="#5cc8ff" /><circle cx="264" cy="296" r="12" fill="#ffd24a" /><circle cx="248" cy="316" r="10" fill="#7cffb2" />
      <Title lines={["TOPLES", "PERMEN"]} y={62} c="#fff" size={30} stroke="#c2336a" />
    </Frame>
  );
}

export function KeretaPesta() {
  return (
    <Frame id="kereta" top="#7ad0ff" mid="#c5ecff" bottom="#fff0c0">
      <Cloud x={70} y={70} s={1.2} /><Cloud x={220} y={50} s={1} />
      {[[40, 130, "#ff5c8a"], [100, 100, "#ffd24a"], [210, 120, "#a58cff"], [262, 90, "#7cffb2"]].map(([x, y, c], i) => <g key={i}><path d={`M${x} ${Number(y) + 20}l0 36`} stroke="#fff" strokeWidth="1.2" /><ellipse cx={x as number} cy={y as number} rx="13" ry="16" fill={c as string} /></g>)}
      <Hills y={250} a="#58b86a" b="#7ad07a" />
      <rect x="0" y="282" width={W} height="10" fill="#8a5a3a" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 20} y="292" width="8" height="24" fill="#6a4228" />)}
      <rect x="0" y="278" width={W} height="4" fill="#cfd6ee" />
      {[0, 1, 2].map((i) => {
        const x = 24 + i * 92, c = ["#e5487d", "#5cc8ff", "#ffb13b"][i]!;
        return (
          <g key={i} transform={`translate(${x} 214)`}>
            <rect width="84" height="56" rx="8" fill={c} />
            {i === 0 ? <><rect x="56" y="-28" width="26" height="30" rx="4" fill="#2a1b3d" /><rect x="14" y="-18" width="16" height="20" fill="#2a1b3d" /><circle cx="22" cy="-26" r="8" fill="#fff" opacity="0.8" /></> : <><rect x="12" y="10" width="26" height="22" rx="3" fill="#fff4e0" /><rect x="46" y="10" width="26" height="22" rx="3" fill="#fff4e0" /></>}
            <circle cx="20" cy="58" r="11" fill="#2a1b3d" /><circle cx="64" cy="58" r="11" fill="#2a1b3d" />
            <circle cx="20" cy="58" r="4" fill="#ffd24a" /><circle cx="64" cy="58" r="4" fill="#ffd24a" />
          </g>
        );
      })}
      <Title lines={["KERETA", "PESTA"]} y={60} c="#fff" size={30} stroke="#1f6fb0" />
    </Frame>
  );
}

export function TamanLampu() {
  return (
    <Frame id="taman" top="#1a1040" mid="#3a2070" bottom="#7a4a98">
      <Stars n={40} seed={55} maxY={120} />
      <path d="M0 78Q75 130 150 84T300 90" stroke="#2a1b3d" strokeWidth="2.5" fill="none" />
      {[16, 60, 104, 150, 196, 242, 286].map((x, i) => <g key={x}><Glow x={x} y={96 + Math.sin(i) * 14} r={22} c={["#ffd24a", "#ff8fb8", "#7cffb2", "#5cc8ff"][i % 4]!} o={0.9} /><circle cx={x} cy={96 + Math.sin(i) * 14} r="5" fill="#fff" /></g>)}
      <Hills y={230} a="#1f4a3a" b="#2f6a4a" />
      <g fill="#14382c">{[[30, 214], [250, 208], [150, 196]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="26" /><circle cx={(x as number) + 18} cy={(y as number) + 8} r="20" /></g>)}</g>
      <path d="M150 360Q120 300 160 270T150 230" stroke="#e8d2a8" strokeWidth="26" fill="none" strokeLinecap="round" opacity="0.9" />
      <g transform="translate(150 222)"><rect x="-40" y="-8" width="80" height="14" rx="4" fill="#fff4e0" /><rect x="-30" y="-34" width="60" height="26" rx="6" fill="#ffb3d0" /><rect x="-3" y="-48" width="6" height="14" fill="#5cc8ff" /><ellipse cx="0" cy="-52" rx="3" ry="6" fill="#ffd24a" /></g>
      <g transform="translate(120 306)"><circle cy="-22" r="9" fill="#f1c9a5" /><rect x="-9" y="-13" width="18" height="30" rx="8" fill="#ff7aa8" /></g>
      <Title lines={["TAMAN", "LAMPU"]} y={52} c="#ffe08a" size={30} />
    </Frame>
  );
}
