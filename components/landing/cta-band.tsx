import Link from "next/link";
import { SgIcon } from "@/components/ui/sg-icons";
import { Logo } from "@/components/Logo";

function CtaMascot() {
  return (
    <div className="relative shrink-0 p-2">
      <Logo size={150} />
      <span aria-hidden="true" className="animate-float-soft absolute -left-1 -top-1 ">
        <SgIcon name="heart-orange" className="size-9" />
      </span>
      <span aria-hidden="true" className="animate-float-soft absolute -right-1 top-8 ">
        <SgIcon name="mail" className="size-8" />
      </span>
    </div>
  );
}

export function CtaBand() {
  return (
    <section className="mx-auto w-full max-w-5xl px-4">
      <div className="flex flex-col items-center gap-6 rounded-card border-4 border-ink bg-pink bg-dots-candy p-10 text-center shadow-hard-lg sm:flex-row sm:text-left">
        <CtaMascot />
        <div>
          <h2 className="font-display text-3xl uppercase sm:text-4xl">
            Siap bikin kejutan?
          </h2>
          <p className="mt-2 font-bold">Coba dulu, bayar kalau sudah pas.</p>
          <Link
            href="/buat"
            className="nb-btn mt-5 bg-ink px-6 py-[0.85rem] text-base text-cream shadow-[6px_6px_0_0_#b6f22e]"
          >
            Bikin sekarang
          </Link>
        </div>
      </div>
    </section>
  );
}
