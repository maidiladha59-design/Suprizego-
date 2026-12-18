# Revision 115
Basis: SuprizeGo-2.zip (Revision 114). ZIP penuh, ekstrak dan timpa proyek.

## Yang berubah
- Demo game: modal jadi layar penuh dengan header ringkas; adegan selalu muat utuh tanpa digulir (container query, app/globals.css `.sg-fit`).
- Kolom khusus (disimpan di data halaman Vercel Blob, tanpa migrasi): `vaultCode` (kode brankas 3 angka, bawaan 143, tampil di kertas brankas), `anonymous` (kirim anonim / Si Pemalu), tanggal kenal memakai kolom tanggal yang sudah ada.
- Anonim: nama dan tanda tangan tidak dikirim ke browser penerima. Terbuka bila tebakan benar (3 kesempatan, hitungan salah disimpan di server: `lib/anon-reveal.ts`, `/api/reveal`) atau penerima menjawab "ya". Tombol "Tebak pengirim" di header pembaca.
- Editor game bergaya contoh: 4 langkah (Untuk siapa, Cerita & surat, Foto & tampilan, Paket & selesai). Pemilih desain berupa kartu bergambar per momen (`components/editor/game-picker.tsx`). Bug lama diperbaiki: Foto, Musik, Surat, dan Hari Spesial sebelumnya tampil di semua langkah.
- Game beda tiap tema (`lib/scene-skins.ts`, `components/surprise/scene-scenery.ts`): labirin, benda jatuh, kartu, letak harta, langit, hiasan latar, cuaca (hujan untuk Minta Maaf), maskot, dan cerita/catatan/tahap rahasia per momen (`lib/scene-story.ts`: pita kado, gulungan ijazah, dst.).
- Halaman edit paska bayar: kode brankas dan anonim bisa diubah.

## Pemeriksaan
- tsc: tidak ada galat baru dibanding baseline. Smoke test 40 kombinasi game x tema berjalan, 8 labirin terbukti bisa diselesaikan.
- BELUM di-build penuh dan belum dicoba di HP.
## Cek setelah deploy
Demo tiap game (tanpa gulir), brankas dengan kode sendiri, alur anonim (tebak, jawab), wizard editor 4 langkah, ganti game di langkah 1.
## Belum
Terjemahan English untuk teks baru; halaman demo terpisah (modal layar penuh sudah dipakai).
