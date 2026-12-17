"use client";

import { useActivePromo } from "@/components/site/use-promo";
import { ALL_PLANS, REFERRAL_DISCOUNT, formatRupiah, type Plan, type PlanId } from "@/lib/plans";

type PlanSectionProps = {
  plan: Plan;
  onSelect: (planId: PlanId) => void;
  onCheckout: () => void;
  checkoutBusy: boolean;
  checkoutError: string | null;
  /** Ada kode ajakan teman yang terpasang di browser ini. */
  hasRef?: boolean;
};

export function PlanSection({
  plan,
  onSelect,
  onCheckout,
  checkoutBusy,
  checkoutError,
  hasRef = false,
}: PlanSectionProps) {
  const promo = useActivePromo();
  const free = Boolean(plan.free);
  const discount = !free && hasRef ? REFERRAL_DISCOUNT : 0;
  return (
    <section className="rounded-card border-4 border-ink bg-white p-6 shadow-hard-lg sm:p-7">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-lime font-display text-lg">
          8
        </span>
        <h2 className="font-display text-2xl uppercase leading-8">Pilih paket</h2>
      </div>
      <p className="mt-1 text-sm font-bold leading-5 text-ink">
        Paket menentukan batas isi dan fitur yang tampil di pratinjau.
      </p>

      {promo || hasRef ? (
        <div className="mt-4 grid gap-2">
          {promo ? (
            <p data-promo={promo.id} className="rounded-xl border-[3px] border-ink bg-sun px-3 py-2 text-xs font-bold leading-4">
              {promo.name}: {promo.note}.
            </p>
          ) : null}
          {hasRef ? (
            <p data-ref-active className="rounded-xl border-[3px] border-ink bg-lime px-3 py-2 text-xs font-bold leading-4">
              Kode teman terpasang: potongan {formatRupiah(REFERRAL_DISCOUNT)} untuk paket berbayar, atau 1 amplop gratis tambahan bila jatah gratismu sudah terpakai. Berlaku sekali per email.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {ALL_PLANS.map((option) => {
          const selected = option.id === plan.id;
          const features = option.features.filter((item) => item.availability === "ready");
          return (
            <button
              key={option.id}
              type="button"
              data-plan-option={option.id}
              aria-pressed={selected}
              onClick={() => onSelect(option.id)}
              className={`relative flex min-w-0 flex-col rounded-2xl border-4 border-ink p-6 text-left transition focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink ${
                selected
                  ? "-translate-y-1 bg-lime shadow-[6px_6px_0_0_#111]"
                  : "bg-paper shadow-[4px_4px_0_0_#111] hover:-translate-y-0.5"
              }`}
            >
              {option.badge && option.badge !== option.tagline ? (
                <span className="sticker absolute -top-4 right-4 z-10 rotate-[-4deg] bg-candy px-3 py-1.5 text-xs text-ink">
                  {option.badge}
                </span>
              ) : null}
              <span className="flex items-start justify-between gap-2">
                <span className="font-display text-3xl uppercase leading-9">{option.name}</span>
                {selected ? (
                  <span className="rounded-full border-2 border-ink bg-white px-2.5 py-1 text-[10px] font-bold uppercase leading-3">
                    Dipilih
                  </span>
                ) : null}
              </span>
              <span className="mt-0.5 block text-sm font-bold leading-5">{option.tagline}</span>
              <span className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 font-display text-4xl leading-10">
                {option.priceBefore ? (
                  <s className="text-lg text-ink-soft">{formatRupiah(option.priceBefore)}</s>
                ) : null}
                {option.price === 0 ? "Gratis" : formatRupiah(option.price)}
                {option.discount ? (
                  <span className="sticker rotate-2 bg-tangerine px-2.5 py-1 text-[10px] normal-case leading-4 text-white">
                    {option.discount}
                  </span>
                ) : null}
              </span>
              <span className="mt-1 block text-base font-bold normal-case leading-6">
                {option.activeLabel}
              </span>
              <span className="mt-5 grid gap-2.5 text-[14px] font-bold leading-5">
                {features.map((feature) => (
                  <span key={feature.label} className="flex items-start gap-2.5">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0">
                      <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6Z" fill="currentColor" />
                    </svg>
                    <span className="min-w-0">{feature.label}</span>
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 rounded-xl border-[3px] border-ink bg-paper p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase leading-4 tracking-[0.04em]">Total bayar</p>
            <p className="mt-1 font-display text-2xl leading-7">
              {free ? "Gratis" : formatRupiah(plan.price - discount)}
              {discount > 0 ? <s className="ml-2 text-base text-ink-soft">{formatRupiah(plan.price)}</s> : null}
            </p>
            {discount > 0 ? (
              <p className="text-[11px] font-bold leading-4">Termasuk potongan kode teman {formatRupiah(discount)} (diperiksa saat pembayaran, isi emailmu).</p>
            ) : null}
          </div>
          <span className="rounded-full border-2 border-ink bg-white px-3 py-1 text-[11px] font-bold leading-4">
            {plan.activeLabel}
          </span>
        </div>
        {free ? (
          <>
            <p className="mt-3 text-[11px] font-bold leading-4">
              Amplop gratis: 1 per email dan perangkat. Isi emailmu di bagian atas, tautannya juga dikirim ke sana. Halaman aktif {plan.activeLabel.replace("aktif ", "")} (promo bisa lebih lama), lalu tidak bisa dibuka lagi.
            </p>
            <p className="mt-2 text-[10px] font-bold leading-4">
              Halaman penerima diberi tanda &quot;Dibuat dengan SuprizeGo&quot;. Mau lebih lama, tanpa tanda, plus voice note dan lagu pilihan? Pilih paket Plus.
            </p>
          </>
        ) : (
          <>
            <p className="mt-3 text-[11px] font-bold leading-4">
              Pembayaran aman dan dikonfirmasi otomatis. Halamanmu langsung aktif begitu pembayaran berhasil.
            </p>
            <p className="mt-2 text-[10px] font-bold leading-4">
              Bayar lewat QRIS, GoPay, ShopeePay, DANA, atau transfer bank (virtual account). Pilihan yang tersedia tampil di layar pembayaran.
            </p>
          </>
        )}
        <button
          type="button"
          onClick={onCheckout}
          disabled={checkoutBusy}
          aria-busy={checkoutBusy}
          className="mt-4 flex h-14 w-full items-center justify-center rounded-xl border-4 border-ink bg-lime px-4 font-display text-base uppercase tracking-[0.01em] text-ink shadow-[5px_5px_0_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink active:translate-x-1 active:translate-y-1 active:shadow-none disabled:cursor-wait disabled:opacity-60 disabled:shadow-none"
        >
          {checkoutBusy ? (free ? "Membuat halaman..." : "Menyiapkan pembayaran...") : free ? "Kirim gratis" : "Bayar & kirim"}
        </button>
        {checkoutError ? (
          <p role="alert" className="mt-3 rounded-lg border-2 border-ink bg-tangerine px-3 py-2 text-xs font-bold leading-4 text-ink">
            {checkoutError}
          </p>
        ) : null}
      </div>
    </section>
  );
}
