/**
 * Lambang SuprizeGo untuk gambar yang dirender Satori (app/icon.tsx, app/opengraph-image.tsx).
 * Satori hanya menerima elemen SVG bawaan di dalam <svg>, tanpa komponen React,
 * jadi lambang digambar di sini sebagai fungsi biasa, bukan <Logo />.
 */
export function ogMark(size: number) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#FFF4E0" stroke="#111111" strokeWidth="3" />
      <path d="M6 26h9M4 33h12M7 40h8" fill="none" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
      <g transform="rotate(-8 36 34)">
        <rect x="17" y="21" width="36" height="26" rx="5" fill="#B6F22E" stroke="#111111" strokeWidth="3" />
        <path d="M18.5 22.5 35 35 51.5 22.5Z" fill="#FF8FB8" stroke="#111111" strokeWidth="3" strokeLinejoin="round" />
        <path
          d="M35 41.5c-5-3.4-6.6-5.5-6.6-7.4 0-1.9 1.4-3 3-3 1.4 0 2.9.9 3.6 2.2.7-1.3 2.2-2.2 3.6-2.2 1.6 0 3 1.1 3 3 0 1.9-1.6 4-6.6 7.4Z"
          fill="#FF8FB8"
          stroke="#111111"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
      <path d="M50 8l1.8 4.2L56 14l-4.2 1.8L50 20l-1.8-4.2L44 14l4.2-1.8Z" fill="#FFCA3A" stroke="#111111" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Ikon tab browser / layar utama HP. Lebih berani dari ogMark: latar lime penuh, amplop pink besar
 * dengan tutup krem, segel kuning, garis tebal supaya tetap jelas di ukuran 16 sampai 48 piksel.
 */
export function ogFavicon(size: number, rounded = true) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="64" height="64" rx={rounded ? 15 : 0} fill="#B6F22E" />
      {rounded ? (
        <rect x="1.5" y="1.5" width="61" height="61" rx="14" fill="none" stroke="#111111" strokeWidth="3" />
      ) : null}
      <g transform="rotate(-8 32 36)">
        <rect x="12" y="25" width="46" height="32" rx="6" fill="#111111" />
        <rect x="8" y="21" width="46" height="32" rx="6" fill="#FF4D8D" stroke="#111111" strokeWidth="3.5" />
        <path d="M9.8 22.8 31 39 52.2 22.8Z" fill="#FFF4E0" stroke="#111111" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="31" cy="39" r="7" fill="#FFCA3A" stroke="#111111" strokeWidth="3" />
        <path
          d="M31 43.4c-3.6-2.5-4.7-4-4.7-5.4 0-1.4 1-2.2 2.2-2.2 1 0 2.1.6 2.5 1.6.4-1 1.5-1.6 2.5-1.6 1.2 0 2.2.8 2.2 2.2 0 1.4-1.1 2.9-4.7 5.4Z"
          fill="#FF4D8D"
          stroke="#111111"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>
      <path d="M51 5l2.4 5.6L59 13l-5.6 2.4L51 21l-2.4-5.6L43 13l5.6-2.4Z" fill="#FFCA3A" stroke="#111111" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Maskot Si Amplop untuk gambar share: amplop lime berwajah (satu mata mengedip), tutup pink berhati, garis kecepatan. */
export function ogMascot(size: number) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg">
      <path d="M1 22h10M-1 30h13M2 38h9" fill="none" stroke="#111111" strokeWidth="2.8" strokeLinecap="round" />
      <g transform="translate(6 -1) rotate(-9 32 32)">
        <rect x="8" y="16" width="54" height="38" rx="6" fill="#111111" />
        <rect x="5" y="13" width="54" height="38" rx="6" fill="#B6F22E" stroke="#111111" strokeWidth="3" />
        <circle cx="17" cy="43" r="3.4" fill="#FFB3D1" />
        <circle cx="47" cy="43" r="3.4" fill="#FFB3D1" />
        <circle cx="22" cy="39" r="2.8" fill="#111111" />
        <path d="M37 39q3.2-3.6 6.4 0" fill="none" stroke="#111111" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M26.5 44.5q5.5 5.5 11 0" fill="none" stroke="#111111" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M5.8 14.6 32 30 58.2 14.6Z" fill="#FF8FB8" stroke="#111111" strokeWidth="3" strokeLinejoin="round" />
        <path
          transform="translate(32 21.6) scale(1.2)"
          d="M0 3.4C-4.4 .7-3.9-3.3-1.7-3.3-.6-3.3 0-2.6 0-2.2 0-2.6.6-3.3 1.7-3.3 3.9-3.3 4.4 .7 0 3.4Z"
          fill="#FF4D8D"
          stroke="#111111"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </g>
      <path transform="translate(63 8)" d="M0-5 1.5-1.5 5 0 1.5 1.5 0 5-1.5 1.5-5 0-1.5-1.5Z" fill="#FFCA3A" stroke="#111111" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

const SPARKLE_D = "M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z";
const HEART_OG_D = "M12 21C3 14 3 7.5 7.5 6 10 5.2 12 7 12 8.5 12 7 14 5.2 16.5 6 21 7.5 21 14 12 21Z";

/** Bintang kecil berwarna untuk confetti. */
export function ogSparkle(size: number, fill: string) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d={SPARKLE_D} fill={fill} stroke="#111111" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** Hati kecil berwarna untuk confetti. */
export function ogHeart(size: number, fill: string) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d={HEART_OG_D} fill={fill} stroke="#111111" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
