import Link from "next/link";
import { PromoNote } from "@/components/landing/promo-note";
import { ALL_PLANS, formatRupiah } from "@/lib/plans";

const CARD_BASE =
  "relative flex flex-col rounded-card border-4 border-ink p-7 text-ink lg:p-6 shadow-hard-lg transition-[transform,box-shadow] duration-150 hover:-translate-y-1 hover:shadow-[10px_10px_0_0_#111] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-hard-lg";

export function PricingSection() {
  return (
    <section
      id="harga"
      className="scroll-mt-24 border-y-4 border-ink bg-lime bg-[repeating-linear-gradient(45deg,rgba(17,17,17,0.07)_0px,rgba(17,17,17,0.07)_14px,transparent_14px,transparent_28px)]"
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-20">
        <h2 className="font-display text-4xl uppercase leading-10 sm:text-5xl sm:leading-none">
          Harganya ringan.
        </h2>
        <p className="mt-3 text-base font-bold leading-6">
          Sekali bayar. Beda paket, beda lama aktif. Amplop pertama gratis.
        </p>
        <PromoNote />

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {ALL_PLANS.map((plan) => (
            <article
              key={plan.id}
              className={`${CARD_BASE} ${
                plan.highlight
                  ? "bg-white lg:-translate-y-4 lg:hover:-translate-y-5 lg:motion-reduce:hover:-translate-y-4"
                  : "bg-cream"
              }`}
            >
              {plan.badge && plan.badge !== plan.tagline ? (
                <span className="sticker absolute -top-4 right-4 z-10 rotate-[-4deg] bg-candy px-3.5 py-2 text-sm text-ink">
                  {plan.badge}
                </span>
              ) : null}

              <h3 className="mt-1 font-display text-4xl uppercase leading-10">{plan.name}</h3>
              <p className="text-base font-bold leading-6">{plan.tagline}</p>

              <p className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-2 font-display text-5xl leading-[3rem] lg:text-4xl lg:leading-10">
                {plan.priceBefore ? (
                  <s className="text-xl text-ink-soft">{formatRupiah(plan.priceBefore)}</s>
                ) : null}
                <span>{plan.price === 0 ? "Gratis" : formatRupiah(plan.price)}</span>
                {plan.discount ? (
                  <span
                    className="sticker rotate-2 bg-tangerine px-[11.2px] py-[4.7px] text-center text-[10px] leading-[15px] normal-case text-white"
                    style={{ display: "block" }}
                  >
                    {plan.discount}
                  </span>
                ) : null}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="mt-1 text-base font-bold normal-case leading-6">
                  {plan.activeLabel.toLowerCase()}
                </span>
              </div>

              <ul className="mt-6 flex-1 space-y-3 text-[15px] font-bold leading-6">
                {plan.features.filter((item) => item.availability === "ready").map((feature) => (
                  <li key={feature.label} className="flex items-start gap-3">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-1 size-4 shrink-0">
                      <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6Z" fill="currentColor" />
                    </svg>
                    <span className="min-w-0">
                      {feature.label}
                      {feature.availability === "soon" ? (
                        <span className="ml-2 inline-block rounded-full border border-ink bg-white px-2 py-0.5 align-middle text-[9px] font-extrabold uppercase leading-3 tracking-[0.02em] text-ink">
                          Segera hadir
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <Link
                  href={`/buat?paket=${plan.id}`}
                  className={`nb-btn w-full px-6 py-4 text-lg text-ink shadow-[6px_6px_0_0_#111] ${
                    plan.highlight ? "bg-lime" : "bg-cream"
                  }`}
                >
                  {plan.free ? "Coba gratis" : `Pilih ${plan.name}`}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
