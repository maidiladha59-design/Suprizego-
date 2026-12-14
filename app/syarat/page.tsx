import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/site/legal-page";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Syarat dan Ketentuan",
  description:
    "Syarat dan ketentuan penggunaan SuprizeGo: cara kerja layanan, pembayaran, masa aktif halaman, dan aturan konten.",
};

const sections: LegalSection[] = [
  {
    heading: "Tentang layanan",
    paragraphs: [
      "SuprizeGo adalah layanan untuk membuat halaman kejutan personal (cerita, foto, musik, voice note, dan surat) yang dibagikan lewat satu tautan. Dengan membuat atau membuka halaman di SuprizeGo, kamu menyetujui syarat di bawah ini.",
    ],
  },
  {
    heading: "Paket dan masa aktif",
    items: [
      "Paket Dasar aktif 3 hari, Plus aktif 14 hari, dan Spesial aktif 90 hari, dihitung sejak pembayaran berhasil.",
      "Setelah masa aktif berakhir, halaman tidak bisa dibuka lagi.",
      "Fitur yang berlabel \"Segera hadir\" belum tersedia dan bisa berubah sebelum dirilis.",
    ],
  },
  {
    heading: "Pembayaran",
    items: [
      "Pembayaran dilakukan sekali (bukan langganan) lewat Midtrans. Halaman baru aktif setelah pembayaran dikonfirmasi.",
      "Harga yang berlaku adalah harga yang tampil saat kamu membayar, dalam Rupiah.",
      "Karena halaman langsung aktif dan berupa produk digital, pembayaran yang sudah berhasil pada dasarnya tidak dapat dikembalikan. Jika halamanmu gagal aktif karena kendala dari kami, hubungi kami untuk dicek.",
    ],
  },
  {
    heading: "Tanggung jawab pengirim",
    items: [
      "Kamu bertanggung jawab atas isi halaman: teks, foto, suara, dan musik yang kamu masukkan.",
      "Pastikan kamu punya hak atas foto, suara, dan materi lain yang diunggah, dan orang di dalamnya tidak keberatan.",
      "Kirim tautan hanya kepada orang yang dituju. Siapa pun yang memegang tautan dapat membukanya.",
    ],
  },
  {
    heading: "Konten yang dilarang",
    paragraphs: ["Kamu tidak boleh membuat halaman yang berisi:"],
    items: [
      "ancaman, pelecehan, penguntitan, atau pemerasan;",
      "konten seksual eksplisit, atau konten apa pun yang melibatkan anak di bawah umur secara tidak pantas;",
      "ujaran kebencian, pencemaran nama baik, atau penyamaran sebagai orang lain;",
      "materi yang melanggar hukum atau hak pihak lain, termasuk hak cipta.",
    ],
  },
  {
    heading: "Penghapusan halaman",
    paragraphs: [
      "Kami dapat menonaktifkan atau menghapus halaman yang melanggar aturan di atas, dengan atau tanpa pemberitahuan terlebih dahulu. Pembayaran untuk halaman yang dihapus karena pelanggaran tidak dikembalikan.",
    ],
  },
  {
    heading: "Batasan layanan",
    paragraphs: [
      "Layanan diberikan apa adanya. Kami berusaha menjaga halaman tetap dapat dibuka selama masa aktif, tetapi tidak menjamin layanan selalu bebas gangguan. Kami tidak bertanggung jawab atas kerugian tidak langsung yang timbul dari penggunaan layanan, sejauh diizinkan hukum yang berlaku.",
    ],
  },
  {
    heading: "Perubahan syarat",
    paragraphs: [
      "Syarat ini dapat diperbarui sewaktu-waktu. Tanggal pembaruan terakhir tertera di bagian atas halaman. Dengan terus memakai layanan setelah perubahan, kamu dianggap menyetujuinya.",
    ],
  },
  {
    heading: "Kontak",
    paragraphs: [
      CONTACT_EMAIL
        ? `Pertanyaan tentang syarat ini bisa dikirim ke ${CONTACT_EMAIL}.`
        : "Pertanyaan tentang syarat ini bisa disampaikan lewat kontak yang tertera di situs SuprizeGo.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Syarat dan Ketentuan"
      updated="14 Desember 2026"
      intro="Baca sebentar sebelum membuat kejutan. Intinya: isi halaman jadi tanggung jawabmu, bayar sekali, dan halaman aktif sesuai paket yang dipilih."
      sections={sections}
    />
  );
}