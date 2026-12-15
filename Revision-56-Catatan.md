# Revision 56: halaman terakhir bisa digulir melewati bingkai

Timpa app/globals.css (Revisi 52 + blok Revisi 56 di paling bawah; menggantikan Revisi 54/55).

Penyebab "tidak bisa digulir": Revisi 54/55 memakai overscroll-behavior: contain dan bingkai terlalu pendek
(600px) untuk tata letak halaman terakhir yang dirancang untuk >= 700px, sehingga isinya meluber dan
menjebak jari di dalam bingkai.

- Gulir tersambung: kalau isi bingkai sudah mentok atas/bawah, gulir lanjut ke halaman (menuju tombol di bawah bingkai).
- Bingkai penuh kembali ke ukuran amplop yang disetujui: max(700px, tinggi layar - 5.5rem). Demo beranda 640px, pratinjau editor 740px.
- Halaman terakhir: pemusatan aman (safe center), bagian atas tidak terpotong.
- Bayangan hitam di semua tema tetap (dari Revisi 55).
