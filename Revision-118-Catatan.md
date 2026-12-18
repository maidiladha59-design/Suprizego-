# Revision 118 (Tahap 4: penutup, kata mutiara, rekap chat, logo umum)
Basis: SuprizeGo-5.zip (sudah Tahap 1-3). ZIP ini hanya berisi berkas yang berubah: ekstrak dan timpa.

## Yang berubah
- Layar penutup game adegan: rekap "Pesan dari pengirim" bergaya chat (gelembung muncul satu per satu dari catatan yang tadi dibuka), lalu kartu "Kata mutiara", lalu kartu kenangan.
- Kartu kenangan penutup tidak lagi bergaya 8-bit: judul pil gradasi, bingkai membulat dengan cahaya lembut.
- Kata mutiara: 3 kalimat per momen (lib/pearl-words.ts), dipilih tetap dari nama penerima dan pengirim.
- Logo: lencana hijau membulat dengan hati dan kilau (bukan amplop). Maskot tetap berwajah.
- Teks umum: "Amplop pertama gratis" jadi "Game pertama gratis" (beranda, harga, daftar paket); "Amplop biasa" jadi "Versi lama" di bagian desain klasik. Terjemahan English ikut ditambahkan.

## Berkas
components/surprise/closing-extras.tsx (baru), components/surprise/surprise-reader.tsx, components/Logo.tsx, lib/pearl-words.ts (baru), lib/plans.ts, lib/site-en-3.ts, components/landing/hero.tsx, pricing-section.tsx, design-gallery.tsx, point.md, catatan ini.

## Pemeriksaan
Hanya cek sintaks (lolos). BELUM build penuh, BELUM dilihat di layar/HP, sesuai permintaan tidak banyak pengujian.
Cek setelah deploy: rekap chat dan kata mutiara tampil di bawah judul penutup, kartu kenangan tetap bisa disimpan/dibagikan, logo di header dan ikon tab terbaca.

## Belum
- Teks "amplop" lain masih ada di jawaban chat CS (Si Amplop), email, dan beberapa label formulir; belum diganti.
- Nama maskot/CS "Si Amplop" belum diganti.
- Teks kartu kenangan di dalam gambar (lib/memory-card.ts) belum diubah gayanya.
