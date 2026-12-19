# Revision 137 - lima game Kenangan disesuaikan dengan thumbnail
Basis: SuprizeGo-20.zip. ZIP ini hanya berisi berkas yang berubah atau baru. Ekstrak dan timpa ke proyek. Game yang sudah selesai tidak diubah, tanpa refactoring, tanpa desain baru.

Lima desain kategori Kenangan sebelumnya memakai mesin yang sama dengan desain lain (harta, kelereng, siram, kunci, labirin) sehingga isinya tidak seperti thumbnail. Sekarang masing-masing punya mesin sendiri, ada tokoh utama (MC) berperan, latar bergerak, dan kata terbuka di papan bawah:

- Kotak di Loteng ("loteng"): MC bersenter di loteng. Geser jari di pita merah muda untuk mengelupasnya, tutup kardus terbuka, 4 kenangan (foto, surat, bintang, liontin) melayang keluar; ketuk tiap barang membuka satu kata (DULU, KINI, NANTI, SELALU). Debu dan berkas cahaya bulan bergerak.
- Bola Salju ("salju"): MC bertopi santa di meja. Geser kiri-kanan mengocok bola kaca (salju berputar, bola bergetar), bintang emas melayang; ketuk sebelum mengendap. 4 bintang = 4 kata. Isi bola: pohon, rumah, kotak "UNTUK AYAH".
- Taman Ibu ("taman"): MC di atas awan membawa kaleng penyiram. Tahan dan geser kaleng; air menetes ke 5 bunga layu (menunduk, pucat) sampai mekar. 5 bunga = 5 kata. Kupu-kupu dan awan bergerak.
- Papan Tulis Guru ("kapur"): MC murid memegang kapur. Seret kapur melewati titik putih berurutan: gelombang, hati, bintang. Tiap gambar selesai menulis satu kata di papan (TERIMA, KASIH, GURU).
- Kotak Surat Merah Muda ("surat"): MC kurir. Tarik surat ke belakang lalu lepas (ada garis lintasan), lempar ke kotak surat merah muda yang berpindah posisi tiap lemparan. 4 surat = 4 kata. Meleset = surat kembali, tanpa kalah.

Berkas baru: components/surprise/scene-games-16.tsx. Diubah: lib/openers.ts, lib/gallery.ts (5 desain Kenangan memakai opener baru), lib/scene-story.ts, lib/scene-editor-labels.ts, components/surprise/scene-stage.tsx, scene-opening.tsx, pixel-game.tsx.

Status: tsc lolos untuk berkas ini (tipe React tiruan); kelima game dirender di Chromium tanpa kepala dan dimainkan otomatis (Loteng, Taman, Papan Tulis sampai menang tanpa error konsol; Salju dan Surat tampil dan merespons). BELUM build penuh (`npm run build`), BELUM di HP. Teks English belum ditambahkan.
Belum diperiksa terhadap thumbnail: Hujan Reda, Jembatan Damai. Rasi Bintang tersisa di Atap Bintang dan Rasi Kita (thumbnail memang rasi bintang).
