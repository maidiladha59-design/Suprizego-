# Revision 142 - tombol volume tidak menimpa adegan game (kumulatif dengan 140 dan 141)
Basis: SuprizeGo-26.zip. ZIP ini berisi semua berkas yang berubah atau baru dari Revision 140 sampai 142. Ekstrak dan timpa ke proyek.

- Tombol volume (bulat 44px) sebelumnya melayang di pojok kanan atas kanvas sehingga menimpa teks petunjuk (banyak game memakai teks lebar di baris atas), bulan, dan benda di sudut. Kini tombol dipindah keluar kanvas: berada di baris teks keterangan di bawah game, di kanan teks (40px). Berlaku untuk semua game adegan (satu perubahan di components/surprise/scene-stage.tsx). Game klasik (pixel-game.tsx) tidak diubah.
- Loker Rahasia: kertas "KODE" digeser ke kiri agar tidak bertabrakan dengan telinga kucing di atas loker (scene-games-20.tsx).
- Status: hanya cek sintaks; belum dilihat di layar HP. Mohon cek tombol volume di beberapa game.
