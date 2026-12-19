# Revision 148 - posisi dan ukuran bingkai seperti acuan (gabungan Revision 145-148)
Basis: SuprizeGo-21.zip. ZIP menggabungkan semua perubahan di percakapan ini (145 efek visual, 146 suara, 147 teks, 148 bingkai). Ekstrak dan timpa ke proyek.

Acuan: tangkapan layar demo (1) dan halaman tautan (2): bingkai game selebar layar, rapat di bawah header, tanpa sudut membulat, keterangan tepat di bawah bingkai.
Yang diubah (berlaku untuk jendela demo dan halaman tautan, karena keduanya memakai SceneStage):
- Bingkai game kini menempel di bagian atas area game (sebelumnya di tengah, sisa ruang terbagi atas dan bawah). Sisa ruang jatuh di bawah keterangan.
- Keterangan ("Untuk ...", petunjuk kuning) dan tombol suara dipindah ke dalam kolom bingkai, tepat di bawah gambar, selebar bingkai.
- Lebar bingkai dihitung ulang: sebesar mungkin yang muat bersama keterangan (app/globals.css, .sg-fit).
- Sudut membulat bingkai dihapus di dalam stage (gambar penuh sampai tepi).
Tidak diubah: rasio gambar game tetap 5:6. Di acuan gambarnya lebih tinggi (sekitar 2:3); itu butuh menggambar ulang adegan semua game, jadi belum dikerjakan. Bila ingin, bisa dikerjakan bertahap per game.

Berkas: components/surprise/scene-stage.tsx, app/globals.css (selain itu sama seperti Revision 145-147).
Status: sintaks bersih; BELUM dilihat di HP. Mohon cek di demo dan halaman tautan: posisi bingkai, keterangan tidak terpotong, bayangan/tepi.
Berhenti dan menunggu aba-aba pengguna.
