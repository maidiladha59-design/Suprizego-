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
