# Revision 53b: perbaikan build (ekspor pickEnvelope dipulihkan) + amplop utuh, cahaya, suara

Timpa berkas berikut (struktur folder sama dengan proyek):
- components/ui/opening-envelope.tsx
- components/ui/envelope-art.tsx
- lib/sfx.ts
- lib/music.ts
- app/globals.css (sudah Revision-51 + blok Revisi 52 di paling bawah)

## Amplop
- Garis lipatan dan "kantong depan" bergaris hitam dihapus. Sekarang satu bentuk utuh, hanya tepi luar yang berbingkai hitam.
- Tutup amplop dibedakan lewat warna terang dan bayangan lembut, bukan garis. Bagian dalam amplop gelap, jadi tidak ada lubang saat dibuka.
- Cahaya berwarna (glow, sinar berputar, kilau menyapu) mengikuti warna desain atau hari spesial.
- Bayangan 3D dan tepi selalu #111 (hitam), termasuk mode malam.

## Suara
- Efek suara ~3x lebih keras, ada pembatas supaya tidak pecah. Amplop kini punya suara sendiri (debam, desis kertas, denting naik).
- Musik bawaan lebih keras (master 2.2 -> 3.4, plus penguat dan pembatas).
- Musik unggahan user (mp3) tetap volume 100% milik pemutar HP.

Belum dijalankan typecheck/dev penuh di sini (tidak ada node_modules).

## Perbaikan build (Revision 53b)
Build Vercel gagal karena components/ui/envelope-page.tsx (ada di repo, tidak ada di zip) meng-import
pickEnvelope, EnvelopePalette, EnvelopeVariant dari opening-envelope.tsx. Ketiganya kini diekspor lagi.
Catatan: isi pickEnvelope di sini adalah versi pengganti (4 palet, dipilih dari benih teks). Kalau
envelope-page.tsx memakai bentuk lain, kirim berkas itu supaya disesuaikan.
