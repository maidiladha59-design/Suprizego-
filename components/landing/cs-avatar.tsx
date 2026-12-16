import { useId } from "react";

/** Maskot CS "Si Amplop": amplop ramah dengan headset, warna senada palet SuprizeGo. */
export function CsAvatar({
  className = "",
  online = true,
  animated = false,
}: {
  className?: string;
  online?: boolean;
  /** Mata berkedip, hati berdenyut, titik online berdenyut. */
  animated?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={`${className} ${animated ? "sg-cs-anim" : ""}`}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FF8FB8" />
          <stop offset="0.55" stopColor="#FF6A3D" />
          <stop offset="1" stopColor="#FFCA3A" />
        </linearGradient>
        <linearGradient id={`${id}-flap`} x1="14" y1="24" x2="50" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFE6A3" />
          <stop offset="1" stopColor="#B6F22E" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#${id}-bg)`} />
      <circle cx="52" cy="10" r="14" fill="#fff" opacity="0.18" />
      <circle cx="9" cy="56" r="11" fill="#111" opacity="0.08" />
      {/* headset */}
      <path d="M13 34a19 19 0 0 1 38 0" fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round" />
      <rect x="8" y="32" width="8" height="13" rx="4" fill="#B6F22E" stroke="#111" strokeWidth="3" />
      <rect x="48" y="32" width="8" height="13" rx="4" fill="#B6F22E" stroke="#111" strokeWidth="3" />
      {/* amplop */}
      <rect x="15" y="24" width="34" height="27" rx="5" fill="#FFF4E0" stroke="#111" strokeWidth="3" />
      <path d="M16.5 26.5 32 39l15.5-12.5" fill={`url(#${id}-flap)`} stroke="#111" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {/* wajah */}
      <circle className="sg-cs-eye" cx="26" cy="43" r="1.9" fill="#111" />
      <circle className="sg-cs-eye" cx="38" cy="43" r="1.9" fill="#111" />
      <path d="M28.5 46.5a4.5 4.5 0 0 0 7 0" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round" />
      <circle cx="22.5" cy="46" r="2.2" fill="#FF8FB8" />
      <circle cx="41.5" cy="46" r="2.2" fill="#FF8FB8" />
      {/* mikrofon */}
      <path d="M52 41c0 6-6 9-12 9" fill="none" stroke="#111" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="39" cy="50" r="2.2" fill="#111" />
      {/* hati */}
      <path className="sg-cs-heart" d="m32 17-5-5a3.6 3.6 0 0 1 5-5.2 3.6 3.6 0 0 1 5 5.2Z" fill="#fff" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
      {online ? (
        <>
          <circle className="sg-cs-ping" cx="55" cy="55" r="5" fill="#2BD96B" />
          <circle cx="55" cy="55" r="5" fill="#2BD96B" stroke="#111" strokeWidth="2.5" />
        </>
      ) : null}
    </svg>
  );
}
