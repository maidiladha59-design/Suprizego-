# Revision 116 (Tahap 1: beranda/galeri)
Basis: SuprizeGo-3.zip (Revision 115). ZIP ini hanya berisi berkas yang berubah: ekstrak dan timpa ke proyek.

## Yang berubah
- lib/gallery.ts: katalog baru 7/7/7/7/7/8 desain, tanpa game polos, mesin game tidak berulang dalam satu kategori.
- components/landing/design-art*.tsx (5 berkas baru): 43 thumbnail vektor halus, satu per desain.
- components/landing/design-gallery.tsx: kartu geser ke samping, bagian lipat "Desain klasik (lama)".
- components/editor/game-picker.tsx: pakai thumbnail baru.
- point.md: ditambah bagian Revision 116.

## Pemeriksaan
- tsc berkas baru lolos (tipe React tiruan, tanpa node_modules). 43 SVG valid XML. BELUM dilihat di layar dan belum di-build penuh.

## Cek setelah deploy
Beranda di HP: 2 kartu terlihat, geser mulus, thumbnail tiap kartu berbeda, tab 6 kategori, Demo dan Bikin jalan, bagian lipat klasik, pemilih desain di editor.

## Catatan
- Beberapa thumbnail (mis. Loker, Mangkuk Emas) lebih detail daripada game di dalamnya, karena mesin game baru dibuat di tahap 2.
- components/landing/card-scene.tsx tidak terpakai lagi (boleh dihapus).
- Teks baru belum diterjemahkan ke English.
