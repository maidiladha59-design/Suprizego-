import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/site/legal-page";
import { CONTACT_EMAIL, CONTACT_NAME } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi SuprizeGo: data yang kami kumpulkan, tujuan penggunaan, pihak ketiga, masa simpan, keamanan, dan hak kamu atas data pribadi.",
};

const contact = CONTACT_EMAIL
  ? `Pengelola SuprizeGo: ${CONTACT_NAME}. Permintaan akses, koreksi, penghapusan, atau pertanyaan tentang privasi dapat dikirim ke ${CONTACT_EMAIL}. Sebutkan tautan halaman atau nomor pesananmu agar kami dapat menemukan datanya.`
  : "Permintaan akses, koreksi, penghapusan, atau pertanyaan tentang privasi dapat disampaikan lewat kontak yang tertera di situs SuprizeGo. Sebutkan tautan halaman atau nomor pesananmu agar kami dapat menemukan datanya.";

const sections: LegalSection[] = [
  {
    heading: "Ruang lingkup",
    paragraphs: [
      "Kebijakan ini menjelaskan bagaimana SuprizeGo mengumpulkan, memakai, menyimpan, dan melindungi data pribadi saat kamu mengunjungi situs, membuat halaman kejutan, atau membuka halaman yang dikirim kepadamu. Kami berupaya mengikuti ketentuan pelindungan data pribadi yang berlaku di Indonesia, termasuk Undang-Undang Nomor 27 Tahun 2022.",
    ],
  },
  {
    heading: "Data yang kami kumpulkan",
    paragraphs: ["Dari pengirim, saat membuat halaman:"],
    items: [
      "isi halaman: nama penerima dan pengirim, cerita, surat, alasan, pertanyaan, kata terakhir, foto beserta keterangannya, voice note, tanda tangan gambar tangan, pilihan musik, tema, dan permainan;",
      "alamat email (jika diisi), untuk mengirim tautan halaman setelah pembayaran lunas serta memberi tahu saat halaman pertama kali dibuka, dan tidak ditampilkan ke penerima;",
      "kutipan Papan Abadi (jika diisi) beserta status persetujuan penerima;",
      "data pesanan: paket, nominal, nomor pesanan, metode dan status pembayaran.",
      "untuk paket Coba Gratis: sidik acak (hash) dari email, penanda perangkat di cookie, dan alamat jaringan (IP) yang dipakai membatasi jatah amplop gratis. Kami tidak menyimpan email, penanda, atau IP aslinya di data jatah ini, hanya hash-nya;",
      "kode ajakan teman (tanpa data pribadi) yang menempel pada halaman dan dipakai tombol \"Bikin juga buat dia\".",
    ],
  },
  {
    heading: "Data dari penerima dan teman",
    items: [
      "Saat halaman dibuka, kami mencatat tindakan yang diperlukan agar fitur berjalan, misalnya jawaban penerima dan hasil permainan yang dilaporkan ke pengirim.",
      "Saat penerima pertama kali mengetuk amplop, kami mencatat waktunya dan, bila pengirim mengisi email, memberi tahu pengirim lewat email.",
      "Teman yang menulis ucapan memasukkan nama dan pesan, yang akan tampil di halaman penerima.",
      "Penerima yang menyetujui Papan Abadi memicu kutipan pengirim dipajang publik tanpa nama dan foto.",
    ],
  },
  {
    heading: "Data yang tidak kami simpan",
    paragraphs: [
      "Kami tidak menyimpan nomor kartu, PIN, kata sandi dompet digital, atau data rekening kamu. Pembayaran ditangani oleh penyedia pembayaran berlisensi, dan kami hanya menerima status transaksinya. Kami tidak menjual data pribadi kamu.",
    ],
  },
  {
    heading: "Tujuan penggunaan data",
    items: [
      "menampilkan halaman kejutan kepada orang yang memegang tautannya;",
      "memproses pembayaran, mengaktifkan halaman, serta mengirim email konfirmasi dan kabar halaman dibuka;",
      "menjalankan fitur seperti Kapsul Waktu, ucapan teman, permainan, dan Papan Abadi;",
      "menjaga keamanan, mencegah penyalahgunaan, dan menangani laporan pelanggaran;",
      "membantu kamu lewat layanan pelanggan dan memenuhi kewajiban hukum.",
    ],
  },
  {
    heading: "Siapa yang bisa membuka halamanmu",
    paragraphs: [
      "Setiap halaman memakai tautan acak yang panjang (atau link custom yang kamu pilih) dan ditandai agar tidak muncul di mesin pencari. Meski begitu, siapa pun yang memegang tautan dapat membukanya, jadi kirim hanya kepada orang yang dituju. Link custom yang mudah ditebak lebih mudah dibuka orang lain. Foto, voice note, dan tanda tangan disimpan secara privat dan ditampilkan lewat tautan sementara.",
    ],
  },
  {
    heading: "Papan Abadi",
    paragraphs: [
      "Papan Abadi bersifat publik. Yang dipajang hanya kutipan singkat, jenis momen, dan tanggal, tanpa nama, foto, atau tautan halaman. Kutipan hanya tampil bila pengirim dan penerima sama-sama setuju, dan tetap tampil setelah halaman berakhir sampai diminta diturunkan. Jangan menulis nama lengkap, nomor telepon, atau data sensitif di kutipan.",
    ],
  },
  {
    heading: "Layanan pihak ketiga",
    paragraphs: [
      "Kami memakai penyedia berikut dan hanya membagikan data sejauh diperlukan agar layanan berjalan:",
    ],
    items: [
      "Vercel: hosting, basis data, dan penyimpanan berkas;",
      "Penyedia pembayaran berlisensi: pemrosesan pembayaran;",
      "Resend: pengiriman email konfirmasi dan notifikasi;",
      "Spotify: pemutar lagu pilihan pada paket yang mendukung, yang tunduk pada kebijakan privasi Spotify.",
    ],
  },
  {
    heading: "Penyimpanan di perangkatmu",
    paragraphs: [
      "Saat menyusun halaman, draf dan pilihan bahasa disimpan di peramban perangkatmu agar tidak hilang. Data ini berada di perangkatmu dan bisa dihapus lewat pengaturan peramban.",
    ],
  },
  {
    heading: "Berapa lama data disimpan",
    items: [
      "Halaman dapat dibuka selama masa aktif paketnya. Setelah itu halaman tidak bisa dibuka lagi, dan kami dapat menghapus isinya, termasuk foto dan voice note, secara berkala.",
      "Foto, voice note, dan tanda tangan halaman Coba Gratis dihapus otomatis segera setelah masa aktifnya habis (paling lambat sekitar 2 hari setelah dibuat). Data jatah gratis (hash) disimpan selama program berjalan untuk mencegah penyalahgunaan.",
      "Data pesanan disimpan selama diperlukan untuk pembukuan, penanganan keluhan, dan kewajiban hukum.",
      "Kutipan Papan Abadi disimpan sampai diminta diturunkan.",
      "Kamu dapat meminta penghapusan datamu kapan saja lewat kontak di bawah.",
    ],
  },
  {
    heading: "Keamanan",
    paragraphs: [
      "Kami memakai koneksi terenkripsi (HTTPS), penyimpanan berkas privat, dan tautan sementara untuk media. Tidak ada sistem yang sepenuhnya aman, sehingga kami tidak dapat menjamin keamanan mutlak. Bila terjadi insiden yang berdampak pada data pribadimu, kami akan menanganinya dan memberi tahu pihak terkait sesuai ketentuan yang berlaku.",
    ],
  },
  {
    heading: "Hak kamu",
    paragraphs: ["Sesuai hukum yang berlaku, kamu berhak untuk:"],
    items: [
      "mengetahui dan meminta salinan data pribadi yang kami simpan;",
      "meminta koreksi data yang tidak akurat;",
      "meminta penghapusan data atau penurunan kutipan dari Papan Abadi;",
      "menarik persetujuan yang pernah kamu berikan;",
      "mengajukan keberatan atau pengaduan terkait pemrosesan datamu.",
    ],
  },
  {
    heading: "Anak di bawah umur",
    paragraphs: [
      "Layanan ditujukan bagi pengguna berusia 17 tahun ke atas, atau yang memakainya dengan izin orang tua atau wali. Bila kamu orang tua dan menemukan data anakmu di layanan ini tanpa izin, hubungi kami agar dapat kami hapus.",
    ],
  },
  {
    heading: "Perubahan kebijakan",
    paragraphs: [
      "Kebijakan ini dapat diperbarui. Tanggal berlaku terbaru tertera di bagian atas halaman. Perubahan penting akan kami sampaikan lewat situs.",
    ],
  },
  {
    heading: "Kontak",
    paragraphs: [contact],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      current="/privasi"
      title="Kebijakan Privasi"
      updated="17 Desember 2026"
      intro="Kami hanya menyimpan data yang dibutuhkan untuk membuat dan menampilkan kejutanmu. Halamanmu tidak muncul di mesin pencari, dan Papan Abadi hanya memajang kutipan bila kamu dan penerima setuju."
      sections={sections}
    />
  );
}
