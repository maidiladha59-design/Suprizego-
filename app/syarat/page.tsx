import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/site/legal-page";
import { CONTACT_EMAIL, CONTACT_NAME } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Syarat dan Ketentuan",
  description:
    "Syarat dan ketentuan penggunaan SuprizeGo: layanan, paket dan masa aktif, pembayaran, konten, Papan Abadi, dan batasan tanggung jawab.",
};

const contact = CONTACT_EMAIL
  ? `Pengelola SuprizeGo: ${CONTACT_NAME}. Pertanyaan, keluhan, atau laporan pelanggaran dapat dikirim ke ${CONTACT_EMAIL}. Sertakan tautan halaman atau nomor pesanan agar kami dapat menindaklanjutinya dengan cepat.`
  : "Pertanyaan, keluhan, atau laporan pelanggaran dapat disampaikan lewat kontak yang tertera di situs SuprizeGo. Sertakan tautan halaman atau nomor pesanan agar kami dapat menindaklanjutinya dengan cepat.";

const sections: LegalSection[] = [
  {
    heading: "Penerimaan syarat",
    paragraphs: [
      "Syarat dan Ketentuan ini mengatur penggunaan situs dan layanan SuprizeGo (\"layanan\"). Dengan membuat halaman, membayar, atau membuka halaman kejutan di SuprizeGo, kamu menyatakan telah membaca, memahami, dan menyetujui syarat ini beserta Kebijakan Privasi kami. Jika tidak setuju, mohon jangan menggunakan layanan.",
    ],
  },
  {
    heading: "Tentang layanan",
    paragraphs: [
      "SuprizeGo adalah layanan untuk membuat halaman kejutan personal berisi cerita, foto, musik, voice note, surat, tanda tangan, dan permainan, yang dibagikan lewat satu tautan. Pembuat halaman disebut \"pengirim\", orang yang membuka halaman disebut \"penerima\".",
      "Kami dapat menambah, mengubah, atau menghentikan fitur sewaktu-waktu untuk menjaga kualitas dan keamanan layanan.",
    ],
  },
  {
    heading: "Kelayakan pengguna",
    items: [
      "Kamu harus berusia minimal 17 tahun, atau memakai layanan dengan izin dan pengawasan orang tua atau wali.",
      "Kamu menjamin bahwa informasi yang diberikan benar dan kamu berhak membuat pesanan atas nama sendiri.",
    ],
  },
  {
    heading: "Paket dan masa aktif",
    items: [
      "Paket Coba Gratis aktif 24 jam, Dasar aktif 3 hari, Plus aktif 14 hari, Spesial aktif 30 hari, dan Hemat aktif 90 hari, dihitung sejak pembayaran berhasil (paket gratis: sejak halaman dibuat).",
      "Untuk halaman dengan Kapsul Waktu, masa aktif dihitung sejak halaman bisa dibuka pada tanggal yang kamu pilih.",
      "Setelah masa aktif berakhir, halaman tidak bisa dibuka lagi oleh siapa pun, termasuk pengirim.",
      "Batas jumlah foto, permainan, ucapan teman, serta fitur seperti voice note, lagu pilihan, link custom, dan desain Edisi Spesial mengikuti paket yang tertera pada saat kamu membeli.",
    ],
  },
  {
    heading: "Amplop gratis, kode teman, dan promo",
    items: [
      "Paket Coba Gratis memberi 1 amplop gratis per email dan perangkat, dengan maksimal 3 foto, musik bawaan, tanpa voice note, lagu Spotify, link custom, dan tautan edit. Halaman penerima diberi tanda \"Dibuat dengan SuprizeGo\" dan tidak bisa dibuka lagi setelah 24 jam.",
      "Kamu wajib memakai email aktif milikmu. Kami berhak menolak atau membatalkan amplop gratis bila terindikasi penyalahgunaan, misalnya membuat banyak amplop dengan email atau perangkat berbeda, email sementara, atau pemakaian kode sendiri.",
      "Foto, voice note, dan tanda tangan halaman gratis dihapus otomatis setelah masa aktif habis. Simpan kenanganmu sebagai gambar bila ingin menyimpannya.",
      "Kode teman didapat dari tombol \"Bikin juga buat dia\" di halaman yang kamu terima. Kode memberi potongan Rp2.000 untuk paket berbayar atau 1 amplop gratis tambahan, berlaku sekali per email, tidak bisa digabung dengan kode lain, dan tidak berlaku untuk halaman milikmu sendiri.",
      "Promo musiman (misalnya Hari Ibu atau Valentine) berlaku selama tanggal yang diumumkan dan dapat diubah atau dihentikan sewaktu-waktu. Pemberian amplop gratis tidak menciptakan hak atas layanan di kemudian hari.",
    ],
  },
  {
    heading: "Pembayaran",
    items: [
      "Pembayaran dilakukan sekali (bukan langganan) dalam Rupiah lewat penyedia pembayaran berlisensi. Halaman baru aktif setelah pembayaran dikonfirmasi.",
      "Harga yang berlaku adalah harga yang tampil saat kamu membayar. Harga coret atau potongan hanya berlaku selama ditampilkan.",
      "Kami tidak menyimpan nomor kartu, PIN, atau kredensial pembayaran. Semuanya diproses oleh penyedia pembayaran.",
      "Pesanan yang tidak dibayar sampai batas waktu dari penyedia pembayaran akan kedaluwarsa, dan kamu dapat membuat pesanan baru.",
    ],
  },
  {
    heading: "Pengembalian dana",
    paragraphs: [
      "Karena halaman langsung aktif dan berupa produk digital, pembayaran yang sudah berhasil pada dasarnya tidak dapat dikembalikan, termasuk bila penerima tidak membuka halaman atau masa aktif habis.",
      "Pengecualian berlaku bila halaman gagal aktif, pembayaran terpotong ganda, atau layanan tidak dapat dipakai karena kendala dari pihak kami. Hubungi kami dengan nomor pesanan, dan kami akan memeriksa lalu memperbaiki atau mengembalikan dana sesuai hasil pemeriksaan.",
    ],
  },
  {
    heading: "Tanggung jawab pengirim",
    items: [
      "Kamu bertanggung jawab penuh atas isi halaman: teks, foto, suara, musik, dan materi lain yang kamu masukkan.",
      "Pastikan kamu memiliki hak atas materi tersebut dan orang yang tampil di dalamnya tidak keberatan.",
      "Kirim tautan hanya kepada orang yang dituju. Siapa pun yang memegang tautan dapat membukanya.",
      "Jangan mengirim halaman yang dapat menekan, menakut-nakuti, atau memaksa penerima. Penerima berhak menolak.",
    ],
  },
  {
    heading: "Konten yang dilarang",
    paragraphs: ["Kamu tidak boleh membuat atau menyebarkan halaman, ucapan, atau kutipan yang berisi:"],
    items: [
      "ancaman, pelecehan, penguntitan, pemerasan, atau intimidasi;",
      "konten seksual eksplisit, atau konten apa pun yang melibatkan anak di bawah umur secara tidak pantas;",
      "ujaran kebencian, diskriminasi, pencemaran nama baik, atau penyamaran sebagai orang lain;",
      "data pribadi orang lain tanpa izin, seperti nomor telepon, alamat, atau dokumen identitas;",
      "materi yang melanggar hukum atau hak pihak lain, termasuk hak cipta dan hak atas musik;",
      "tautan atau kode berbahaya, penipuan, atau upaya mengganggu layanan.",
    ],
  },
  {
    heading: "Ucapan teman",
    paragraphs: [
      "Halaman dapat menerima ucapan dari teman lewat tautan khusus. Jumlah ucapan dibatasi sesuai paket (Dasar 10, Plus 50, Spesial 100, Hemat 200). Ucapan ditulis oleh pihak lain dan tidak dimoderasi sebelum tampil, sehingga isinya menjadi tanggung jawab penulisnya. Laporkan ucapan yang melanggar aturan ke kontak di bawah dan kami akan menindaklanjutinya.",
    ],
  },
  {
    heading: "Papan Abadi",
    paragraphs: [
      "Papan Abadi adalah halaman publik yang memajang kutipan singkat dari halaman paket Spesial dan Hemat. Fitur ini sepenuhnya opsional dan hanya berlaku bila memenuhi seluruh syarat berikut:",
    ],
    items: [
      "pengirim mengisi kutipan (maksimal 160 karakter) dan dengan itu menyetujui kutipan tersebut tampil publik;",
      "penerima menyetujui secara terpisah lewat tombol persetujuan di halamannya;",
      "yang dipajang hanya kutipan, jenis momen, dan tanggal. Nama, foto, dan isi halaman lainnya tidak ikut dipajang;",
      "kutipan tetap tampil setelah masa aktif halaman berakhir, sampai diminta diturunkan.",
    ],
  },
  {
    heading: "Penurunan kutipan dan penghapusan halaman",
    paragraphs: [
      "Pengirim atau penerima dapat meminta kutipan diturunkan dari Papan Abadi kapan saja lewat kontak di bawah, dan kami akan memprosesnya secepat mungkin.",
      "Kami dapat menonaktifkan atau menghapus halaman, ucapan, atau kutipan yang melanggar aturan, dengan atau tanpa pemberitahuan terlebih dahulu. Pembayaran untuk halaman yang dihapus karena pelanggaran tidak dikembalikan.",
    ],
  },
  {
    heading: "Hak kekayaan intelektual",
    paragraphs: [
      "Desain, logo, tampilan, musik bawaan, ilustrasi, dan kode SuprizeGo adalah milik kami atau pemberi lisensinya dan dilindungi hukum. Kamu tidak boleh menyalin, menjual ulang, atau membuat tiruannya.",
      "Materi yang kamu unggah tetap milikmu. Kamu memberi kami izin terbatas untuk menyimpan, menampilkan, dan mengirimkannya hanya sebagai bagian dari layanan, termasuk menampilkan kutipan di Papan Abadi bila kamu dan penerima menyetujuinya.",
    ],
  },
  {
    heading: "Layanan pihak ketiga",
    paragraphs: [
      "Layanan memakai penyedia pihak ketiga, antara lain Vercel (hosting dan penyimpanan), penyedia pembayaran berlisensi, Resend (email), dan Spotify (pemutar lagu pilihan pada paket yang mendukung). Syarat masing-masing penyedia berlaku untuk bagian layanan yang mereka jalankan, dan kami tidak bertanggung jawab atas gangguan di sisi mereka.",
    ],
  },
  {
    heading: "Batasan tanggung jawab",
    paragraphs: [
      "Layanan diberikan apa adanya. Kami berusaha menjaga halaman tetap dapat dibuka selama masa aktif, tetapi tidak menjamin layanan selalu bebas gangguan atau galat. Sejauh diizinkan hukum yang berlaku, kami tidak bertanggung jawab atas kerugian tidak langsung, kehilangan data akibat kelalaian pengguna, tautan yang jatuh ke orang lain, atau reaksi penerima terhadap isi halaman. Tanggung jawab kami, bila ada, dibatasi sebesar jumlah yang kamu bayarkan untuk pesanan terkait.",
    ],
  },
  {
    heading: "Hukum yang berlaku",
    paragraphs: [
      "Syarat ini tunduk pada hukum Republik Indonesia. Perselisihan diupayakan diselesaikan secara musyawarah lebih dahulu. Bila tidak tercapai, perselisihan diselesaikan melalui pengadilan yang berwenang di Indonesia.",
    ],
  },
  {
    heading: "Perubahan syarat",
    paragraphs: [
      "Syarat ini dapat diperbarui sewaktu-waktu. Tanggal berlaku terbaru tertera di bagian atas halaman. Dengan terus memakai layanan setelah perubahan, kamu dianggap menyetujuinya. Perubahan tidak berlaku surut untuk pesanan yang sudah dibayar.",
    ],
  },
  {
    heading: "Kontak",
    paragraphs: [contact],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      current="/syarat"
      title="Syarat dan Ketentuan"
      updated="15 Desember 2026"
      intro="Baca sebentar sebelum membuat kejutan. Intinya: isi halaman jadi tanggung jawabmu, bayar sekali, halaman aktif sesuai paket, dan Papan Abadi hanya tampil bila pengirim dan penerima sama-sama setuju."
      sections={sections}
    />
  );
}
