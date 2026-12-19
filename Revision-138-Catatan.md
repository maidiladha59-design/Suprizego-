# Revision 138 - empat game disesuaikan dengan thumbnail (Hujan Reda, Jembatan Damai, Jendela Seberang, Mercusuar Senja)
Basis: SuprizeGo-19.zip. ZIP ini hanya berisi berkas yang berubah atau baru. Ekstrak dan timpa ke proyek. Game yang sudah selesai tidak diubah, tanpa refactoring, tanpa desain baru.

Empat desain sebelumnya memakai mesin yang sama dengan desain lain (labirin, kunci, harta) sehingga isinya tidak seperti thumbnail. Sekarang masing-masing punya mesin sendiri, ada tokoh utama (MC) dan sahabat berperan, latar bergerak, kata terbuka di papan bawah:

- Hujan Reda (Minta Maaf, "awan"): dua tokoh berteduh di halte, langit hujan dan berkilat. Tahan tiap awan hujan (awan melayang, ikuti dengan jari) sampai airnya habis dan memutih. Tiap awan reda menambah pelangi, langit mencerah, membuka satu kata (MAAF, AKU, SAYANG, KAMU).
- Jembatan Damai (Minta Maaf, "jembatan"): jembatan kayu lengkung di senja. Tahan sisi kiri layar untuk MC, sisi kanan untuk sahabat; keduanya berjalan dari dua tepi dan menyalakan empat lampion. Angin berembus berkala (ada peringatan): jari yang masih menahan saat angin terdorong mundur, jadi lepas dulu. Bertemu di tengah, bersorak.
- Jendela Seberang (Confess, "jendela"): gedung dengan 12 jendela (siluet, TV berkedip, tanaman, kucing). Satu jendela berdenyut hati; ketuk sebelum redup (waktu makin pendek). Salah ketuk berkedip merah tanpa kalah. MC di balkon menyorotkan senter ke jendela yang tepat. 4 sinyal = 4 kata.
- Mercusuar Senja (Anniversary, "mercusuar"): geser jari mengarahkan cahaya mercusuar (menyapu sendiri bila dilepas). Kapal hanyut di dekat karang; tahan cahaya di kapal sampai penuh, lalu kapal berlayar ke dermaga dekat dua tokoh di pantai. Langit makin malam tiap kapal selamat. 4 kapal = 4 kata.

Berkas baru: components/surprise/scene-games-17.tsx. Diubah: lib/openers.ts, lib/gallery.ts (empat desain memakai opener baru, deskripsi baru), lib/scene-story.ts, lib/scene-editor-labels.ts, components/surprise/scene-stage.tsx, scene-opening.tsx, pixel-game.tsx.

Status: tsc lolos untuk berkas ini (tanpa tipe React, galat JSX diabaikan); keempat game dirender di Chromium tanpa kepala, dimainkan otomatis sampai menang tanpa error konsol, tampilan dilihat sebagai gambar. BELUM build penuh (`npm run build`), BELUM di HP. Teks English belum ditambahkan.
Sisa mesin yang masih dipakai bersama antar desain: labirin (Taman Lampu), kunci (Loker Rahasia, Kotak Cincin), harta (Kotak Pos Tengah Malam), kelereng (Lampion Malam, Toples Kenangan), bintang (Atap Bintang, Rasi Kita; thumbnail memang rasi), petualangan (Lorong Buku, Merah Putih; thumbnail memang pelari), siram (Bunga Layu).
