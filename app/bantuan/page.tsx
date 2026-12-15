import type { Metadata } from "next";
import { CsChatPanel } from "@/components/landing/cs-chat";

export const metadata: Metadata = {
  title: "Customer Service",
  description: "Tanya harga, paket, pembayaran, atau cara bikin halaman kejutan ke CS SuprizeGo.",
};

export default function BantuanPage() {
  return (
    <main className="min-h-dvh bg-cream px-3 py-4 sm:px-4 sm:py-6">
      <CsChatPanel />
    </main>
  );
}
