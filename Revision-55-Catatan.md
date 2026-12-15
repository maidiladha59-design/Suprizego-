# Revision 55: gulir di dalam bingkai + bayangan hitam

Timpa app/globals.css (berisi Revisi 52 + blok Revisi 55 di paling bawah; menggantikan Revisi 54).

- Bingkai pink tinggi tetap (sama dengan halaman amplop), tidak memanjang oleh respon.
- Isi tiap halaman (kuis, surat, chat, dll.) digulir DI DALAM bingkai, jadi tidak terpotong lagi.
  Halaman amplop tidak digulir, cahayanya tetap keluar dari amplop.
- Garis bayangan tombol/kotak di dalam bingkai dipaksa hitam (#111) di semua tema, termasuk
  tema gelap (Lebaran, Halloween, Tahun Baru, Pahlawan) yang sebelumnya bayangannya krem.
- Bayangan di luar bingkai pembaca (beranda, editor) tidak diubah.
