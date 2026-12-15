# Revision 54: tinggi bingkai tetap

Timpa app/globals.css (sudah berisi Revisi 52 + blok Revisi 54 di paling bawah).

- Bingkai pink punya tinggi tetap, sama dengan halaman amplop: halaman penuh = max(600px, 100svh - 11rem),
  demo beranda = 640px, pratinjau editor = 740px (desktop menyesuaikan tinggi layar).
- Tidak memanjang otomatis saat respon/isi muncul, tidak bisa digulir dengan jari di dalam bingkai.
- Chat tetap turun otomatis ke pesan terbaru (gulir lewat kode tidak diblokir).
- Isi yang lebih panjang dari bingkai akan terpotong, bukan memanjang.
