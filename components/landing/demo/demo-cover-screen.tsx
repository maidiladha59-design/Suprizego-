import { EnvelopePage } from "@/components/ui/envelope-page";

export function DemoCoverScreen({
  onTap,
  onOpened,
}: {
  onTap: () => void;
  onOpened: () => void;
}) {
  return (
    <div data-demo-screen="envelope" className="demo-rise flex min-h-0 flex-1 flex-col px-4">
      <EnvelopePage
        kicker="Ada titipan buat…"
        recipient="Sekar"
        idleCaption="(ketuk amplopnya)"
        floatClassName="demo-float"
        onTap={onTap}
        onOpened={onOpened}
      />
    </div>
  );
}
