import type { CSSProperties } from "react";

export type MascotMood = "wait" | "success" | "fail" | "expired" | "lost";

const INK = "#111111";

/** Centang bergaya cap: lingkaran lime dengan centang yang tergambar sendiri (animasi garis). */
export function AnimatedCheck({ size = 72, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" className={`sg-st-pop ${className}`} aria-hidden="true">
      <circle cx="36" cy="38" r="30" fill={INK} />
      <circle cx="34" cy="35" r="30" fill="#B6F22E" stroke={INK} strokeWidth="4" />
      <path
        className="sg-st-draw"
        pathLength={1}
        d="M20 36.5l10.5 10.5L49 24"
        fill="none"
        stroke={INK}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Tanda silang bergaya cap untuk status gagal. */
export function AnimatedCross({ size = 72, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" className={`sg-st-pop ${className}`} aria-hidden="true">
      <circle cx="36" cy="38" r="30" fill={INK} />
      <circle cx="34" cy="35" r="30" fill="#FF6A3D" stroke={INK} strokeWidth="4" />
      <path className="sg-st-draw" pathLength={1} d="M23 24l22 22" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path className="sg-st-draw sg-st-draw-late" pathLength={1} d="M45 24L23 46" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

function Face({ mood }: { mood: MascotMood }) {
  const stroke = { fill: "none", stroke: INK, strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  if (mood === "success") {
    return (
      <g>
        <circle cx="44" cy="116" r="6" fill="#FFB3D1" />
        <circle cx="116" cy="116" r="6" fill="#FFB3D1" />
        <path d="M50 106q8-10 16 0" {...stroke} />
        <path d="M94 106q8-10 16 0" {...stroke} />
        <path d="M66 117q14 16 28 0z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M72 121q8 6 16 0" fill="#FF4D8D" stroke="none" />
      </g>
    );
  }
  if (mood === "fail") {
    return (
      <g>
        <path d="M46 98l16 8M114 98l-16 8" {...stroke} strokeWidth="3.5" />
        <circle cx="56" cy="110" r="5" fill={INK} />
        <circle cx="104" cy="110" r="5" fill={INK} />
        <path className="sg-st-tear" d="M52 118q-5 9 0 12q5-3 0-12z" fill="#4CC9F0" stroke={INK} strokeWidth="2" />
        <path className="sg-st-tear sg-st-tear-late" d="M108 118q-5 9 0 12q5-3 0-12z" fill="#4CC9F0" stroke={INK} strokeWidth="2" />
        <path d="M68 131q12-12 24 0" {...stroke} />
      </g>
    );
  }
  if (mood === "expired") {
    return (
      <g>
        <path d="M48 109h16M96 109h16" {...stroke} />
        <circle cx="80" cy="124" r="5" fill={INK} />
        <path className="sg-st-z" d="M122 84h12l-12 14h12" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }
  if (mood === "lost") {
    return (
      <g>
        <circle cx="56" cy="110" r="9" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
        <circle cx="104" cy="110" r="9" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
        <circle className="sg-st-pupil" cx="56" cy="110" r="3.6" fill={INK} />
        <circle className="sg-st-pupil" cx="104" cy="110" r="3.6" fill={INK} />
        <path d="M70 128q5-5 10 0t10 0" {...stroke} strokeWidth="3.5" />
        <path d="M44 96l16-5" {...stroke} strokeWidth="3.5" />
      </g>
    );
  }
  // wait: mata melirik, mulut kecil
  return (
    <g>
      <circle cx="44" cy="118" r="5.5" fill="#FFB3D1" />
      <circle cx="116" cy="118" r="5.5" fill="#FFB3D1" />
      <circle cx="56" cy="108" r="10" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
      <circle cx="104" cy="108" r="10" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" />
      <circle className="sg-st-pupil" cx="56" cy="108" r="4.2" fill={INK} />
      <circle className="sg-st-pupil" cx="104" cy="108" r="4.2" fill={INK} />
      <ellipse cx="80" cy="127" rx="5" ry="4" fill={INK} />
    </g>
  );
}

/**
 * Maskot Si Amplop dengan lima ekspresi: sedang menunggu, berhasil, gagal, kedaluwarsa, dan bingung.
 * Animasinya murni CSS (kelas sg-st-* di globals.css) dan berhenti bila perangkat meminta gerak dikurangi.
 */
export function StatusMascot({ mood, size = 180, className = "" }: { mood: MascotMood; size?: number; className?: string }) {
  const body = mood === "fail" ? "#FF8FB8" : mood === "expired" ? "#D8D2C4" : "#B6F22E";
  const flap = mood === "fail" ? "#FFF4E0" : mood === "expired" ? "#BDB5A4" : "#FF8FB8";
  const style = { width: size, height: (size * 160) / 170 } satisfies CSSProperties;
  return (
    <svg viewBox="0 0 170 160" style={style} className={`sg-st-mascot sg-st-${mood} ${className}`} role="img" aria-label={`Maskot ${mood}`}>
      {/* efek di sekeliling */}
      {mood === "wait" ? (
        <g className="sg-st-orbit" style={{ transformOrigin: "85px 82px" }}>
          <circle cx="85" cy="10" r="6" fill="#FFCA3A" stroke={INK} strokeWidth="2.5" />
          <circle cx="152" cy="82" r="5" fill="#FF8FB8" stroke={INK} strokeWidth="2.5" />
          <circle cx="85" cy="154" r="6" fill="#4CC9F0" stroke={INK} strokeWidth="2.5" />
          <circle cx="18" cy="82" r="5" fill="#B6F22E" stroke={INK} strokeWidth="2.5" />
        </g>
      ) : null}
      {mood === "success" ? (
        <g>
          <path className="sg-st-spark" d="M20 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFCA3A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path className="sg-st-spark sg-st-spark-b" d="M148 24l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#FF8FB8" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path className="sg-st-spark sg-st-spark-c" d="M152 100l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#4CC9F0" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <circle className="sg-st-spark sg-st-spark-b" cx="14" cy="96" r="4.5" fill="#FF4D8D" stroke={INK} strokeWidth="2" />
        </g>
      ) : null}
      {mood === "fail" ? (
        <g className="sg-st-cloud">
          <path d="M104 26a14 14 0 0 1 26-6 12 12 0 0 1 14 12 10 10 0 0 1-4 19h-38a11 11 0 0 1 2-25z" fill="#E7E0F0" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M122 30l-6 12h8l-5 12" fill="none" stroke="#FFCA3A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
      {mood === "lost" ? (
        <g className="sg-st-qmark">
          <circle cx="132" cy="38" r="20" fill="#FFCA3A" stroke={INK} strokeWidth="3.5" />
          <path d="M124 33a8 8 0 1 1 11 7c-3 1.6-3.5 3-3.5 6" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="131.5" cy="52" r="2.8" fill={INK} />
        </g>
      ) : null}

      <g className="sg-st-body">
        <ellipse cx="85" cy="152" rx="52" ry="6" fill="rgba(0,0,0,0.22)" />
        <g transform="rotate(-4 85 90)">
          <rect x="24" y="52" width="128" height="94" rx="14" fill={INK} />
          <rect x="18" y="46" width="128" height="94" rx="14" fill={body} stroke={INK} strokeWidth="4.5" />
          <Face mood={mood} />
          <path d="M20.5 48.5 82 92l61.5-43.5z" fill={flap} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <path
            transform="translate(82 66) scale(1.35)"
            d="M0 6C-8 1-7-6-3-6-1-6 0-4.8 0-4 0-4.8 1-6 3-6 7-6 8 1 0 6Z"
            fill={mood === "fail" || mood === "expired" ? "#9A8FA8" : "#FF4D8D"}
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
}
