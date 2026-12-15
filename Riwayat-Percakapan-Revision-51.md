# Revision 51: ringkasan perubahan (15 Desember 2026)

1. **Chat Malam dihapus dari desain siang**: langkah `chatmalam` (halaman gelap setelah sapaan) dihapus dari alur, pembaca, dan gaya CSS-nya. Pilihan desain "Chat Malam" di editor tidak disentuh.
2. **Bingkai pink (amplop) menyatu, tanpa gulir di dalamnya**: sebelumnya demo beranda dan pratinjau editor dikunci setinggi 640px/740px dengan gulir per halaman. Sekarang tinggi hanya batas minimum; kalau isi tidak muat, bingkai dipanjangkan dan yang bergulir hanya halaman biasa (seperti proposigo.app). Berlaku di demo beranda, pratinjau editor, halaman pembaca, dan halaman amplop.

## File diubah
`lib/flow.ts`, `components/surprise/surprise-reader.tsx`, `components/surprise/reader-steps.tsx`, `app/globals.css` (blok Revisi 51 di paling bawah, plus aturan tinggi pratinjau)

## Catatan
- Revision 51 dibangun di atas SuprizeGo-11 + Revision-50.
- Belum dijalankan `npm run typecheck`, `lint`, atau `dev` di sini (tidak ada node_modules/jaringan). Tata letak diuji pada tiruan struktur dengan CSS asli: bingkai memanjang 640 -> 740px, tanpa gulir dalam.
- Terjemahan Inggris lama untuk teks Chat Malam di `lib/` tidak terpakai lagi (aman dibiarkan).
