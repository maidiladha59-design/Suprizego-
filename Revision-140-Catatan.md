# Revision 140 - empat game disesuaikan dengan thumbnail (Rasi Kita, Lampion Malam, Kotak Cincin, Lari Merah Putih)
Basis: SuprizeGo-26.zip. ZIP ini hanya berisi berkas yang berubah atau baru. Ekstrak dan timpa ke proyek. Game yang sudah selesai tidak diubah, tanpa refactoring, tanpa desain baru.

Empat desain masih memakai mesin yang sama dengan desain lain (Rasi Kita = Atap Bintang, Lampion Malam = Toples Kenangan, Kotak Cincin = Loker Rahasia, Lari Merah Putih = Lorong Buku). Sekarang masing-masing punya mesin sendiri, ada tokoh utama (MC) dan teman berperan, latar bergerak, suara tema, dan kata terbuka di papan bawah:

- Rasi Kita (Anniversary, "teleskop"): atap malam, teleskop mengikuti lensa. Geser lensa ke 8 bintang dan tahan sampai terkunci; bintang tersambung garis jadi hati. Tiap 2 bintang = 1 kata (KITA, SELALU, BERDUA, BINTANG). Dua tokoh di atap.
- Lampion Malam (Confess, "lampion"): empat lampion bergoyang di tali. Tarik kelereng ke belakang (ada garis lintasan), lepas untuk menjentik ke atas; lampion terkena menyala. 4 lampion = 4 kata. MC menjentik, dua teman menonton, kunang-kunang.
- Kotak Cincin (Anniversary, "cincin"): meja bertaplak, dua lilin, dua tokoh berhadapan. Putar jari mengitari kotak untuk melepas pita lapis demi lapis (4 lapis = 4 kata: MAUKAH, KAMU, JALAN, BERSAMAKU). Lapis terakhir lepas, tutup terbuka, cincin berlian berkilau muncul.
- Lari Merah Putih (Kenangan, "bendera"): ketuk cepat untuk berlari estafet membawa bendera kecil (latar bergulir, bukit, awan, gapura merah putih). Serahkan ke teman di tiap gapura (4 pos = 4 kata); pos terakhir tiang bendera, bendera berkibar naik.

Berkas baru: components/surprise/scene-games-19.tsx. Diubah: lib/openers.ts, lib/gallery.ts (empat desain memakai opener baru, deskripsi baru), lib/scene-story.ts, lib/scene-editor-labels.ts, components/surprise/scene-stage.tsx, scene-opening.tsx, pixel-game.tsx.

Status: hanya cek sintaks (esbuild) untuk semua berkas ini; BELUM tsc, BELUM dilihat di layar, BELUM build penuh (`npm run build`), BELUM di HP. Teks English belum ditambahkan.
Sisa mesin bersama: kelereng (Toples Kenangan), kunci (Loker Rahasia), bintang (Atap Bintang), petualangan (Lorong Buku), labirin (Taman Lampu), siram (Bunga Layu): masing-masing kini dipakai satu desain saja atau sesuai thumbnail-nya.
