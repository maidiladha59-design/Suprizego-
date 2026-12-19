# Revision 147 - teks blur/kepotong di game dan thumbnail (gabungan Revision 145-147)
Basis: SuprizeGo-21.zip. ZIP menggabungkan semua perubahan di percakapan ini (145 efek visual, 146 suara, 147 perbaikan teks). Ekstrak dan timpa ke proyek.

Hasil pemeriksaan:
- Thumbnail galeri beranda (43 gambar): lebar tiap judul diukur dengan huruf Archivo Black asli; semuanya muat (maks sekitar 265 dari 300) dan bingkai kartu 5:6 sama dengan gambar, jadi tidak terpotong. Tidak diubah.
- Pemilih desain di editor (components/editor/game-picker.tsx): MASALAH. Kotak gambar persegi 104x104 memotong atas-bawah gambar 5:6, sehingga judul yang di atas atau bawah (mis. Lari di Lorong Buku, Rasi Kita, Rumah Kita, Hari Toga, Gulungan Ijazah) terpotong. Diperbaiki: kotak kini 5:6 utuh.
- Judul dan label di dalam game (47 game): semua judul dan label catatan muat di lebar kanvas (huruf piksel otomatis dikecilkan atau dibungkus). Tidak diubah. Kalimat petunjuk panjang tampil sebagai teks HTML di bawah game, bukan di kanvas.
- Blur: kanvas game dibuat tajam sesuai ukuran layar saat dipasang. Bila saat itu ukurannya belum siap (jendela demo yang baru terbuka, animasi), hasilnya bisa buram. Diperbaiki: kanvas ditajamkan ulang otomatis saat ukurannya berubah (components/surprise/scene-kit.tsx, ResizeObserver).

Berkas: components/editor/game-picker.tsx, components/surprise/scene-kit.tsx (selain itu sama seperti Revision 145-146: lib/scene-ambience.ts, scene-fx.ts, scene-stage.tsx, pixel-adventure.tsx, pixel-game.tsx).
Status: sintaks bersih; BELUM dilihat di HP. Jika masih ada teks yang kepotong, sebutkan nama game atau layarnya.
Berhenti dan menunggu aba-aba pengguna.
