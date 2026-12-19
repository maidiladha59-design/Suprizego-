# Revision 141 - Loker Rahasia dan Lari di Lorong Buku disesuaikan thumbnail (kumulatif dengan 140)
Basis: SuprizeGo-26.zip. ZIP ini berisi semua berkas yang berubah atau baru dari Revision 140 dan 141. Ekstrak dan timpa ke proyek. Game yang sudah selesai tidak diubah, tanpa refactoring, tanpa desain baru.

Pemeriksaan sisa desain terhadap thumbnail: Atap Bintang (rasi bintang di atap), Taman Lampu (jalan ke meja kue), Bunga Layu (siram bunga di hujan), Toples Kenangan (toples kelereng) masih sesuai mesinnya. Yang tidak sesuai:
- Loker Rahasia: thumbnail deretan loker kampus dengan kucing di atasnya, tetapi isinya brankas (roda angka). Kini mesin "loker": lima loker (teal, merah muda, ungu), ketuk tiap loker untuk membukanya. Tiga loker menyimpan angka kode (kode mengikuti kode brankas halaman), satu loker menyimpan kucing yang melompat keluar (hanya lucu, tanpa kalah). Setelah tiga angka ditemukan, ketuk roda angka di panel sampai cocok, loker merah muda terbuka berisi surat. 3 angka + loker terakhir = 4 kata. Dua tokoh di lorong, kucing di atas loker, cahaya sore bergerak.
- Lari di Lorong Buku: thumbnail lorong perpustakaan, tetapi latarnya bukit di luar ruangan. Kini mesin "lorongbuku": rak buku berwarna bergulir (paralaks), lantai kayu, debu bercahaya. MC berlari otomatis bersama kucing teman, ketuk untuk melompati tumpukan buku (tersandung = terdorong mundur sebentar, tanpa kalah), ambil 4 catatan kecil di jalan (4 kata), sampai pintu di ujung rak.

Berkas baru: components/surprise/scene-games-20.tsx. Diubah (menambah Revision 140): lib/openers.ts, lib/gallery.ts, lib/scene-story.ts, lib/scene-editor-labels.ts, components/surprise/scene-stage.tsx, scene-opening.tsx, pixel-game.tsx.

Status: hanya cek sintaks (esbuild); BELUM tsc, BELUM dilihat di layar, BELUM build penuh, BELUM di HP. Teks English belum ditambahkan.
Mesin "kunci" kini tidak dipakai galeri (sebelumnya Loker dan Kotak Cincin); "petualangan" juga tidak dipakai galeri, keduanya tetap ada untuk halaman lama.
