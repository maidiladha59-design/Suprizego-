import { Cloud, Frame, Glow, Ground, Heart, Hills, Moon, Skyline, Sparkle, Stars, Sun, Title, W, H, rnd } from "@/components/landing/design-art-kit";

const INK = "#1b1226";
const Person = ({ x, y, shirt, hair = "#2a1b3d", s = 1 }: { x: number; y: number; shirt: string; hair?: string; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle cy="-26" r="9" fill="#f1c9a5" /><path d="M-9 -28a9 9 0 0 1 18 0z" fill={hair} /><rect x="-9" y="-17" width="18" height="34" rx="8" fill={shirt} /></g>
);
const Cap = ({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M-22 0L0 -11L22 0L0 11z" fill="#1b1a3a" /><path d="M-12 6v10Q0 22 12 16V6L0 11z" fill="#2a2a5a" /><path d="M0 0L18 5v14" stroke="#ffd24a" strokeWidth="2" fill="none" /><circle cx="18" cy="20" r="2.5" fill="#ffd24a" /></g>
);

/** Wisuda: tujuh adegan berbeda. Hari Toga = panggung seremoni (tirai, spanduk, meja hakim, layar proyektor), sama dengan game-nya. */
export function HariToga() {
  return (
    <Frame id="toga" top="#0f1233" mid="#1f2660" bottom="#161b48">
      {/* tirai samping + kain atas */}
      <rect x="0" y="0" width="40" height={H} fill="#b01630" /><rect x="260" y="0" width="40" height={H} fill="#b01630" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${6 + i * 8} 0v${H}`} stroke="#7a0e20" strokeWidth="3" />)}
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${262 + i * 8} 0v${H}`} stroke="#7a0e20" strokeWidth="3" />)}
      <rect x="0" y="0" width={W} height="24" fill="#b8182e" /><rect x="0" y="24" width={W} height="4" fill="#ffd24a" />
      {/* spanduk marun */}
      {[52, 214].map((x) => <g key={x}><rect x={x} y="34" width="40" height="112" fill="#7a1230" /><rect x={x} y="34" width="40" height="6" fill="#c9a24a" /><circle cx={x + 20} cy="82" r="13" fill="#c9a24a" /><circle cx={x + 20} cy="82" r="7" fill="#7a1230" /><rect x={x + 18} y="70" width="4" height="24" fill="#c9a24a" /></g>)}
      {/* layar proyektor dengan foto kenangan */}
      <rect x="96" y="44" width="108" height="6" fill="#888aa0" />
      <rect x="100" y="50" width="100" height="78" fill="#1b1226" /><rect x="103" y="53" width="94" height="72" fill="#ff8e5e" />
      <rect x="103" y="53" width="94" height="24" fill="#ff6a3d" /><rect x="103" y="77" width="94" height="22" fill="#ff93be" />
      <circle cx="172" cy="78" r="13" fill="#fff2b0" /><path d="M103 125v-14q24 -16 48 -4t46 -8v26z" fill="#8fd13a" />
      <rect x="126" y="100" width="10" height="20" fill="#1b1a3a" /><rect x="140" y="104" width="9" height="16" fill="#e5487d" />
      {/* lampu gantung + sorotan */}
      <path d="M150 28v14" stroke="#1b1226" strokeWidth="3" /><circle cx="150" cy="48" r="6" fill="#ffd98a" />
      <path d="M144 30L110 296H190L156 30z" fill="#fff8dc" opacity="0.14" />
      {/* meja hakim + hakim */}
      <rect x="212" y="214" width="62" height="70" fill="#1b1226" /><rect x="215" y="217" width="56" height="64" fill="#8a5a32" /><rect x="215" y="217" width="56" height="7" fill="#6a4222" />
      <circle cx="243" cy="252" r="11" fill="#e0b050" /><circle cx="243" cy="252" r="6" fill="#8a5a32" />
      <rect x="228" y="176" width="32" height="40" fill="#7a1230" /><rect x="242" y="176" width="6" height="40" fill="#c9a24a" />
      <rect x="232" y="152" width="24" height="24" fill="#f1c9a5" /><rect x="232" y="150" width="24" height="7" fill="#1b1226" />
      {/* lantai kayu + tanda sorotan */}
      <Ground y={282} a="#6a3c32" b="#4a2620" />
      {[0, 1, 2].map((k) => <g key={k} stroke="#ffd24a" strokeWidth="3"><path d={`M${74 + k * 44} 312l12 12M${86 + k * 44} 312l-12 12`} /></g>)}
      <Person x={72} y={294} shirt="#1b1a3a" s={1.25} />
      <Cap x={72} y={247} s={0.8} />
      {/* lampu depan + penonton */}
      <rect x="0" y="336" width={W} height="24" fill="#1b1226" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={20 + i * 43} cy="356" r="18" fill="#2a1a34" />)}
      <Title lines={["HARI TOGA"]} y={324} c="#ffe08a" size={26} />
    </Frame>
  );
}

export function RoketCita() {
  return (
    <Frame id="roket" top="#07081e" mid="#1c1250" bottom="#4a2a78">
      <Stars n={100} seed={101} maxY={300} />
      <g transform="translate(240 80)"><circle r="30" fill="#e0a070" /><ellipse rx="52" ry="10" fill="none" stroke="#f0c898" strokeWidth="4" transform="rotate(-18)" /><circle cx="-10" cy="-8" r="7" fill="#c98050" opacity="0.7" /><circle cx="10" cy="10" r="5" fill="#c98050" opacity="0.7" /></g>
      <circle cx="46" cy="160" r="12" fill="#7ab2ff" /><circle cx="42" cy="156" r="4" fill="#fff" opacity="0.5" />
      <path d="M0 300Q60 262 120 292T300 280V360H0z" fill="#c9684a" /><path d="M0 330Q100 300 200 328T300 316V360H0z" fill="#a0482e" />
      <rect x="200" y="256" width="4" height="40" fill="#cfd6ee" /><path d="M204 256h30l-8 10l8 10h-30z" fill="#ff5c8a" />
      <g transform="translate(120 70)">
        <path d="M30 150l-12 -10v40z M54 150l12 -10v40z" fill="#e5487d" />
        <path d="M42 0Q70 36 66 110v40H18V110Q14 36 42 0z" fill="#f4f6ff" /><path d="M42 0Q56 18 62 44H22Q28 18 42 0z" fill="#e5487d" />
        <circle cx="42" cy="82" r="14" fill="#5cc8ff" stroke="#8a94c4" strokeWidth="4" /><circle cx="38" cy="78" r="4" fill="#fff" opacity="0.7" />
        <rect x="18" y="124" width="48" height="8" fill="#cfd6ee" />
        <path d="M26 152Q42 214 58 152z" fill="#ffb13b" /><path d="M32 152Q42 192 52 152z" fill="#fff2b0" />
        <Glow x={42} y={170} r={34} c="#ffb13b" o={0.7} />
      </g>
      <rect x="20" y="70" width="16" height="120" rx="3" fill="#102040" stroke="#5cc8ff" strokeWidth="2" />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x="23" y={180 - i * 12} width="10" height="8" fill={i < 6 ? "#7cffb2" : "#2a3a5a"} />)}
      <Title lines={["ROKET", "CITA-CITA"]} y={48} c="#ffe08a" size={28} />
    </Frame>
  );
}

export function PanggungSelamat() {
  const bl = [[50, 120, "#ff5c8a"], [92, 80, "#ffd24a"], [210, 96, "#5cc8ff"], [254, 140, "#7cffb2"], [160, 60, "#a58cff"]] as const;
  return (
    <Frame id="panggung" top="#1a0f3a" mid="#3a1a6a" bottom="#8a3a8a">
      <Stars n={26} seed={111} maxY={100} />
      <path d="M-20 0L110 280H190L320 0z" fill="#fff2b0" opacity="0.14" />
      {[[40, 8], [150, 4], [260, 8]].map(([x, y], i) => <g key={i}><rect x={(x as number) - 14} y={y as number} width="28" height="14" rx="3" fill="#2a2a4a" /><Glow x={x as number} y={(y as number) + 18} r={26} c="#fff2b0" o={0.8} /></g>)}
      <rect x="40" y="150" width="220" height="130" fill="#6a2a5a" /><rect x="40" y="150" width="220" height="10" fill="#8a3a74" />
      <text x="150" y="196" textAnchor="middle" fontSize="26" fontFamily="var(--font-display), Impact, sans-serif" fill="#ffe08a" stroke={INK} strokeWidth="4" paintOrder="stroke">SELAMAT!</text>
      {bl.map(([x, y, c], i) => <g key={i}><path d={`M${x} ${Number(y) + 22}q-6 50 6 100`} stroke="#fff" strokeWidth="1.2" fill="none" opacity="0.7" /><ellipse cx={x} cy={y} rx="14" ry="18" fill={c} /><ellipse cx={x - 4} cy={y - 6} rx="3" ry="5" fill="#fff" opacity="0.5" /></g>)}
      <rect x="0" y="280" width={W} height="80" fill="#3a1a3a" /><rect x="0" y="280" width={W} height="8" fill="#e0a050" />
      <g transform="translate(220 224)"><rect width="40" height="56" fill="#a8683a" /><circle cx="20" cy="22" r="8" fill="#ffd24a" /></g>
      <Person x={110} y={262} shirt="#1b1a3a" s={1.15} /><Cap x={110} y={226} r={-6} s={0.8} />
      {[10, 52, 94, 136, 178, 220, 262].map((x, i) => <circle key={x} cx={x + 14} cy={338 + (i % 2) * 6} r="16" fill="#1a0f2a" />)}
      <Title lines={["PANGGUNG"]} y={118} c="#fff" size={26} />
    </Frame>
  );
}

export function GerbangKampus() {
  return (
    <Frame id="gerbang" top="#7ac8ff" mid="#c8ecff" bottom="#fff4d0">
      <Cloud x={60} y={60} s={1.2} /><Cloud x={240} y={90} s={1} />
      <Hills y={220} a="#4aa85a" b="#6ac86a" />
      <g transform="translate(60 98)">
        <rect x="0" y="52" width="180" height="130" fill="#d8c8a8" /><rect x="0" y="52" width="180" height="10" fill="#b8a888" />
        <path d="M-10 52L90 -4L190 52z" fill="#3a5cc9" /><rect x="84" y="-24" width="12" height="24" fill="#cfd6ee" /><path d="M96 -24h28l-8 8l8 8H96z" fill="#e5487d" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={14 + i * 44} y="74" width="28" height="42" rx="14" fill="#7aa8d8" stroke="#8a7858" strokeWidth="3" />)}
        <rect x="68" y="124" width="44" height="58" rx="22" fill="#5a3a2a" />
      </g>
      <Ground y={290} a="#c8b8a0" b="#e0d0b8" />
      <path d="M100 360L140 290H160L200 360z" fill="#e8dcc4" />
      {[[40, 270], [250, 266]].map(([x, y], i) => <g key={i}><rect x={(x as number) - 4} y={y as number} width="8" height="30" fill="#6a4a2a" /><circle cx={x} cy={(y as number) - 8} r="26" fill="#3a8a4a" /><circle cx={(x as number) + 12} cy={y as number} r="18" fill="#4aa85a" /></g>)}
      <Person x={130} y={330} shirt="#1b1a3a" s={1} /><Cap x={130} y={296} s={0.7} /><Person x={172} y={332} shirt="#e5487d" s={1} />
      <Title lines={["GERBANG", "KAMPUS"]} y={48} c="#fff" size={28} stroke="#1f3a93" />
    </Frame>
  );
}

export function PerpusTerakhir() {
  const bk = ["#e5487d", "#ffd24a", "#5cc8ff", "#7cffb2", "#a58cff", "#ff9a5c", "#2ec4a6"];
  const r = rnd(121);
  return (
    <Frame id="perpus" top="#2a1a0a" bottom="#5a3a20">
      <rect x="0" y="0" width={W} height="320" fill="#4a2e1a" />
      {[0, 1, 2, 3, 4].map((row) => <g key={row}><rect x="0" y={64 + row * 52} width={W} height="6" fill="#2a1608" />{Array.from({ length: 16 }, (_, i) => { const w = 10 + r() * 10, h = 28 + r() * 16; return <rect key={i} x={i * 19 + 4} y={64 + row * 52 - h} width={w} height={h} rx="1.5" fill={bk[(i * 3 + row) % bk.length]} />; })}</g>)}
      <rect x="0" y="0" width={W} height="40" fill="#2a1608" />
      <g transform="translate(150 18)">{[-96, -32, 32, 96].map((x) => <g key={x}><rect x={x - 3} y="-18" width="6" height="14" fill="#2a2a2a" /><path d={`M${x - 22} 0h44l-8 18h-28z`} fill="#2e8a5a" /><Glow x={x} y={30} r={44} c="#ffe8a0" o={0.6} /></g>)}</g>
      <g transform="translate(106 232)"><rect width="90" height="44" rx="4" fill="#8a5a3a" /><rect x="8" y="-14" width="74" height="16" rx="2" fill="#fff4e0" /><path d="M45 -14v16" stroke="#c8b8a0" strokeWidth="2" /><circle cx="22" cy="-22" r="6" fill="#ffd24a" /></g>
      <Ground y={300} a="#6a4228" b="#8a5a38" />
      {[[30, 150], [262, 180]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><rect width="18" height="14" fill="#fff4e0" /><Heart x={9} y={7} s={0.3} c="#e5487d" /></g>)}
      <Title lines={["PERPUS", "TERAKHIR"]} y={110} c="#ffe08a" size={26} />
    </Frame>
  );
}

export function GulunganIjazah() {
  return (
    <Frame id="ijazah" top="#1a2a5a" mid="#2a3a8a" bottom="#5a6ac0">
      <Stars n={30} seed={131} maxY={120} c="#ffe8a0" />
      <Glow x={150} y={170} r={120} c="#ffd24a" o={0.4} />
      <Ground y={300} a="#1a2040" b="#2a3260" />
      <g transform="translate(60 150)">
        <rect width="180" height="130" rx="8" fill="#8a4a2a" /><rect y="40" width="180" height="12" fill="#ffd24a" /><rect y="78" width="180" height="12" fill="#ffd24a" />
        {[40, 90, 140].map((x) => <rect key={x} x={x - 8} y="0" width="16" height="130" fill="#6a3a1a" opacity="0.4" />)}
        <rect x="70" y="46" width="40" height="40" rx="6" fill="#ffd24a" /><circle cx="90" cy="66" r="9" fill="#2a1b3d" /><rect x="87" y="66" width="6" height="14" fill="#2a1b3d" />
      </g>
      <g transform="translate(90 74) rotate(-8)"><rect width="130" height="64" rx="32" fill="#fff4e0" /><ellipse cx="116" cy="32" rx="14" ry="32" fill="#e8dcc4" /><rect x="40" y="26" width="52" height="6" rx="3" fill="#d8c8a8" /><rect x="52" y="38" width="30" height="5" rx="2.5" fill="#d8c8a8" /><rect x="-4" y="22" width="14" height="20" fill="#e5487d" /></g>
      <Cap x={238} y={90} r={20} s={1.2} />
      <Title lines={["GULUNGAN", "IJAZAH"]} y={300} c="#ffe08a" size={24} stroke={INK} />
      <Sparkle x={52} y={110} s={8} c="#fff" /><Sparkle x={256} y={200} s={6} c="#fff" />
    </Frame>
  );
}

export function PialaJuara() {
  return (
    <Frame id="piala" top="#3a1a6a" mid="#7a3a9a" bottom="#ff8aa8">
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M150 250L${i * 26 - 6} -10`} stroke="#ffe8a0" strokeWidth="14" opacity="0.1" />)}
      <Stars n={30} seed={141} maxY={200} c="#ffe8a0" />
      <Glow x={150} y={170} r={120} c="#ffd24a" o={0.55} />
      <Ground y={300} a="#4a2060" b="#6a3080" />
      <rect x="86" y="262" width="128" height="38" rx="4" fill="#8a3a4a" /><rect x="86" y="262" width="128" height="8" fill="#b0586a" />
      <g transform="translate(150 110)">
        <path d="M-62 -10Q-96 -8 -90 28Q-84 52 -52 54" fill="none" stroke="#e8a020" strokeWidth="9" strokeLinecap="round" />
        <path d="M62 -10Q96 -8 90 28Q84 52 52 54" fill="none" stroke="#e8a020" strokeWidth="9" strokeLinecap="round" />
        <path d="M-64 -30H64Q64 54 0 76Q-64 54 -64 -30z" fill="#ffd24a" /><path d="M-64 -30H-30Q-34 50 -2 74Q-64 54 -64 -30z" fill="#fff2b0" opacity="0.6" />
        <rect x="-10" y="74" width="20" height="46" fill="#e8a020" /><path d="M-42 120h84l8 30h-100z" fill="#ffd24a" />
        <Heart x={0} y={10} s={1.4} c="#e5487d" /><Sparkle x={-48} y={-46} s={10} c="#fff" /><Sparkle x={52} y={-54} s={7} c="#fff" />
      </g>
      <Title lines={["PIALA", "JUARA"]} y={56} c="#fff" size={32} stroke="#6a1a5a" />
    </Frame>
  );
}

/** Kenangan: delapan adegan hari spesial. */
export function Loteng() {
  return (
    <Frame id="loteng" top="#3a2418" bottom="#6a4a30">
      <rect x="0" y="0" width={W} height="300" fill="#5a3a26" />
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={i * 34} y1="0" x2={i * 34} y2="300" stroke="#3a2418" strokeWidth="2" opacity="0.6" />)}
      <path d="M0 0L150 90L300 0v-10H0z" fill="#2a1608" opacity="0.5" />
      <rect x="196" y="30" width="70" height="86" fill="#1a2a5a" stroke="#c8a878" strokeWidth="6" /><Moon x={228} y={62} r={10} /><Stars n={10} seed={7} maxY={110} />
      <Glow x={150} y={190} r={120} c="#ffb86a" o={0.55} />
      <path d="M150 190L40 0M150 190L260 0M150 190L0 150M150 190L300 130" stroke="#ffd98a" strokeWidth="10" opacity="0.12" />
      <Ground y={286} a="#8a6a44" b="#a8885a" />
      <g transform="translate(70 130)">
        <rect width="160" height="150" rx="4" fill="#c9985a" /><rect y="46" width="160" height="10" fill="#a8783a" />
        <path d="M-6 10L20 -22L80 -10L140 -22L166 10z" fill="#b8884a" />
        <rect x="64" y="-6" width="32" height="52" fill="#e5487d" opacity="0.9" /><rect x="64" y="-6" width="32" height="10" fill="#c93a64" />
        <rect x="46" y="70" width="68" height="46" rx="4" fill="#fff4e0" /><text x="80" y="98" textAnchor="middle" fontSize="12" fontFamily="var(--font-display), Impact, sans-serif" fill="#6a3a1a">KENANGAN</text>
        <rect x="-2" y="140" width="164" height="12" fill="#a8783a" />
      </g>
      {[[40, 250, -12], [236, 262, 14]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><rect width="34" height="26" fill="#fff4e0" /><rect x="3" y="3" width="28" height="16" fill="#a8d8f0" /><Heart x={17} y={12} s={0.3} c="#e5487d" /></g>)}
      <Title lines={["KOTAK DI", "LOTENG"]} y={50} c="#ffe08a" size={26} />
    </Frame>
  );
}

export function BolaSalju() {
  return (
    <Frame id="salju" top="#0e1a3a" mid="#1a2a5a" bottom="#3a4a7a">
      <rect x="0" y="0" width={W} height="40" fill="#0a1228" opacity="0.5" /><rect x="10" y="40" width="64" height="86" fill="#0a1228" stroke="#c8a878" strokeWidth="5" /><Stars n={10} seed={33} maxY={110} />
      <Ground y={296} a="#4a3020" b="#6a4a30" />
      <g transform="translate(150 150)">
        <circle r="104" fill="#a8d0f0" opacity="0.28" /><circle r="104" fill="none" stroke="#d8ecff" strokeWidth="4" opacity="0.8" />
        <path d="M-20 -50a40 40 0 0 1 20 -42" stroke="#fff" strokeWidth="6" opacity="0.6" fill="none" strokeLinecap="round" />
        <path d="M-90 52Q0 20 90 52Q80 100 0 104Q-80 100 -90 52z" fill="#f4faff" />
        <path d="M-40 52L0 -62L40 52z" fill="#1f7a4a" /><path d="M-30 26L0 -34L30 26z" fill="#2e9a5a" /><path d="M-48 70L0 -4L48 70z" fill="#1f7a4a" opacity="0.9" />
        <rect x="-5" y="66" width="10" height="14" fill="#6a3a1a" /><Sparkle x={0} y={-66} s={10} c="#ffd24a" />
        <g transform="translate(60 52)"><rect x="-14" y="-14" width="28" height="22" fill="#a8483a" /><path d="M-18 -14L0 -28L18 -14z" fill="#e8e0d0" /><rect x="-4" y="-4" width="8" height="12" fill="#ffd24a" /></g>
        {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={-80 + ((i * 47) % 160)} cy={-80 + ((i * 29) % 140)} r="2.4" fill="#fff" opacity="0.85" />)}
      </g>
      <rect x="62" y="248" width="176" height="58" rx="8" fill="#7a2a2a" /><rect x="62" y="248" width="176" height="10" fill="#9a3a3a" />
      <text x="150" y="283" textAnchor="middle" fontSize="15" fontFamily="var(--font-display), Impact, sans-serif" fill="#ffd24a">UNTUK AYAH</text>
      <Title lines={["BOLA SALJU"]} y={44} c="#e8f6ff" size={30} stroke="#1a3a7a" />
    </Frame>
  );
}

export function LenteraRindu() {
  return (
    <Frame id="lentera" top="#06141a" mid="#0e3a3a" bottom="#1f6a5a">
      <Stars n={50} seed={151} maxY={200} c="#ffe8a0" />
      <g transform="translate(220 80)"><circle r="30" fill="#fff6c9" /><circle cx="10" cy="-4" r="26" fill="#0a2a2e" /></g>
      <Skyline y={270} c="#0a2a2e" win="#ffd98a" seed={47} density={0.2} />
      <g transform="translate(36 160)"><path d="M0 120v-70Q0 10 36 -10Q72 10 72 50v70z" fill="#12503a" /><rect x="30" y="-40" width="12" height="40" fill="#12503a" /><circle cx="36" cy="-48" r="8" fill="#ffd24a" /><path d="M24 80a12 12 0 0 1 24 0v40H24z" fill="#ffd98a" /></g>
      {[[130, 110, "#ffd24a"], [180, 170, "#ff8a5c"], [110, 200, "#ffb13b"], [236, 208, "#ff7aa8"]].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><Glow x={0} y={0} r={38} c={c as string} o={0.7} /><rect x="-11" y="-30" width="22" height="6" fill="#6a3a1a" /><path d="M-13 -24h26l4 36h-34z" fill={c as string} /><path d="M-9 -22h6l-2 30h-6z" fill="#fff" opacity="0.4" /><rect x="-11" y="12" width="22" height="6" fill="#6a3a1a" /><path d="M0 -30v-14" stroke="#6a3a1a" strokeWidth="2" /></g>
      ))}
      <Ground y={296} a="#0a2a2e" b="#12503a" />
      <Title lines={["LENTERA", "RINDU"]} y={52} c="#ffe08a" size={30} />
    </Frame>
  );
}

export function MerahPutih() {
  return (
    <Frame id="merah-putih" top="#e8f4ff" mid="#fff" bottom="#ffe8e8">
      <rect x="0" y="0" width={W} height="180" fill="#c8102e" opacity="0.92" /><rect x="0" y="180" width={W} height="180" fill="#fff" />
      <Cloud x={70} y={60} s={1.1} c="#ff8a98" o={0.7} /><Cloud x={230} y={96} s={1} c="#ff8a98" o={0.7} />
      <Hills y={236} a="#58a85a" b="#78c86a" />
      <rect x="148" y="70" width="6" height="226" fill="#cfd6ee" />
      <g transform="translate(154 74)"><path d="M0 0Q30 -10 60 0T120 0V50Q90 60 60 50T0 50z" fill="#c8102e" /><path d="M0 50Q30 40 60 50T120 50V60Q90 70 60 60T0 60z" fill="#fff" /></g>
      <Ground y={290} a="#c8b8a0" b="#e0d0b8" />
      {Array.from({ length: 5 }, (_, i) => <Sparkle key={i} x={30 + i * 60} y={240 + (i % 2) * 20} s={7} c="#ffd24a" />)}
      <Person x={70} y={282} shirt="#c8102e" s={1.1} /><Person x={236} y={284} shirt="#fff" hair="#1b1226" s={1.1} />
      <Title lines={["LARI", "MERAH PUTIH"]} y={60} c="#fff" size={28} stroke="#7a0a1a" />
    </Frame>
  );
}

export function TamanIbu() {
  const fl = [[60, 230, "#ff7aa8"], [112, 214, "#ffd24a"], [164, 232, "#ffffff"], [216, 216, "#c59aff"], [252, 238, "#ff9a5c"]] as const;
  return (
    <Frame id="taman-ibu" top="#bfe6ff" mid="#e6f4ff" bottom="#fff4f0">
      <Sun x={246} y={58} r={20} /><Cloud x={80} y={60} s={1.1} /><Cloud x={160} y={110} s={0.8} />
      <Hills y={210} a="#6ab86a" b="#8ad47a" />
      <rect x="0" y="262" width={W} height="98" fill="#6a4a2e" /><rect x="0" y="262" width={W} height="6" fill="#8a6a46" />
      {fl.map(([x, y, c], i) => <g key={i}><path d={`M${x} ${y + 10}V280`} stroke="#4a8a3a" strokeWidth="5" /><path d={`M${x} 262q-20 -4 -26 -18q16 2 26 18z`} fill="#5aa84a" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={Number(y) - 12} rx="9" ry="14" fill={c} transform={`rotate(${a} ${x} ${y})`} />)}<circle cx={x} cy={y} r="8" fill="#ffb13b" /></g>)}
      <g transform="translate(150 300)"><path d="M-30 0h60l-8 -50h-44z" fill="#7aa8d8" /><rect x="-36" y="-56" width="72" height="8" rx="3" fill="#5a88b8" /><path d="M30 -30q24 0 28 -22" stroke="#7aa8d8" strokeWidth="6" fill="none" /><path d="M66 -56q8 8 20 4M70 -48q10 12 26 4" stroke="#a8d0f0" strokeWidth="2.5" fill="none" /></g>
      <Heart x={150} y={150} s={1.6} c="#ff7aa8" />
      <Title lines={["TAMAN", "IBU"]} y={48} c="#fff" size={32} stroke="#c2336a" />
    </Frame>
  );
}

export function PapanTulis() {
  return (
    <Frame id="papan" top="#e8d8b0" bottom="#c8a878">
      <rect x="0" y="0" width={W} height="296" fill="#d8c498" />
      <rect x="22" y="40" width="256" height="156" rx="6" fill="#8a5a3a" /><rect x="32" y="50" width="236" height="136" rx="3" fill="#1f4a3a" />
      <text x="150" y="96" textAnchor="middle" fontSize="18" fontFamily="var(--font-display), Impact, sans-serif" fill="#fff4e0" opacity="0.92">TERIMA KASIH</text>
      <path d="M60 130Q90 110 120 130T180 130T240 130" stroke="#ffd24a" strokeWidth="3" fill="none" /><Heart x={150} y={160} s={0.9} c="#ff7aa8" />
      <path d="M44 170h40M210 170h26" stroke="#fff4e0" strokeWidth="2" opacity="0.6" />
      <rect x="22" y="196" width="256" height="10" fill="#6a4228" /><rect x="40" y="196" width="26" height="6" fill="#fff" /><rect x="76" y="196" width="18" height="6" fill="#ffb3d0" />
      <Ground y={296} a="#a8783a" b="#c8984a" />
      <g transform="translate(66 218)"><rect width="76" height="76" rx="4" fill="#6a4a2e" /><rect x="6" y="6" width="64" height="64" rx="2" fill="#2a2a3a" />{[0, 1, 2].map((d) => <rect key={d} x={14 + d * 18} y="28" width="14" height="22" rx="3" fill="#ffe08a" />)}<circle cx="38" cy="16" r="6" fill="#e5487d" /></g>
      <g transform="translate(180 236)"><rect width="64" height="14" rx="2" fill="#e5487d" /><rect y="14" width="58" height="12" rx="2" fill="#5cc8ff" /><rect y="26" width="62" height="12" rx="2" fill="#ffd24a" /><path d="M10 -10l10 -22l10 22z" fill="#7cffb2" /></g>
    </Frame>
  );
}

export function KotakSuratMerahMuda() {
  return (
    <Frame id="kotak-surat" top="#ffd0e0" mid="#ffb0cc" bottom="#ff8aaf">
      {Array.from({ length: 14 }, (_, i) => <Heart key={i} x={(i * 53) % 300} y={20 + ((i * 41) % 200)} s={0.5 + (i % 3) * 0.15} c="#fff" o={0.5} r={i * 14} />)}
      <Skyline y={260} c="#c85a88" win="#fff0c0" seed={53} density={0.3} />
      <Ground y={296} a="#a0486a" b="#c86088" />
      <g transform="translate(86 120)">
        <rect x="52" y="120" width="18" height="150" fill="#8a3a58" />
        <rect x="0" y="40" width="124" height="90" rx="12" fill="#ff5c8a" /><path d="M0 62Q62 -20 124 62z" fill="#ff7aa0" /><path d="M0 62Q62 -20 124 62" stroke="#c9385a" strokeWidth="4" fill="none" />
        <rect x="22" y="74" width="80" height="10" rx="4" fill="#5a1030" />
        <path d="M100 62h18v-40h-18z" fill="#ffe08a" stroke="#c9385a" strokeWidth="2" />
        <Heart x={62} y={106} s={0.7} c="#fff" />
        <g transform="translate(44 40) rotate(-8)"><rect width="46" height="32" rx="2" fill="#fff4e0" /><path d="M0 0l23 18L46 0" stroke="#e5487d" strokeWidth="2.5" fill="none" /><Heart x={23} y={22} s={0.5} c="#ff5c8a" /></g>
      </g>
      <Title lines={["KOTAK SURAT", "MERAH MUDA"]} y={56} c="#fff" size={24} stroke="#a02a58" />
    </Frame>
  );
}

export function PestaSahabat() {
  return (
    <Frame id="pesta-sahabat" top="#7a5cff" mid="#c58aff" bottom="#ffb8e0">
      <Stars n={26} seed={161} maxY={150} c="#fff6c9" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${i * 54} 0l27 62l27 -62z`} fill={["#ff5c8a", "#ffd24a", "#5cc8ff", "#7cffb2"][i % 4]} opacity="0.85" />)}
      {[[40, 120, "#ff5c8a"], [100, 90, "#ffd24a"], [220, 112, "#5cc8ff"], [262, 150, "#7cffb2"], [160, 130, "#ffffff"]].map(([x, y, c], i) => <g key={i}><path d={`M${x} ${Number(y) + 20}q-6 40 6 80`} stroke="#fff" strokeWidth="1.2" fill="none" opacity="0.7" /><ellipse cx={x as number} cy={y as number} rx="14" ry="18" fill={c as string} /><ellipse cx={(x as number) - 4} cy={(y as number) - 6} rx="3" ry="5" fill="#fff" opacity="0.5" /></g>)}
      <Ground y={290} a="#6a3a8a" b="#8a5aaa" />
      {[[70, "#ff7aa8"], [124, "#7ab2ff"], [178, "#ffd24a"], [232, "#7cffb2"]].map(([x, c], i) => <g key={i}><Person x={x as number} y={272 + (i % 2) * 6} shirt={c as string} s={1.1} /><path d={`M${(x as number) - 10} ${250 + (i % 2) * 6}l-6 -16M${(x as number) + 10} ${250 + (i % 2) * 6}l6 -16`} stroke="#f1c9a5" strokeWidth="5" strokeLinecap="round" /></g>)}
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={(i * 41) % 300} y={150 + ((i * 53) % 110)} width="6" height="10" rx="1.5" fill={["#ff5c8a", "#ffd24a", "#5cc8ff", "#7cffb2"][i % 4]} transform={`rotate(${i * 33} ${(i * 41) % 300} 200)`} />)}
      <Title lines={["PESTA", "SAHABAT"]} y={104} c="#fff" size={30} stroke="#4a1a8a" />
    </Frame>
  );
}
