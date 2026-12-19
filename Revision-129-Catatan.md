# Revision 129 - Kue Tengah Malam (Ulang Tahun), kumulatif dengan 122-128
Basis: SuprizeGo-13.zip (Revision 128 ikut di dalamnya). Hari Toga, Roket Cita-Cita, dan game selesai lain tidak diubah.

## Baru
- components/surprise/scene-games-9.tsx: game "Kue Tengah Malam" (opener "lemari"). Dapur jam 23.40, jendela berbulan, jam dinding, enam lemari. Tiga lemari menyimpan lilin, kue, dan kartu doa (kata LILIN, KUE, DOA); tiga lainnya kosong dan berderit. Tiga derit membuat si tidur menggeliat (meteran BERISIK kembali nol, tidak ada kalah). Setelah tiga ditemukan, jarum jam menuju 00.00 lalu lanjut ke surat.

## Diubah (pendaftaran)
- lib/openers.ts, lib/gallery.ts (desain "Kue Tengah Malam" kini pakai "lemari", bukan brankas), lib/scene-story.ts (cerita dasar + versi ulang tahun), lib/scene-editor-labels.ts, components/surprise/scene-stage.tsx, scene-opening.tsx, pixel-game.tsx.
- Halaman lama yang dibuat dengan brankas untuk desain ini tidak berubah.

## Cek setelah deploy
Buka desain Kue Tengah Malam: ketuk lemari, pintu terbuka. Cari tiga isi, kata terbang ke meja. Ketuk lemari kosong tiga kali: layar berkedip hangat dan meteran reset. Status: logika dijalankan tanpa layar (menang tanpa error); BELUM dilihat di layar, BELUM build penuh, BELUM di HP. Teks English belum ditambahkan.
