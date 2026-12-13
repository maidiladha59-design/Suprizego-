import { OpeningEnvelope } from "@/components/ui/opening-envelope";

export function DemoCoverScreen({
  onTap,
  onOpened,
}: {
  onTap: () => void;
  onOpened: () => void;
}) {
  return (
    <div data-demo-screen="envelope" className="demo-rise flex min-h-0 flex-1 flex-col items-center justify-center px-4 text-center">
      <span className="sticker -rotate-3 bg-tangerine px-3 py-[9px] text-xs text-ink">
        Ada titipan buat…
      </span>
      <p className="mt-4 break-words font-display text-5xl uppercase leading-none tracking-[-0.03em]">
        Sekar
      </p>
      <OpeningEnvelope
        className="mt-10"
        floatClassName="demo-float"
        onTap={onTap}
        onOpened={onOpened}
      />
    </div>
  );
}