# Revision 117 (Game HD, Tahap 3: surat muncul bertahap saat bermain)
Basis: SuprizeGo-4.zip + Tahap 1 + Tahap 2 (timpa berurutan; berkas Tahap 3 ini hanya scene-stage.tsx).

## Yang berubah
- components/surprise/scene-stage.tsx:
  - Saat bermain, setiap 5 gerakan/ketukan pemain di area game, satu amplop "jatuh": muncul kartu kecil "Amplop didapat! · Ketuk untuk membuka" berisi cuplikan kata pengirim (sekitar 4 detik, tidak menghentikan game).
  - Ketuk kartu itu membuka isi surat/kata penuh; pemain tutup lalu lanjut bermain.
  - Penghitung amplop (✉ n/total) di pojok kiri atas dan di keterangan bawah.
  - Satu catatan terakhir sengaja disimpan untuk setelah menang. Catatan yang sudah dibaca saat bermain ditandai ✓ di rak; jika semua sudah dibaca, langsung ke amplop rahasia.
  - Berlaku untuk 9 game adegan sekaligus (tanpa mengubah kode tiap game).

## Pemeriksaan
- Hanya cek sintaks. BELUM build penuh, BELUM dilihat di layar/HP.
- Cek setelah deploy: kartu tidak menutupi area sentuh penting game; ketukan di game seret (Kelereng) tetap normal; tombol suara tetap terlihat.
- Teks baru ("Amplop didapat!", "Ketuk untuk membuka") belum diterjemahkan ke English.

## Tahap berikut
- Tahap 4: skin per desain, game ekstra/petualangan, kartu kenangan penutup, kata mutiara.
