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
