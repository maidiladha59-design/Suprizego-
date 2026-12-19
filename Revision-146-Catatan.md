# Revision 146 - suara khas tiap game (gabungan Revision 145 + 146)
Basis: SuprizeGo-21.zip. ZIP ini menggabungkan semua perubahan di percakapan ini (Revision 145 efek visual + Revision 146 suara). Ekstrak dan timpa ke proyek.

Suara latar (lib/scene-ambience.ts, Web Audio, tanpa berkas audio), mulai saat game dimainkan dan berhenti saat selesai:
- Laut (Mercusuar): ombak mengalun, camar, lonceng pelampung.
- Sungai (Jembatan Damai): aliran air, burung, plop.
- Kail (Perahu Kertas): desing tali dilempar, klik penggulung, plop air, burung.
- Taman/Piknik/Rumah/Petualangan: angin dan burung (jadi jangkrik bila malam).
- Bendera: angin, kibaran kain, burung.
- Hujan (Payung, Hujan Reda, Hujan Hati): hujan dan guntur jauh.
- Siram Bunga: air mengalir pelan dan tetes air.
- Malam (Lampion, Lentera, Teleskop, Bintang, Jendela, Kotak Pos, Surat): jangkrik dan burung hantu.
- Dalam ruangan (Loker, Brankas, Lemari, Perpus, Toples dll): detak jam dan denting.
- Gua (Labirin): tetes air dan burung hantu. Gali Harta: angin dan cangkul. Kelereng: klak kelereng. Salju: angin dan kotak musik. Kereta/Halte: ketak rel dan bel. Roket: bunyi radio. Pesta/Piñata/Kado: letupan dan denting. Wisuda/Toga/Gerbang: lonceng dan burung. Bianglala/Balon: angin, denting, burung.
- Tombol suara (mute) ikut mematikan suara latar secara langsung. Volume dibuat kecil agar tidak menutupi efek game.

Berkas: lib/scene-ambience.ts (baru), components/surprise/scene-fx.ts (baru), scene-kit.tsx, scene-stage.tsx, pixel-adventure.tsx, pixel-game.tsx, Revision-145-Catatan.md, Revision-146-Catatan.md.
Status: sintaks dan tipe lib/scene-ambience.ts bersih; BELUM didengar di HP. Mohon cek volume dan apakah ada suara yang mengganggu.
Berhenti dan menunggu aba-aba pengguna.
