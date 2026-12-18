# Revision 117 (Game HD, Tahap 1: fondasi gambar)
Basis: SuprizeGo-4.zip. ZIP ini hanya berisi berkas yang berubah: ekstrak dan timpa ke proyek.

## Yang berubah
- components/surprise/scene-kit.tsx: kanvas game adegan naik dari 160x192 menjadi 640x768 (4x), anti-alias aktif, tanpa efek pixelated. Koordinat game tidak berubah.
- Lingkaran (disc) kini bulat halus. Teks pakai huruf biasa, bukan monospace.
- Perkakas baru untuk Tahap 2: rrect (sudut bulat), vgrad (gradasi), glow (cahaya lembut), shadow (bayangan lonjong).

## Efek langsung
- Lingkaran, teks, dan tepi kanvas sudah halus di 9 game adegan.
- Sprite kotak dan latar berpita masih terlihat kotak. Itu sengaja belum diganti: tiap adegan digambar ulang di tahap berikutnya.

## Pemeriksaan
- Berkas ditinjau tanpa build (tanpa node_modules). BELUM dilihat di layar dan BELUM dicoba di HP.
- Cek setelah deploy: game Brankas, Piñata, Kelereng, Siram, Toga, Labirin, Harta jalan normal, sentuhan tepat sasaran, tidak berat di HP lama.

## Rencana tahap berikut (menunggu aba-aba)
- Tahap 2: gambar ulang adegan per game sesuai thumbnail (latar bergradasi, objek vektor, cahaya, bayangan).
- Tahap 3: mesin game per desain (skin sesuai thumbnail), surat muncul bertahap saat bermain.
- Tahap 4: petualangan, labirin, harta, dan game ekstra; kartu kenangan penutup.
