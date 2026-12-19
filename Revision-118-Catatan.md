# Revision 118 (HD + Tahap 2: Rasi Bintang dan Balon Rahasia)
Basis: SuprizeGo-5.zip. ZIP ini hanya berisi berkas yang berubah: ekstrak dan timpa ke proyek. Menggantikan ZIP "Revisi-117-HD" sebelumnya.

## Yang berubah
- HD: scene-kit.tsx (bentuk sprite halus, ikon vektor, label bertepi; ekspor v5 dipertahankan), scene-games.tsx (piñata vektor, awan toga), pixel-adventure.tsx, scene-mascot.tsx, scene-stage.tsx (hati SVG halus), scene-question.tsx, pixel-game.tsx, pixel-sprite.tsx; baru lib/smooth-grid.ts dan lib/vector-icons.ts.
- Tahap 2: baru components/surprise/scene-games-3.tsx (Bintang, Balon); diubah scene-stage.tsx (daftar game), pixel-game.tsx, lib/scene-story.ts (cerita dua game, per momen), lib/openers.ts, lib/site-en-3.ts.

## Pemeriksaan
- tsc berkas yang berubah lolos (tipe React tiruan). 10 game dirender di Chromium tanpa kepala dan Rasi Bintang/Balon dimainkan otomatis (urutan benar, salah urut, kata muncul, menang), tanpa error konsol. BELUM build penuh, BELUM di HP.

## Cek setelah deploy
Brankas, piñata, kelereng, siram, toga, labirin, harta, petualangan, rasi bintang, balon: tajam dan teks muat; amplop jatuh tiap 5 ketukan tetap muncul di dua game baru; desain Atap Bintang dan Halte Senja di galeri membuka game baru.

## Belum
Terjemahan English teks baru; mesin baru per desain lain; Tahap 3 dan 4.
