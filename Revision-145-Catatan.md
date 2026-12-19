# Revision 145 - Tahap 3 kualitas pixel: efek khusus per game (kumulatif dengan 140-144)
Basis: SuprizeGo-21.zip. ZIP berisi berkas yang berubah atau baru. Ekstrak dan timpa ke proyek.

Efek baru (components/surprise/scene-fx.ts, digambar di kanvas suasana; kode tiap game tidak diubah):
- Ombak: puncak buih putih bergerak mengikuti gelombang, arah bergantian tiap baris.
- Riak air: cincin lonjong melebar lalu memudar di titik acak.
- Kilau matahari: lajur titik berkelip di air di bawah matahari, berkas cahaya berdenyut, kilau silang di tepi matahari, kilau hangat melayang.
- Mati bila "kurangi gerakan". Kilau matahari mati otomatis saat langit gelap.

Game yang diberi efek (tabel SCENE_FX): Perahu Kertas (ombak, riak), Jembatan Damai (ombak, riak, kilau air, matahari), Mercusuar Senja (ombak, riak, kilau air, matahari), Piknik Senja (berkas cahaya), Halte Senja, Taman Ibu (berkas cahaya, kilau matahari).

Tahap lanjutan (perintah "Lanjut"): game yang tadinya polos kini punya efek sendiri: Payung Bersama (riak percikan hujan di jalan), Hujan Reda (kilau berkelip), Siram Bunga Layu (tetes air naik), Pukul Piñata dan Hari Toga (konfeti jatuh), Lari Merah Putih (debu hangat melayang).
Petualangan 8-Bit (kanvas sendiri): berkas cahaya matahari berdenyut, kilau silang di matahari, kilau berkelip di rumput/tanah mengikuti gulir (pixel-adventure.tsx).

Berkas: components/surprise/scene-fx.ts (baru), scene-kit.tsx, scene-stage.tsx, pixel-adventure.tsx.
Status: hanya cek sintaks; BELUM dilihat di HP. Mohon cek apakah efek terasa terlalu ramai atau menutupi perahu.
Berhenti dan menunggu aba-aba pengguna.
