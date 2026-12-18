import { Cloud, Frame, Glow, Ground, Heart, Hills, Moon, Skyline, Sparkle, Stars, Sun, Title, W, H, rnd } from "@/components/landing/design-art-kit";

const INK = "#1b1226";
const Person = ({ x, y, shirt, hair = "#2a1b3d", s = 1 }: { x: number; y: number; shirt: string; hair?: string; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle cy="-26" r="9" fill="#f1c9a5" /><path d="M-9 -28a9 9 0 0 1 18 0z" fill={hair} /><rect x="-9" y="-17" width="18" height="34" rx="8" fill={shirt} /></g>
);

/** Anniversary: tujuh adegan berbeda. */
export function RasiKita() {
  return (
    <Frame id="rasi" top="#080a24" mid="#1c1650" bottom="#4a2a6a">
      <Stars n={90} seed={61} maxY={220} />
      <Glow x={150} y={110} r={110} c="#ff8fb8" o={0.5} />
      <g stroke="#ffb3d0" strokeWidth="2" fill="none"><path d="M150 76C132 40 84 60 100 104C112 136 140 150 150 164C160 150 188 136 200 104C216 60 168 40 150 76Z" strokeDasharray="4 4" /></g>
      {[[150, 76], [100, 104], [124, 142], [150, 164], [176, 142], [200, 104], [78, 70], [222, 70]].map(([x, y], i) => <Sparkle key={i} x={x as number} y={y as number} s={i < 6 ? 8 : 5} c="#fff6c9" />)}
      <Heart x={150} y={112} s={1.8} c="#ff5c8a" />
      <Skyline y={262} c="#150f33" win="#ffcf80" seed={19} density={0.4} />
      <Ground y={290} a="#1c1536" b="#33284f" />
      <g transform="translate(192 228) rotate(-28)"><rect width="76" height="12" rx="5" fill="#cfd6ee" /><rect x="58" y="-3" width="26" height="18" rx="4" fill="#8a94c4" /></g>
      <path d="M180 246l-22 44M180 246l8 44M180 246l28 44" stroke="#8a94c4" strokeWidth="4" />
      <Person x={84} y={288} shirt="#ff7aa8" s={0.9} /><Person x={108} y={290} shirt="#7ab2ff" s={0.95} />
      <Title lines={["RASI KITA"]} y={308} c="#ffe08a" size={28} />
    </Frame>
  );
}

export function RumahKita() {
  const floors = [[88, 262, "#ffb3d0"], [84, 224, "#ffe08a"], [92, 186, "#a8e0ff"], [86, 148, "#c9ffc2"]] as const;
  return (
    <Frame id="rumah" top="#7ab8f0" mid="#bfe0ff" bottom="#f0f6ff">
      <Cloud x={50} y={70} s={1.2} /><Cloud x={250} y={120} s={1} /><Cloud x={210} y={46} s={0.8} />
      <line x1="150" y1="0" x2="150" y2="54" stroke="#6a4a2e" strokeWidth="3" />
      <g transform="translate(150 54)"><rect x="-20" y="-4" width="40" height="6" rx="2" fill="#ffd24a" /><g transform="translate(-30 4)"><rect width="60" height="34" fill="#ffe08a" /><path d="M-4 0l34 -18l34 18z" fill="#e5487d" /><rect x="22" y="12" width="16" height="22" fill="#a8e0ff" /></g></g>
      <ellipse cx="236" cy="190" rx="20" ry="26" fill="#ff7a5c" /><rect x="228" y="214" width="16" height="10" rx="2" fill="#8a5a3a" />
      {floors.map(([x, y, c], i) => (
        <g key={i}>
          <rect x={x} y={y} width="124" height="40" fill={c} stroke={INK} strokeWidth="2" opacity="0.98" />
          {[0, 1, 2].map((w) => <rect key={w} x={x + 12 + w * 38} y={y + 8} width="26" height="24" rx="2" fill="#fff4e0" stroke="#8a5a3a" strokeWidth="2" />)}
          <rect x={x - 6} y={y + 38} width="136" height="5" fill="#8a5a3a" />
        </g>
      ))}
      <path d="M78 148l72 -42l72 42z" fill="#e5487d" stroke={INK} strokeWidth="2" />
      <Heart x={150} y={134} s={0.7} c="#fff" />
      <Ground y={310} a="#58b86a" b="#7ad07a" />
      <Title lines={["RUMAH KITA"]} y={346} c="#fff" size={26} stroke="#1f5fa0" />
    </Frame>
  );
}

export function KotakCincin() {
  return (
    <Frame id="cincin" top="#2a0f2a" mid="#5a1a48" bottom="#a83a68">
      <Glow x={150} y={170} r={130} c="#ffd0e0" o={0.55} />
      <Stars n={30} seed={71} maxY={160} c="#ffe8f0" />
      <rect x="0" y="286" width={W} height="74" fill="#3a1030" />
      <ellipse cx="150" cy="298" rx="100" ry="16" fill="#000" opacity="0.3" />
      <g transform="translate(70 196)">
        <path d="M0 40h160v66a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8z" fill="#e5487d" />
        <path d="M0 40l14 -44h132l14 44z" fill="#ff7aa0" />
        <path d="M4 40h152" stroke="#ffd24a" strokeWidth="5" />
        <rect x="14" y="44" width="132" height="34" fill="#2a0a20" />
        <ellipse cx="80" cy="68" rx="38" ry="14" fill="#4a1038" />
        <g transform="translate(80 54)"><ellipse cy="10" rx="22" ry="9" fill="none" stroke="#ffd24a" strokeWidth="6" /><path d="M-12 -2l12 -18l12 18l-12 10z" fill="#e8f6ff" /><path d="M-12 -2h24" stroke="#8ad0ff" strokeWidth="1.5" /><Sparkle x={18} y={-20} s={10} c="#fff" /></g>
      </g>
      <g transform="translate(150 150)">{[0, 1, 2].map((i) => <g key={i} transform={`translate(${-26 + i * 26} 0)`}><rect x="-11" y="-14" width="22" height="28" rx="5" fill="#fff4e0" /><text y="6" textAnchor="middle" fontSize="16" fontFamily="var(--font-display), Impact, sans-serif" fill="#e5487d">{["1", "4", "3"][i]}</text></g>)}</g>
      <Title lines={["KOTAK", "CINCIN"]} y={64} c="#ffe08a" size={30} />
    </Frame>
  );
}

export function Bianglala() {
  const cx = 150, cy = 170, R = 96;
  return (
    <Frame id="bianglala" top="#1a1050" mid="#6a2a8a" bottom="#ff8aa8">
      <Stars n={50} seed={81} maxY={150} />
      <Moon x={252} y={44} r={14} />
      <Skyline y={286} c="#2a1850" win="#ffd98a" seed={23} density={0.3} />
      <Ground y={306} a="#2a1038" b="#4a2060" />
      <path d={`M${cx} ${cy}L${cx - 64} 306M${cx} ${cy}L${cx + 64} 306`} stroke="#ffd0e0" strokeWidth="6" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#ffd0e0" strokeWidth="5" /><circle cx={cx} cy={cy} r={R * 0.55} fill="none" stroke="#ffd0e0" strokeWidth="2" opacity="0.6" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        return <g key={i}><line x1={cx} y1={cy} x2={x} y2={y} stroke="#ffd0e0" strokeWidth="2" opacity="0.7" /><Glow x={x} y={y + 10} r={14} c="#ffd98a" o={0.7} /><rect x={x - 9} y={y} width="18" height="14" rx="4" fill={["#ff5c8a", "#ffd24a", "#5cc8ff", "#7cffb2"][i % 4]} /></g>;
      })}
      <circle cx={cx} cy={cy} r="12" fill="#ff5c8a" /><Heart x={cx} y={cy - 1} s={0.5} c="#fff" />
      <Title lines={["BIANGLALA", "BERDUA"]} y={52} c="#ffe08a" size={26} />
    </Frame>
  );
}

export function TeplesKenangan() {
  const r = rnd(91);
  const cols = ["#ff5c8a", "#ffd24a", "#5cc8ff", "#7cffb2", "#a58cff"];
  return (
    <Frame id="toples-k" top="#3a1a4a" mid="#7a3a6a" bottom="#d8788a">
      <Glow x={150} y={190} r={140} c="#ffb3c8" o={0.4} />
      <rect x="0" y="296" width={W} height="64" fill="#5a2a4a" /><rect x="0" y="296" width={W} height="5" fill="#8a4a6a" />
      <g transform="translate(76 92)">
        <path d="M14 0h124v22a14 14 0 0 0 14 14v132a30 30 0 0 1-30 30H30a30 30 0 0 1-30-30V36a14 14 0 0 0 14-14z" fill="#fff" opacity="0.28" />
        <rect x="10" y="-18" width="132" height="22" rx="8" fill="#ffd24a" />
        {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={22 + r() * 108} cy={92 + r() * 92} r="8" fill={cols[i % 5]} />)}
        {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={20 + ((i * 41) % 112)} cy={96 + ((i * 23) % 86)} r="2.5" fill="#fff" opacity="0.6" />)}
        <Heart x={76} y={52} s={1.4} c="#ff4d7d" />
        <path d="M14 0h124v22a14 14 0 0 0 14 14v132a30 30 0 0 1-30 30H30a30 30 0 0 1-30-30V36a14 14 0 0 0 14-14z" fill="none" stroke="#fff" strokeWidth="4" opacity="0.7" />
      </g>
      {[[40, 292, "#5cc8ff"], [262, 290, "#ffd24a"]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r="13" fill={c as string} />)}
      <Title lines={["TOPLES", "KENANGAN"]} y={56} c="#ffe8f0" size={28} stroke="#7a1a4a" />
    </Frame>
  );
}

export function Mercusuar() {
  return (
    <Frame id="mercusuar" top="#3a2a7a" mid="#ff8a7a" bottom="#ffd9a0">
      <Sun x={70} y={236} r={30} c="#fff2b0" />
      <path d="M0 252h300v108H0z" fill="#3a6aa8" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${262 + i * 14}q37 -8 75 0t75 0 75 0 75 0`} stroke="#ffd9a0" strokeWidth="2" fill="none" opacity={0.7 - i * 0.12} />)}
      <path d="M0 300Q80 280 160 306T300 296V360H0z" fill="#e8c88a" /><path d="M0 328Q100 308 200 332T300 322V360H0z" fill="#d6b070" />
      <g transform="translate(190 60)">
        <path d="M18 0h44l14 190H4z" fill="#fff4e0" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${6 + i * 0} ${40 + i * 50}h${68 - 4}l2 20H${4 + 2}z`} fill="#e5487d" />)}
        <rect x="14" y="-26" width="52" height="26" rx="4" fill="#2a1b3d" /><rect x="22" y="-20" width="36" height="14" fill="#ffe08a" />
        <path d="M10 -26l30 -22l30 22z" fill="#e5487d" />
        <Glow x={40} y={-13} r={34} c="#fff2b0" o={0.9} />
        <path d="M-120 -16l120 -8v16z" fill="#fff2b0" opacity="0.4" />
      </g>
      <Person x={70} y={318} shirt="#ff7aa8" s={0.9} /><Person x={94} y={320} shirt="#7ab2ff" s={0.95} />
      <Title lines={["MERCUSUAR", "SENJA"]} y={52} c="#fff4e0" size={26} />
    </Frame>
  );
}

export function PiknikSenja() {
  const bl = [[60, 100, "#ff5c8a"], [120, 70, "#ffd24a"], [232, 96, "#5cc8ff"], [190, 140, "#a58cff"]] as const;
  return (
    <Frame id="piknik" top="#ff9a7a" mid="#ffc08a" bottom="#ffe9b0">
      <Sun x={238} y={150} r={26} c="#fff2b0" />
      <Hills y={230} a="#58a85a" b="#78c86a" />
      {bl.map(([x, y, c], i) => <g key={i}><path d={`M${x} ${y + 22}q-6 40 4 80`} stroke="#fff" strokeWidth="1.2" fill="none" /><ellipse cx={x} cy={y} rx="14" ry="18" fill={c} /><ellipse cx={x - 4} cy={y - 6} rx="3" ry="5" fill="#fff" opacity="0.5" /></g>)}
      <g transform="translate(34 252)"><path d="M0 40l40 -34h172l40 34z" fill="#e5487d" /><path d="M0 40l40 -34h30l-30 34z" fill="#fff4e0" /><path d="M70 6h42l-26 34h-42zM154 6h42l-26 34h-42z" fill="#fff4e0" /></g>
      <g transform="translate(96 220)"><rect width="60" height="38" rx="6" fill="#c98a4a" /><path d="M10 0q20 -24 40 0" fill="none" stroke="#8a5a3a" strokeWidth="5" /><rect x="6" y="8" width="48" height="6" fill="#8a5a3a" opacity="0.4" /></g>
      <Person x={196} y={268} shirt="#7ab2ff" s={0.95} /><Person x={224} y={270} shirt="#ff7aa8" s={0.9} />
      <Title lines={["PIKNIK", "SENJA"]} y={52} c="#fff" size={30} stroke="#b0482a" />
    </Frame>
  );
}

/** Minta Maaf: tujuh adegan berbeda. */
export function HujanReda() {
  const arc = ["#ff5c5c", "#ffb13b", "#ffe14a", "#6ad86a", "#5cc8ff", "#7c7cff"];
  return (
    <Frame id="hujan" top="#bfe6ff" mid="#e9f6ff" bottom="#fff0d8">
      <Glow x={70} y={64} r={90} c="#fff" o={0.8} />
      {arc.map((c, i) => <path key={c} d={`M${10 + i * 7} 250Q150 ${30 + i * 7} ${290 - i * 7} 250`} fill="none" stroke={c} strokeWidth="7" opacity="0.85" />)}
      <Skyline y={252} c="#7a8fb8" win="#fff4c8" seed={29} density={0.3} />
      <Ground y={288} a="#8a8ea8" b="#a8acc4" />
      <g transform="translate(150 190)"><rect x="-4" y="0" width="140" height="8" fill="#ff5c5c" transform="translate(-70 0)" /><rect x="-60" y="8" width="5" height="80" fill="#4a4a68" /><rect x="60" y="8" width="5" height="80" fill="#4a4a68" /><text x="0" y="-4" textAnchor="middle" fontSize="9" fontFamily="var(--font-display), Impact, sans-serif" fill="#fff">HALTE</text></g>
      <Person x={130} y={274} shirt="#7ab2ff" s={1.05} /><Person x={170} y={276} shirt="#ff9ec0" s={1} />
      {Array.from({ length: 16 }, (_, i) => <line key={i} x1={(i * 19) % 300} y1={(i * 31) % 120} x2={(i * 19) % 300 - 3} y2={((i * 31) % 120) + 12} stroke="#a8c8f0" strokeWidth="1.5" opacity="0.5" />)}
      <Title lines={["HUJAN", "REDA"]} y={52} c="#fff" size={32} stroke="#3a6aa8" />
    </Frame>
  );
}

export function MangkukEmas() {
  return (
    <Frame id="mangkuk" top="#f0d8b8" mid="#e0c098" bottom="#a88a68">
      {[...Array(5)].map((_, i) => <line key={i} x1={i * 75} y1="0" x2={i * 75} y2="250" stroke="#8a6a48" strokeWidth="3" opacity="0.5" />)}
      {[...Array(5)].map((_, i) => <line key={i} x1="0" y1={i * 56 + 20} x2={W} y2={i * 56 + 20} stroke="#8a6a48" strokeWidth="3" opacity="0.5" />)}
      {[[240, 20], [262, 42], [226, 58], [270, 76]].map(([x, y], i) => <path key={i} d={`M${x} ${y}l10 -6l8 8l-8 10l-10 -4z`} fill={["#e05a3a", "#c93a2a", "#f08a4a", "#d04a30"][i]} />)}
      <rect x="40" y="244" width="220" height="116" rx="10" fill="#5a7a48" /><rect x="40" y="244" width="220" height="10" fill="#7a9a60" />
      <ellipse cx="150" cy="248" rx="100" ry="10" fill="#000" opacity="0.28" />
      <g transform="translate(46 118)">
        <path d="M0 22Q0 126 104 130Q208 126 208 22z" fill="#3a6a9a" /><ellipse cx="104" cy="22" rx="104" ry="20" fill="#5a8aba" /><ellipse cx="104" cy="22" rx="94" ry="14" fill="#2a4a6a" />
        <path d="M30 40Q50 60 40 84T70 120M150 50Q164 74 148 100T170 124M104 36l-8 30l18 20l-10 38" fill="none" stroke="#ffd24a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M18 56Q40 40 70 52" stroke="#fff" strokeWidth="3" opacity="0.4" fill="none" />
        <Sparkle x={96} y={70} s={9} c="#fff6c9" /><Sparkle x={166} y={92} s={6} c="#fff6c9" />
        <path d="M-6 118h220" stroke="#2a4a6a" strokeWidth="5" opacity="0.4" />
      </g>
      <Title lines={["MANGKUK", "EMAS"]} y={60} c="#fff4e0" size={30} stroke="#6a3a1a" />
    </Frame>
  );
}

export function BungaLayu() {
  return (
    <Frame id="bunga" top="#9a9ab8" mid="#c8c8dc" bottom="#f0e8d8">
      {Array.from({ length: 22 }, (_, i) => <line key={i} x1={(i * 29) % 300} y1={(i * 41) % 150} x2={(i * 29) % 300 - 4} y2={((i * 41) % 150) + 16} stroke="#7a8ab0" strokeWidth="1.6" opacity="0.5" />)}
      <Cloud x={70} y={50} s={1.4} c="#7a7a98" o={0.9} /><Cloud x={230} y={70} s={1.2} c="#8a8aa8" o={0.9} />
      <rect x="0" y="286" width={W} height="74" fill="#6a5a48" /><rect x="0" y="286" width={W} height="6" fill="#8a7a62" />
      <g transform="translate(150 180)">
        <path d="M-40 56h80l-10 88h-60z" fill="#c9683a" /><rect x="-46" y="48" width="92" height="14" rx="4" fill="#e0804a" />
        <path d="M0 50Q-2 0 30 -40" stroke="#5a8a4a" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M-4 20Q-34 8 -44 24Q-26 34 -4 20z" fill="#6a9a58" />
        <g transform="translate(36 -44) rotate(40)">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-16" rx="9" ry="16" fill="#d8a0b8" transform={`rotate(${a})`} />)}<circle r="9" fill="#a8885a" /></g>
        <path d="M30 -20q8 -2 10 8" stroke="#7aa8d8" strokeWidth="3" fill="none" />
      </g>
      <g transform="translate(206 140)"><path d="M0 0h54l-7 36h-40z" fill="#7aa8d8" /><rect x="-8" y="-4" width="70" height="8" rx="3" fill="#5a88b8" /><path d="M54 8q18 4 20 20" stroke="#7aa8d8" strokeWidth="6" fill="none" /><path d="M14 40q-4 18 0 28M30 40q-4 20 0 34" stroke="#a8d0f0" strokeWidth="2.5" fill="none" /></g>
      <Title lines={["BUNGA", "LAYU"]} y={52} c="#fff" size={32} stroke="#4a4a78" />
    </Frame>
  );
}

export function PerahuKertas() {
  return (
    <Frame id="perahu" top="#ffc8a0" mid="#ffe2b8" bottom="#bfe6ff">
      <Sun x={238} y={90} r={22} c="#fff2b0" />
      <Cloud x={60} y={60} s={1.1} />
      <Hills y={200} a="#6aa86a" b="#88c47a" />
      <path d="M0 234h300v126H0z" fill="#5aa0d8" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M0 ${250 + i * 22}q25 -10 50 0t50 0 50 0 50 0 50 0 50 0`} stroke="#bfe6ff" strokeWidth="2.5" fill="none" opacity={0.8 - i * 0.1} />)}
      <g transform="translate(78 168)">
        <path d="M0 60L22 20L74 20L94 60z" fill="#fff4e0" /><path d="M22 20L47 -52L74 20z" fill="#ffffff" /><path d="M47 -52v72" stroke="#c8b8a0" strokeWidth="2" />
        <path d="M0 60h94" stroke="#d8c8b0" strokeWidth="3" /><path d="M22 20h52" stroke="#d8c8b0" strokeWidth="2" />
        <Heart x={47} y={0} s={0.5} c="#ff5c8a" />
        <ellipse cx="47" cy="68" rx="62" ry="8" fill="#2a6aa0" opacity="0.4" />
      </g>
      <g transform="translate(220 270) scale(0.6)"><path d="M0 60L22 20L74 20L94 60z" fill="#ffd9e8" /><path d="M22 20L47 -52L74 20z" fill="#fff" /></g>
      <Title lines={["PERAHU", "KERTAS"]} y={52} c="#fff" size={30} stroke="#3a6aa8" />
    </Frame>
  );
}

export function PayungBersama() {
  return (
    <Frame id="payung" top="#6a7aa8" mid="#9aaad0" bottom="#d8e0f0">
      {Array.from({ length: 30 }, (_, i) => <line key={i} x1={(i * 23) % 300} y1={(i * 37) % 260} x2={(i * 23) % 300 - 5} y2={((i * 37) % 260) + 18} stroke="#e8f0ff" strokeWidth="1.6" opacity="0.6" />)}
      <Skyline y={246} c="#4a5a88" win="#ffe8a8" seed={37} density={0.3} />
      <Ground y={290} a="#5a6488" b="#7a84a8" />
      <ellipse cx="150" cy="324" rx="120" ry="16" fill="#9ab0d8" opacity="0.5" />
      <g transform="translate(150 150)">
        <path d="M-110 20Q-110 -70 0 -76Q110 -70 110 20Q74 4 55 20Q36 4 0 20Q-36 4 -55 20Q-74 4 -110 20z" fill="#ff7a9a" />
        <path d="M0 -76Q-30 -40 -20 20M0 -76Q30 -40 20 20M0 -76Q-70 -50 -55 20M0 -76Q70 -50 55 20" stroke="#c9455b" strokeWidth="2" fill="none" opacity="0.6" />
        <path d="M0 -76v-12" stroke="#4a4a68" strokeWidth="4" /><path d="M0 20V120" stroke="#4a4a68" strokeWidth="4" /><path d="M0 120q0 14 12 12" stroke="#4a4a68" strokeWidth="4" fill="none" />
      </g>
      <Person x={124} y={274} shirt="#7ab2ff" s={1.1} /><Person x={168} y={276} shirt="#ffd24a" s={1.05} />
      {[[40, 120, "#ff5c8a"], [260, 140, "#7cffb2"]].map(([x, y, c], i) => <ellipse key={i} cx={x as number} cy={y as number} rx="12" ry="15" fill={c as string} opacity="0.85" />)}
      <Title lines={["PAYUNG", "BERSAMA"]} y={52} c="#fff" size={28} stroke="#3a4a88" />
    </Frame>
  );
}

export function JembatanDamai() {
  return (
    <Frame id="jembatan" top="#ffb3a0" mid="#ffd9b0" bottom="#bfe0f0">
      <Sun x={150} y={170} r={28} c="#fff2b0" />
      <Cloud x={60} y={60} s={1.1} /><Cloud x={240} y={90} s={1} />
      <Hills y={210} a="#6aa86a" b="#88c47a" />
      <path d="M0 262h300v98H0z" fill="#4a90c8" />
      {[0, 1, 2].map((i) => <path key={i} d={`M0 ${284 + i * 20}q25 -8 50 0t50 0 50 0 50 0 50 0 50 0`} stroke="#bfe6ff" strokeWidth="2" fill="none" opacity="0.6" />)}
      <path d="M0 232Q150 170 300 232v22H0z" fill="#a8784a" /><path d="M0 232Q150 170 300 232" stroke="#6a4a2e" strokeWidth="5" fill="none" />
      {[30, 70, 110, 150, 190, 230, 270].map((x, i) => <line key={x} x1={x} y1={228 - Math.sin((x / 300) * Math.PI) * 52 + 4} x2={x} y2="250" stroke="#6a4a2e" strokeWidth="4" />)}
      {[[70, 236], [114, 214], [186, 214], [232, 238]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><path d="M0 0a8 8 0 1 1 16 0v8H0z" fill="#ffd24a" stroke="#8a6a1a" strokeWidth="1.5" /><rect x="6" y="9" width="4" height="6" fill="#8a6a1a" /><Heart x={8} y={4} s={0.25} c="#e5487d" /></g>)}
      <Title lines={["JEMBATAN", "DAMAI"]} y={52} c="#fff4e0" size={28} stroke="#b0482a" />
    </Frame>
  );
}

export function BeruangTambal() {
  return (
    <Frame id="beruang" top="#fff0e0" mid="#ffd9c0" bottom="#ffb8b0">
      {Array.from({ length: 12 }, (_, i) => <Heart key={i} x={(i * 61) % 300} y={20 + ((i * 47) % 200)} s={0.5} c="#fff" o={0.5} />)}
      <rect x="0" y="296" width={W} height="64" fill="#c98a6a" /><rect x="0" y="296" width={W} height="5" fill="#e0a888" />
      <g transform="translate(150 190)">
        <ellipse cx="0" cy="118" rx="80" ry="12" fill="#000" opacity="0.18" />
        <ellipse cx="-62" cy="-66" rx="24" ry="24" fill="#b87a4a" /><ellipse cx="62" cy="-66" rx="24" ry="24" fill="#b87a4a" />
        <ellipse cx="-62" cy="-66" rx="12" ry="12" fill="#e0a878" /><ellipse cx="62" cy="-66" rx="12" ry="12" fill="#e0a878" />
        <ellipse cx="0" cy="-24" rx="68" ry="62" fill="#c98a56" />
        <ellipse cx="0" cy="-6" rx="30" ry="22" fill="#f0d0a0" /><ellipse cx="0" cy="-14" rx="9" ry="6" fill={INK} />
        <circle cx="-24" cy="-36" r="6" fill={INK} /><circle cx="24" cy="-36" r="6" fill={INK} /><circle cx="-26" cy="-38" r="2" fill="#fff" /><circle cx="22" cy="-38" r="2" fill="#fff" />
        <path d="M-10 0q10 10 20 0" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx="0" cy="76" rx="54" ry="48" fill="#c98a56" /><ellipse cx="0" cy="82" rx="30" ry="30" fill="#f0d0a0" />
        <ellipse cx="-58" cy="62" rx="18" ry="30" fill="#b87a4a" transform="rotate(20 -58 62)" /><ellipse cx="58" cy="62" rx="18" ry="30" fill="#b87a4a" transform="rotate(-20 58 62)" />
        <ellipse cx="-30" cy="116" rx="22" ry="14" fill="#b87a4a" /><ellipse cx="30" cy="116" rx="22" ry="14" fill="#b87a4a" />
        <g><rect x="-46" y="-56" width="26" height="22" rx="3" fill="#fff4e0" transform="rotate(-10 -33 -45)" stroke="#8a5a3a" strokeWidth="1.5" strokeDasharray="3 2" /><Sparkle x={-33} y={-45} s={7} c="#ffd24a" /></g>
        <g><rect x="22" y="58" width="28" height="24" rx="3" fill="#a8e0ff" stroke="#8a5a3a" strokeWidth="1.5" strokeDasharray="3 2" /><Heart x={36} y={70} s={0.4} c="#ff5c8a" /></g>
      </g>
      <Title lines={["BERUANG", "BERTAMBAL"]} y={52} c="#fff" size={26} stroke="#a0502a" />
    </Frame>
  );
}
