"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { Brand } from "@/components/brand";
import { QrShareCard } from "@/components/editor/qr-share-card";
import { ArrowRightIcon, CheckIcon, LockIcon } from "@/components/ui/icons";
import { AnimatedCheck, AnimatedCross, StatusMascot, type MascotMood } from "@/components/ui/status-mascot";
import { formatRupiah } from "@/lib/pricing";
import type { PaymentResult } from "@/lib/payment-result";

const actionClass =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl border-[3px] border-ink px-4 font-display text-sm uppercase tracking-[0.01em] text-ink shadow-[4px_4px_0_0_#111] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink active:translate-x-1 active:translate-y-1 active:shadow-none";

function formatDate(value: string | null) {
  if (!value) return "Selamanya";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(date);
}


const CONFETTI = [
  { dx: "-120px", dy: "-70px", rot: "200deg", c: "#FFCA3A" },
  { dx: "-70px", dy: "-120px", rot: "-160deg", c: "#FF4D8D" },
  { dx: "0px", dy: "-140px", rot: "120deg", c: "#4CC9F0" },
  { dx: "80px", dy: "-115px", rot: "-220deg", c: "#FF6A3D" },
  { dx: "125px", dy: "-60px", rot: "180deg", c: "#111111" },
  { dx: "-140px", dy: "-10px", rot: "-90deg", c: "#FF8FB8" },
  { dx: "140px", dy: "0px", rot: "90deg", c: "#FFCA3A" },
] as const;

function ConfettiBurst() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 size-0">
      {CONFETTI.map((piece, index) => (
        <span
          key={index}
          className="sg-st-confetti absolute block h-3 w-2 rounded-[2px] border-2 border-ink opacity-0"
          style={{ backgroundColor: piece.c, "--dx": piece.dx, "--dy": piece.dy, "--rot": piece.rot } as CSSProperties}
        />
      ))}
    </div>
  );
}

const STATUS_STEPS = ["Pembayaran dikirim", "Menunggu konfirmasi", "Halaman disiapkan"] as const;

function StatusTone({ tone, label }: { tone: "wait" | "ok" | "bad" | "idle"; label: string }) {
  const color = tone === "ok" ? "bg-lime" : tone === "bad" ? "bg-orange" : tone === "wait" ? "bg-sun" : "bg-sand";
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border-[3px] border-ink px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink ${color}`}>
      <span className={`size-2.5 rounded-full border-2 border-ink bg-ink ${tone === "wait" ? "sg-st-step-on" : ""}`} />
      {label}
    </span>
  );
}

function TrustPanel({ host }: { host: string }) {
  const points = [
    `Alamat resmi SuprizeGo (${host}), memakai https terenkripsi`,
    "Penerima tidak diminta password, data bank, atau pembayaran",
    "Tautan ini bukan phishing dan aman dibagikan",
  ];
  return (
    <div className="mt-5 rounded-xl border-[3px] border-ink bg-lime/60 p-4" data-trust-panel>
      <p className="flex items-center gap-2 font-display text-sm uppercase leading-5">
        <span className="grid size-7 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-white">
          <CheckIcon className="size-4" />
        </span>
        Tautan resmi dan aman
      </p>
      <ul className="mt-3 grid gap-2 text-xs font-bold leading-5">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-2">
            <CheckIcon className="mt-0.5 size-4 shrink-0" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] font-bold leading-4 text-ink-soft">
        <LockIcon className="size-3.5" /> Tunjukkan ini ke penerima bila ia ragu membuka tautannya.
      </p>
    </div>
  );
}

export function PaymentResultView({
  result,
  qrDataUrl,
}: {
  result: PaymentResult;
  qrDataUrl: string | null;
}) {
  const router = useRouter();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [editCopied, setEditCopied] = useState(false);

  const [waited, setWaited] = useState(0);

  useEffect(() => {
    if (result.status !== "pending") return;
    const timer = window.setInterval(() => router.refresh(), 4000);
    const clock = window.setInterval(() => setWaited((value) => value + 1), 1000);
    return () => {
      window.clearInterval(timer);
      window.clearInterval(clock);
    };
  }, [result.status, router]);

  async function copyLink() {
    if (result.status !== "active") return;
    try {
      await navigator.clipboard.writeText(result.pageUrl);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  }

  async function copyEditLink() {
    if (result.status !== "active" || !result.editUrl) return;
    try {
      await navigator.clipboard.writeText(result.editUrl);
      setEditCopied(true);
    } catch {
      setEditCopied(false);
    }
  }

  if (result.status === "active") {
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
      `🎁 Ada kejutan buat kamu! Buka ya: ${result.pageUrl}\n\n✅ Tautan resmi SuprizeGo, aman dibuka (bukan phishing). Tidak ada yang diminta dari kamu, cukup buka dan nikmati.\n\nMau bikin juga buat orang tersayang? Coba SuprizeGo: ${new URL(result.pageUrl).origin}`,
    )}`;
    return (
      <main className="min-h-svh bg-paper bg-dots-soft px-4 py-8 sm:py-12">
        <div className="mx-auto w-full max-w-2xl">
          <Brand size="lg" />
          <section className="mt-8 rounded-card border-4 border-ink bg-white p-6 shadow-hard-lg sm:p-8">
            <div className="relative flex flex-col items-center rounded-2xl border-[3px] border-ink bg-sun/70 px-4 pb-4 pt-5 text-center">
              <ConfettiBurst />
              <StatusMascot mood="success" size={150} />
              <div className="-mt-3 flex items-center gap-3">
                <AnimatedCheck size={44} />
                <StatusTone tone="ok" label="Berhasil" />
              </div>
              <p className="mt-2 text-xs font-bold leading-5">Yay! Amplopmu sudah aktif dan siap dikirim.</p>
            </div>
            <p className="mt-6 text-[11px] font-bold uppercase leading-4 tracking-[0.12em]" role="status">
              {result.free ? "Amplop gratis siap" : "Pembayaran terverifikasi"}
            </p>
            <h1 className="mt-2 font-display text-4xl uppercase leading-10 sm:text-5xl sm:leading-12">
              Kejutanmu siap.
            </h1>
            <p className="mt-3 text-sm font-bold leading-6">
              Kirim tautan ini ke orang yang kamu buatkan kejutan.
            </p>

            <label htmlFor="tautan-kejutan" className="mt-6 block text-xs font-bold uppercase leading-4 tracking-[0.04em]">
              Tautan kejutan
            </label>
            <input
              id="tautan-kejutan"
              readOnly
              value={result.pageUrl}
              onFocus={(event) => event.currentTarget.select()}
              className="mt-2 h-12 w-full rounded-xl border-[3px] border-ink bg-paper px-3 text-xs font-bold leading-4 text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => void copyLink()} className={`${actionClass} bg-lime`}>
                {copyState === "copied" ? "Tautan disalin" : "Salin tautan"}
              </button>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`${actionClass} bg-paper`}>
                Bagikan WhatsApp <ArrowRightIcon className="size-4" />
              </a>
            </div>
            <p role="status" aria-live="polite" className="mt-3 min-h-4 text-xs font-bold leading-4">
              {copyState === "copied"
                ? "Tautan sudah ada di clipboard."
                : copyState === "error"
                  ? "Clipboard tidak tersedia. Salin tautan dari kolom di atas."
                  : ""}
            </p>

            <TrustPanel host={new URL(result.pageUrl).host} />

            {qrDataUrl ? <QrShareCard qrDataUrl={qrDataUrl} pageUrl={result.pageUrl} /> : null}

            {result.editUrl ? (
              <div className="mt-7 rounded-xl border-[3px] border-ink bg-sun p-4">
                <h2 className="font-display text-lg uppercase leading-6">Tautan edit (rahasia)</h2>
                <p className="mt-2 text-xs font-bold leading-5">
                  Salah ketik atau mau ganti isi? Edit lewat tautan ini selama penerima belum membuka halaman. Setelah penerima membuka
                  halaman, edit terkunci. Simpan tautan ini dan jangan kirim ke penerima.
                </p>
                <input
                  readOnly
                  aria-label="Tautan edit"
                  value={result.editUrl}
                  onFocus={(event) => event.currentTarget.select()}
                  className="mt-3 h-12 w-full rounded-xl border-[3px] border-ink bg-white px-3 text-xs font-bold leading-4 text-ink"
                />
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <button type="button" onClick={() => void copyEditLink()} className={`${actionClass} bg-white`}>
                    {editCopied ? "Tautan edit disalin" : "Salin tautan edit"}
                  </button>
                  <a href={result.editUrl} className={`${actionClass} bg-lime`}>
                    Edit sekarang <ArrowRightIcon className="size-4" />
                  </a>
                </div>
              </div>
            ) : null}

            <dl className="mt-7 grid gap-3 rounded-xl border-[3px] border-ink bg-paper p-4 text-xs font-bold leading-5 sm:grid-cols-3">
              <div>
                <dt className="text-ink-soft">Paket</dt>
                <dd className="mt-1">{result.planName}</dd>
              </div>
              <div>
                <dt className="text-ink-soft">Total bayar</dt>
                <dd className="mt-1">{result.grossAmount === 0 ? "Gratis" : formatRupiah(result.grossAmount)}</dd>
              </div>
              <div>
                <dt className="text-ink-soft">Aktif sampai</dt>
                <dd className="mt-1">{formatDate(result.activeUntil)}</dd>
              </div>
            </dl>
            {result.free ? (
              <div data-free-upgrade className="mt-5 rounded-xl border-[3px] border-ink bg-sun p-4">
                <h2 className="font-display text-lg uppercase leading-6">Kirim sekarang, ya</h2>
                <p className="mt-2 text-xs font-bold leading-5">
                  Amplop gratis aktif sampai {formatDate(result.activeUntil)}. Setelah itu halamannya tidak bisa dibuka lagi dan fotonya dihapus otomatis. Halaman penerima ada tanda &quot;Dibuat dengan SuprizeGo&quot;.
                </p>
                <p className="mt-2 text-xs font-bold leading-5">
                  Mau aktif lebih lama dan tanpa tanda? Upgrade ke Plus: aktif 14 hari, voice note, lagu pilihan, dan bisa diedit.
                </p>
                <Link href={`/buat/${result.moment}?paket=plus`} className={`${actionClass} mt-3 w-full bg-lime`}>
                  Buat versi Plus <ArrowRightIcon className="size-4" />
                </Link>
              </div>
            ) : null}
            <p className="mt-3 break-all text-[10px] font-bold leading-4 text-ink-soft">
              Order {result.orderId}
            </p>
            <p className="mt-4 break-all text-sm font-bold">
              Ajak teman ikut menulis ucapan: {result.pageUrl}/tulis
            </p>
            <Link href={`${result.pageUrl}?lihat=1`} className={`${actionClass} mt-6 w-full bg-ink text-paper`}>
              Buka halaman kejutan <ArrowRightIcon className="size-4" />
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const pending = result.status === "pending";
  const mood: MascotMood = pending ? "wait" : result.status === "expired" ? "expired" : result.status === "not-found" ? "lost" : "fail";
  const title = pending
    ? "Pembayaran sedang diproses."
    : result.status === "expired"
      ? "Masa aktif halaman habis."
      : result.status === "not-found"
        ? "Status pembayaran tidak ditemukan."
        : "Pembayaran gagal.";
  const description = pending
    ? "Jangan tutup halaman ini. Status akan diperbarui otomatis setelah pembayaranmu terkonfirmasi."
    : result.status === "expired"
      ? "Pembayaran sudah diterima, tetapi masa aktif halaman ini sudah lewat."
      : result.status === "not-found"
        ? "Periksa kembali tautan dari pembayaranmu atau hubungi pengelola SuprizeGo."
        : "Pembayaranmu belum berhasil, jadi halaman belum diaktifkan. Bisa karena dibatalkan, kedaluwarsa, atau ditolak. Kamu bisa kembali ke editor dan mencoba lagi.";
  const tone = pending ? "wait" : result.status === "failed" ? "bad" : "idle";
  const toneLabel = pending ? "Sedang diproses" : result.status === "failed" ? "Gagal" : result.status === "expired" ? "Kedaluwarsa" : "Tidak ditemukan";
  const activeStep = waited < 8 ? 1 : 2;

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-plum-deep px-6 py-16 text-center text-cream">
      <div aria-hidden="true" className="bg-dots-dark pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative w-full max-w-md">
        <Brand tone="cream" size="lg" className="justify-center" />
        <div className="relative mx-auto mt-8 grid w-fit place-items-center">
          <div aria-hidden="true" className="absolute inset-x-2 top-4 bottom-2 rounded-full bg-white/10" />
          <div className="relative">
            <StatusMascot mood={mood} size={190} />
            {result.status === "failed" ? (
              <span className="absolute -right-2 bottom-2"><AnimatedCross size={52} /></span>
            ) : null}
          </div>
        </div>
        <div className="mt-5 flex justify-center">
          <StatusTone tone={tone} label={toneLabel} />
        </div>
        <p className="mt-5 text-[11px] uppercase tracking-[0.24em] text-cream" role="status" aria-live="polite">
          {pending ? "Menunggu konfirmasi pembayaran" : "Status kejutan"}
        </p>
        <h1 className="mt-3 font-display text-4xl uppercase leading-10 sm:text-5xl sm:leading-12">{title}</h1>
        <p className="mt-4 text-sm font-bold leading-6 text-cream">{description}</p>

        {pending ? (
          <ol className="mx-auto mt-6 grid max-w-xs gap-2 text-left text-xs font-bold" aria-label="Tahap pembayaran">
            {STATUS_STEPS.map((label, index) => {
              const done = index < activeStep;
              const current = index === activeStep;
              return (
                <li key={label} className="flex items-center gap-3">
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-full border-2 border-cream text-[10px] ${
                      done ? "bg-lime text-ink" : current ? "sg-st-step-on bg-sun text-ink" : "bg-transparent text-cream/60"
                    }`}
                  >
                    {done ? <CheckIcon className="size-3.5" /> : index + 1}
                  </span>
                  <span className={done || current ? "text-cream" : "text-cream/60"}>{label}</span>
                </li>
              );
            })}
          </ol>
        ) : null}
        {pending && waited >= 45 ? (
          <p className="mt-4 text-xs font-bold leading-5 text-cream/80">
            Masih menunggu? Konfirmasi dari bank kadang butuh beberapa menit. Halaman ini tetap memeriksa otomatis.
          </p>
        ) : null}

        <p className="mt-5 break-all text-[10px] font-bold leading-4 text-cream">Order {result.orderId}</p>
        <div className="mt-8 flex flex-col items-center gap-3">
          {pending ? (
            <button
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex rounded-full border-2 border-cream px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-cream"
            >
              Cek status sekarang
            </button>
          ) : null}
          {result.status === "failed" && result.moment ? (
            <Link href={`/buat/${result.moment}`} className="inline-flex rounded-full bg-cream px-6 py-3.5 text-sm font-semibold text-plum-deep transition-colors hover:bg-white">
              Coba bayar lagi
            </Link>
          ) : null}
          {result.status === "failed" || result.status === "not-found" ? (
            <Link href="/bantuan" className="text-sm font-semibold text-cream underline underline-offset-4">
              Butuh bantuan? Hubungi CS
            </Link>
          ) : null}
          <Link href="/" className="inline-flex rounded-full bg-cream px-6 py-3.5 text-sm font-semibold text-plum-deep transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-cream">
            Kembali ke SuprizeGo
          </Link>
        </div>
      </div>
    </main>
  );
}
