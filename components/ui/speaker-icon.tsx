/** Ikon speaker piksel buatan sendiri (menggantikan emoji). */
export function SpeakerIcon({ muted = false, className = "size-5" }: { muted?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 12 10" shapeRendering="crispEdges" aria-hidden="true" className={className} fill="currentColor">
      <rect x="0" y="3" width="2" height="4" />
      <rect x="2" y="2" width="2" height="6" />
      <rect x="4" y="1" width="2" height="8" />
      {muted ? (
        <>
          <rect x="7" y="3" width="1" height="1" /><rect x="8" y="4" width="1" height="1" /><rect x="9" y="5" width="1" height="1" />
          <rect x="10" y="6" width="1" height="1" /><rect x="10" y="3" width="1" height="1" /><rect x="7" y="6" width="1" height="1" />
        </>
      ) : (
        <>
          <rect x="7" y="3" width="1" height="4" />
          <rect x="9" y="2" width="1" height="6" />
          <rect x="11" y="1" width="1" height="8" />
        </>
      )}
    </svg>
  );
}
