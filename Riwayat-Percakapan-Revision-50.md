# Revision 50: ringkasan perubahan (15 Desember 2026)

1. **Efek amplop dipulihkan**: animasi buka amplop kini berbasis keyframe (tutup menguncup, tutup terbuka, surat naik, percikan), tidak lagi bergantung transisi yang bisa tertimpa. Saat "kurangi gerak" aktif, amplop tidak dilewati lagi, tetapi tampil terbuka sebentar.
2. **Warna harmonis**: lima palet tetap (jeruk, permen, lime, langit, mentega) dengan tutup selalu krem dan kontur hitam. Warna dipilih agar tidak sama dengan latar layar. Hari Spesial tetap memakai warna tema.
3. **Variasi desain**: klasik, pita, surat (garis pos + segel bintang), polkadot. Pilihan tetap per halaman (berdasarkan nama penerima, momen, dan hari spesial).
4. **Satu halaman amplop**: `EnvelopePage` baru dipakai pembaca, pratinjau editor, dan layar demo (`DemoCoverScreen`).
5. **Chat Malam dipisah dari amplop**: amplop selalu tampil siang (cahaya malam di amplop dihapus). Langkah baru `chatmalam` (halaman gelap) muncul setelah sapaan pada desain siang. Sistem pergantian bergilir ada di `lib/flow.ts` (`getStepMode`): amplop siang, Chat Malam gelap, halaman lain mengikuti mode pilihan. Tombol siang/malam disembunyikan di amplop dan Chat Malam.
6. **Halaman Customer Service**: `/bantuan` (baru). Tombol Chat CS mengarah ke sana; tombol disembunyikan di halaman itu.
7. **Animasi perpindahan halaman**: 600 ms pegas menjadi 240 ms ease-out, gelembung 300 ms, transisi warna layar 300 ms.

## File
Baru: `components/ui/envelope-page.tsx`, `app/bantuan/page.tsx`
Diubah: `components/ui/opening-envelope.tsx`, `components/landing/demo/demo-cover-screen.tsx`, `components/landing/cs-chat.tsx`, `components/surprise/surprise-reader.tsx`, `components/surprise/reader-steps.tsx`, `lib/flow.ts`, `app/globals.css` (blok Revisi 50 di paling bawah)

## Catatan
- Belum dijalankan typecheck/lint/browser (sesuai permintaan hemat); jalankan `npm run typecheck`, `npm run lint`, `npm run dev`.
- Terjemahan Inggris untuk teks baru Chat Malam belum ditambahkan (jatuh kembali ke bahasa Indonesia).
