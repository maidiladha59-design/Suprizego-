# Revision 144 - Tahap 2 kualitas pixel: efek sentuhan di semua game adegan (kumulatif dengan 140-143)
Basis: SuprizeGo-26.zip. ZIP ini berisi semua berkas yang berubah atau baru dari Revision 140 sampai 144. Ekstrak dan timpa ke proyek.

Menambah lapisan suasana Revision 143 (components/surprise/scene-kit.tsx, satu berkas, berlaku untuk semua game adegan):
- Ketuk: riak cincin piksel mengembang dan memudar, ditambah tujuh percikan kilau (kuning, putih, merah muda, biru muda) yang terlontar lalu jatuh pelan.
- Geser jari: jejak kilau kecil mengikuti jari (maksimal sekitar 25 per detik).
- Tidak menyentuh logika game dan tidak menyerap sentuhan (hanya mendengarkan kanvas game). Mati bila perangkat memakai "kurangi gerakan".

Status: hanya cek sintaks; BELUM dilihat di layar HP. Mohon cek apakah percikan terasa terlalu ramai.
Belum: efek khusus per game (ombak, riak air, kilau matahari) bila masih ada game yang terasa polos; sebutkan nama game-nya.
