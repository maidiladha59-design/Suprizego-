# Revision 143 - Tahap 1 kualitas pixel: lapisan suasana beranimasi di semua game adegan (kumulatif dengan 140-142)
Basis: SuprizeGo-26.zip. ZIP ini berisi semua berkas yang berubah atau baru dari Revision 140 sampai 143. Ekstrak dan timpa ke proyek.

Acuan pengguna: tampilan game "Kapal Berlayar" (langit berpola titik, matahari berpendar, burung beranimasi, efek). Gradasi langit ber-dither sudah ada di kit (vgrad). Yang ditambahkan: suasana bergerak yang halus, dipasang sekali di components/surprise/scene-kit.tsx (SceneCanvas) sehingga berlaku untuk SEMUA game adegan tanpa mengubah kode tiap game:
- Siang/sore (otomatis, dibaca dari warna langit game): tiga burung piksel terbang menyeberang dengan sayap mengepak dan melayang naik-turun, muncul bergantian (jarak, arah, tinggi acak); kilau kecil berkelip.
- Malam: kunang-kunang berpendar melayang pelan dan bintang jatuh sesekali.
- Lapisan terpisah (kanvas transparan di atas game, tidak menerima sentuhan), tidak mengganggu permainan. Mati otomatis bila perangkat memakai "kurangi gerakan". Burung terbang di antara teks petunjuk atas dan papan kata bawah.
- Tombol volume tetap di baris keterangan (Revision 142), tidak menimpa gambar.

Status: hanya cek sintaks; BELUM dilihat di layar HP. Mohon cek apakah burung terlalu banyak/sedikit atau menutupi teks.
Tahap berikut (menunggu aba-aba): efek khusus per game (ombak, riak, kilau matahari, partikel hasil ketukan) dimulai dari game yang masih terasa polos.
