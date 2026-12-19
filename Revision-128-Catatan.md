# Revision 128 - teks game piksel tajam dan rapi
Basis: SuprizeGo-12.zip (proyek lengkap, tanpa point.md). Game yang sudah selesai tidak diubah isinya, hanya tampilan teks.

## Perbaikan
- Blur: resolusi kanvas game kini mengikuti lebar layar (kelipatan bulat dari 160 piksel, maks 6x) lewat prepareHd di components/surprise/scene-kit.tsx, bukan lagi 1x yang diperbesar tidak pas. Berlaku untuk semua game kanvas, maskot, dan petualangan.
- Teks gelap (INK) tidak lagi diberi garis tepi warna sama yang menggumpal (components/surprise/pixel-font.ts).
- Teks meluap: pixelText kini otomatis merapatkan atau memperkecil huruf bila satu kata lebih lebar dari kotaknya. label() menerima lebar kotak opsional dan margin bawaan lebih longgar.
- Kotak kartu kata dan slot kata di scene-games-3, 5, 6, 7, 8 diberi batas lebar. Teks keterangan dipendekkan agar muat: "Kuliah 1 dari 3", "Kampus 1 dari 3", "Wisuda 1 dari 3", "DOA DALAM KADO".

## Cek setelah deploy
Buka tiap game piksel di HP: teks tajam, kata BEGADANG dan lainnya di slot bawah dan kartu terbuka berada di dalam kotak.
Status: hanya pemeriksaan sintaks; BELUM build penuh, BELUM dilihat di layar.
