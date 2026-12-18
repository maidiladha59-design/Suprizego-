# Revision 117 (Game HD, Tahap 2: gambar halus)
Basis: SuprizeGo-4.zip. ZIP ini hanya berisi berkas yang berubah: ekstrak dan timpa ke proyek.
Sudah mencakup isi ZIP Tahap 1 (scene-kit.tsx), jadi Tahap 1 tidak perlu ditimpa lagi.

## Yang berubah
- components/surprise/scene-kit.tsx: sprite dan bits kini berbentuk sel membulat + garis tepi lembut + bayangan jatuh + kilau; bands jadi gradasi halus; label berhuruf bergaris tepi halus; percikan jadi bulat dan memudar; koordinat tidak lagi dibulatkan ke piksel penuh (gerak lebih mulus).
- components/surprise/scene-scenery.ts: ditulis ulang vektor: bunting segitiga bergoyang, balon, bendera berkibar, gedung kampus berpilar bergradasi, kota dengan jendela bercahaya, masjid, pohon cemara bersalju, taman dan lampu bercahaya, hati, hujan garis dengan riak, konfeti berputar, salju bulat, kunang-kunang/bintang berkedip.
- components/surprise/scene-games-2.tsx: latar bersama (Labirin, Hujan Hati, Kartu Kembar, Gali Harta) memakai matahari/bulan bercahaya, awan bulat, bukit lengkung, bintang dan kunang-kunang berkedip halus.
- components/surprise/scene-games.tsx: Brankas (langit senja, bulan, gedung kota) dan Toga (awan) dihaluskan.

## Pemeriksaan
- Sintaks keempat berkas lolos (esbuild). BELUM di-build penuh, BELUM dilihat di layar, BELUM dicoba di HP (sengaja, demi cepat).
- Cek setelah deploy: Brankas, Piñata, Kelereng, Siram, Toga, Labirin, Hujan Hati, Kartu Kembar, Harta tetap jalan dan sentuhan tepat sasaran; tidak berat di HP lama.

## Belum diganti (tahap berikut)
- Sprite tengah game (orang, kado, kue, dll.) masih berbasis pola piksel, hanya lebih halus; belum gambar vektor penuh.
- Tahap 3: skin per desain + surat muncul bertahap saat bermain.
- Tahap 4: petualangan, labirin, harta, game ekstra, kartu kenangan penutup.
