export function EnvelopeArt({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 180"
      aria-hidden="true"
      className={`h-auto w-full ${className}`}
      style={{ filter: "drop-shadow(6px 6px 0 #111)" }}
    >
      <defs>
        <clipPath id="envelope-art-clip">
          <rect x="16" y="36" width="248" height="132" rx="14" />
        </clipPath>
        <linearGradient id="envelope-art-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id="envelope-art-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g clipPath="url(#envelope-art-clip)">
        <rect x="16" y="36" width="248" height="132" fill="var(--special-accent, #FF6A3D)" />
        <rect x="16" y="36" width="248" height="132" fill="url(#envelope-art-shade)" />
        <path d="M16 44 140 138 264 44Z" fill="#000" opacity="0.2" />
        <path d="M16 36H264L140 130Z" fill="var(--special-accent-soft, #B6F22E)" />
        <path d="M16 36H264L140 130Z" fill="url(#envelope-art-light)" />
      </g>
      <rect x="16" y="36" width="248" height="132" rx="14" fill="none" stroke="#111" strokeWidth="5" />
      <circle cx="140" cy="126" r="24" fill="var(--special-surface, #FFF4E0)" stroke="#111" strokeWidth="4" />
      <path d="m140 136-10-10a6 6 0 0 1 8-9l2 2 2-2a6 6 0 0 1 8 9Z" fill="var(--special-accent, #FF8FB8)" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}
