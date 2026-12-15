import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/site/legal-page";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi SuprizeGo: data apa yang kami simpan, untuk apa, dan bagaimana kamu bisa menghubungi kami.",
};

const sections: LegalSection[] = [
  {
    heading: "Data yang kami simpan",
    paragraphs: ["Saat kamu membuat halaman kejutan, kami menyimpan:"],
    items: [
      "isi halaman: nama penerima dan pengirim, cerita, surat, tanda tangan gambar tanganmu (jika diisi), alamat email pembuat (jika diisi, hanya untuk mengirim tautan halaman setelah pembayaran lunas dan tidak ditampilkan ke penerima), foto beserta keterangannya, voice note, serta pilihan musik, tema, dan permainan;",
      "data pesanan: paket yang dipilih, nominal, dan status pembayaran.",
    ],
  },
  {
    heading: "Data yang tidak kami simpan",
    paragraphs: [
      "Kami tidak menyimpan nomor kartu, PIN, atau data rekening kamu. Proses pembayaran ditangani oleh Midtrans, dan kami hanya menerima status transaksinya.",
    ],
  },
  {
    heading: "Untuk apa data dipakai",
    items: [
      "menampilkan halaman kejutan kepada orang yang memegang tautannya;",
      "memproses pembayaran dan mengaktifkan halaman;",
      "menjaga keamanan layanan dan menangani laporan pelanggaran.",
    ],
  },
  {
    heading: "Siapa yang bisa membuka halamanmu",
    paragraphs: [
      "Setiap halaman memakai tautan acak yang panjang dan ditandai agar tidak muncul di mesin pencari. Meski begitu, siapa pun yang memegang tautan dapat membukanya, jadi kirim hanya kepada orang yang dituju. Voice note disimpan secara privat dan diputar lewat tautan sementara.",
    ],
  },
  {
    heading: "Layanan pihak ketiga",
    paragraphs: [
      "Kami memakai penyedia layanan untuk menjalankan SuprizeGo: Vercel (hosting, basis data, dan penyimpanan berkas) dan Midtrans (pembayaran). Data hanya dibagikan sejauh diperlukan agar layanan berjalan.",
    ],
  },
  {
    heading: "Penyimpanan di perangkatmu",
    paragraphs: [
      "Saat menyusun halaman, draf disimpan sementara di peramban perangkatmu agar tidak hilang. Data ini ada di perangkatmu dan bisa dihapus lewat pengaturan peramban.",
    ],
  },
  {
    heading: "Berapa lama data disimpan",
    paragraphs: [
      "Halaman dapat dibuka selama masa aktif paketnya. Setelah masa aktif berakhir, halaman tidak lagi bisa dibuka. Kamu dapat meminta penghapusan datamu kapan saja lewat kontak di bawah. Kutipan di Papan Abadi (hanya dipajang jika pengirim dan penerima setuju) tetap tampil setelah halaman berakhir, tanpa nama dan foto, sampai diminta diturunkan.",
    ],
  },
  {
    heading: "Hak kamu",
    paragraphs: [
      "Kamu dapat meminta akses, koreksi, atau penghapusan data yang kamu masukkan ke SuprizeGo. Sebutkan tautan halaman atau nomor pesananmu agar kami bisa menemukannya.",
    ],
  },
  {
    heading: "Perubahan kebijakan",
    paragraphs: [
      "Kebijakan ini dapat diperbarui. Tanggal pembaruan terakhir tertera di bagian atas halaman.",
    ],
  },
  {
    heading: "Kontak",
    paragraphs: [
      CONTACT_EMAIL
        ? `Untuk pertanyaan atau permintaan terkait data, hubungi ${CONTACT_EMAIL}.`
        : "Untuk pertanyaan atau permintaan terkait data, gunakan kontak yang tertera di situs SuprizeGo.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Kebijakan Privasi"
      updated="14 Desember 2026"
      intro="Halaman kejutan sering berisi hal pribadi. Berikut data apa yang kami simpan, untuk apa, dan bagaimana kamu bisa meminta penghapusannya."
      sections={sections}
    />
  );
}