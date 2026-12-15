# SuprizeGo — Poin Diskusi (point.md)
Terakhir diperbarui: 15 Desember 2026 (Revisi 22)
Cara melanjutkan di akun lain: unggah file ini + zip proyek terbaru, lalu minta "lanjutkan".

## Proyek
- SuprizeGo (https://suprizego.vercel.app): web kejutan interaktif berbayar. Next.js, Tailwind v4, Supabase, Midtrans. Referensi proposigo.app, jangan identik.
- Paket: Dasar Rp5.000 (3 hari), Plus Rp10.000 (14 hari), Spesial Rp15.000 (90 hari). Tidak ada paket selamanya.

## Riwayat (ringkas)
- Revisi 1–5: tombol "Nggak", animasi dan warna, logo amplop, 4 game, kartu unduhan.
- Revisi 6: tanda tangan asli pembuat surat.
- Revisi 7–9: permainan jadi 14 jenis, ikon SVG sendiri (tanpa emoji Google), batas game 2/4/6.
- Revisi 10: notifikasi pop-up (toast). Revisi 11: email konfirmasi lewat Resend.

## Revisi 12 (15 Desember 2026)
- Banner oranye di bawah navbar: pengingat hari spesial terdekat + hitung mundur (sekarang Hari Ibu, 22 Des; berganti otomatis).
- Chat CS "CS SuprizeGo" tanpa AI/API: cocokkan kata kunci, singkatan/gaul, toleransi typo, tanya balik jika ragu, fallback ke email.
- File: lib/cs-bot.ts (baru), components/landing/cs-chat.tsx (baru), components/landing/announcement-bar.tsx (timpa). Paket: SuprizeGo-revisi-12.zip.
- Tambah topik/jawaban: edit daftar INTENTS dan SLANG di lib/cs-bot.ts.
- Status: pencocokan diuji dengan contoh pertanyaan; tampilan belum diuji di browser. Jalankan npm run typecheck, npm run lint, npm run dev.

## Catatan penting
- SuprizeGo-3.zip yang diunggah tampaknya belum berisi revisi 7–11. Cek apakah sudah dipasang. Revisi 12 tidak menimpa file revisi itu, kecuali bila announcement-bar.tsx pernah diubah sendiri.
- Teks jawaban chat mengikuti kode di zip tersebut (mis. "belum bisa diedit"); perbarui jika fitur berubah. Jumlah game dan harga otomatis mengikuti lib/plans.ts.

## Revisi 13 (15 Desember 2026)
- Permintaan: hadirkan semua fitur "segera hadir", hapus paket selamanya, hubungkan Midtrans (akun sudah ada).
- Abadi diganti Spesial (90 hari, Rp15.000; ID internal tetap "abadi" agar database tidak perlu migrasi). Coretan harga, "Hemat 25%", dan Papan Abadi dihapus. Batas game 2/4/6.
- File: lib/pricing.ts, lib/plans.ts, lib/cs-bot.ts, app/syarat/page.tsx (SuprizeGo-revisi-13.zip; pasang setelah revisi 12).
- Midtrans sudah ada di kode. Env Vercel: MIDTRANS_SERVER_KEY, NEXT_PUBLIC_MIDTRANS_CLIENT_KEY, MIDTRANS_IS_PRODUCTION, NEXT_PUBLIC_SITE_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Notification URL: https://suprizego.vercel.app/api/midtrans/notification
- BELUM: fitur segera hadir (link custom, edit ulang, Spotify, kapsul waktu, ucapan bareng, desain eksklusif). Menunggu zip terbaru (setelah revisi 11) agar revisi lama tidak tertimpa. Labelnya tetap "segera hadir".
- Sisa kecil: pesan error di lib/checkout-validation.ts masih menyebut "Plus dan Abadi". Order Abadi yang belum lunas saat deploy akan dapat 90 hari; halaman yang sudah aktif tetap selamanya.

## Status 15 Desember 2026
- Pengguna sudah memasang revisi 11, 12, dan 13. SuprizeGo-3.zip yang diunggah adalah versi SEBELUM perubahan itu.
- Menunggu zip proyek terbaru sebelum mengerjakan fitur "segera hadir" (mulai: link custom, edit ulang).

## Git (15 Desember 2026)
- "nothing to commit, working tree clean" + "up to date with origin/main": bukan error, tidak ada perubahan baru untuk di-commit. Peringatan LF/CRLF aman.

## Revisi 14 (15 Desember 2026), dari SuprizeGo-4.zip
- Susun Foto jadi Puzzle Kenangan (jigsaw 3x3, components/surprise/jigsaw-game.tsx). Balik kartu: animasi 3D + tembakan konfeti saat cocok.
- Layar kata terakhir setelah menjawab (teks otomatis, belum bisa ditulis pembuat). "Nggak" kini punya tombol Lanjut.
- Banner dirapikan; tombol di halaman kejutan diseragamkan.
- File: SuprizeGo-revisi-14.zip. Baru cek sintaks; jalankan npm run typecheck, lint, dev.
- Saran: teks halaman "Nggak" ("suatu saat kamu sadar") terkesan menekan.
- Belum: fitur "segera hadir".

## Antrean
- Uji revisi 7–11 di HP; setup Resend (RESEND_API_KEY, RESEND_FROM_EMAIL).
- Isi NEXT_PUBLIC_CONTACT_EMAIL di Vercel agar tombol email di chat muncul.
- Rapikan tabel harga, SEO + sitemap, dashboard pengirim, amplop per momen, email lain, draf tanda tangan, catat jawaban "Nggak", batasi jenis game per paket, teks FAQ 2/4/6.

## Revisi 15 (15 Desember 2026), dari SuprizeGo-4.zip
- Halaman "Nggak": teks diganti jadi "Makasih sudah jujur, pilihanmu aku hargai." (tidak menekan penerima). Baris bawah: "Makasih sudah mau membacanya sampai sini."
- Logo CS baru "Si Amplop" (components/landing/cs-avatar.tsx): amplop + headset, gradasi pink-oranye-kuning, titik online hijau. Dipakai di tombol chat, header, dan balasan CS.
- Bot CS (lib/cs-bot.ts) diperluas: ~30 topik baru (gratis/promo, pratinjau, tautan hilang/tidak terbuka, masa aktif habis, hapus, foto, voice note, tanda tangan, QR, link custom, kapsul waktu, ucapan bareng, desain eksklusif, fitur segera hadir, tiap momen, tema hari spesial, syarat, perangkat, robot/manusia, ganti paket, bukti bayar, saran momen). Kamus slang/singkatan ditambah ratusan kata (udh, blm, tp, bokap, doi, ttd, hbd, dll). Chip pertanyaan cepat jadi 8.
- Pesan error checkout: "Plus dan Abadi" jadi "Plus dan Spesial" (lib/checkout-validation.ts).
- Jawaban CS soal fitur "segera hadir" otomatis mengikuti lib/plans.ts.
- File: SuprizeGo-revisi-15.zip (timpa 5 file). Diuji lewat 21 contoh pertanyaan; belum jalankan typecheck/lint/dev (node_modules tidak ada di sandbox).
- Midtrans: kode sudah ada (app/api/checkout, app/api/midtrans/notification, docs/MIDTRANS.md). Tinggal isi env Vercel dan Notification URL; belum diuji transaksi nyata.
- BELUM: fitur "segera hadir" (link custom, edit ulang, Spotify, kapsul waktu, ucapan bareng, desain eksklusif). Usul urutan: link custom, edit ulang, Spotify, lalu sisanya.

## Revisi 16 (15 Desember 2026)
- Domain resmi sekarang https://suprizego.us.ci (subdomain gratis DNSHE). Semua fallback kode, README, MIDTRANS.md, kartu kenangan diganti dari suprizego.vercel.app. Env Vercel NEXT_PUBLIC_SITE_URL dan Notification URL Midtrans wajib diubah manual.
- Email notifikasi: pakai domain Resend yang sudah Verified (marketdilstore.cc.cd). Env: RESEND_API_KEY (Sending access, domain itu saja) dan RESEND_FROM_EMAIL = SuprizeGo <noreply@marketdilstore.cc.cd>.
- Musik bawaan dikeraskan (master 0.9 -> 2.2, pemutaran 0.85 -> 1, kompresor lebih rapat) di lib/music.ts.
- Kartu "Yang aku suka dari kamu": dua meriam konfeti kiri-kanan (components/surprise/card-cannon.tsx), tembakan tiap kartu dibuka, tembakan ganda saat kartu terakhir; kartu belum dibuka bergoyang pelan dan ada tanda "?". Hormati prefers-reduced-motion.
- Database: tetap Supabase yang sama; tiap fitur baru menambah satu file SQL migrasi kecil.
- BELUM: (1) enam fitur "segera hadir" (urutan: link custom, edit ulang, Spotify, kapsul waktu, ucapan bareng, desain eksklusif); (2) bahasa Inggris: lib/i18n.ts baru menerjemahkan navigasi/footer saja, seluruh landing, FAQ, harga, editor, dan halaman kejutan masih Indonesia, perlu diterjemahkan per bagian.
- Belum diuji di browser; jalankan npm run typecheck, lint, dev.

## Revisi 17 (15 Desember 2026)
- Popup: AmbientPopups dicopot dari app/page.tsx (tidak muncul berulang), toast dipindah ke ATAS layar (components/ui/toast.tsx + animasi di globals.css). Toast hanya muncul saat ada aksi klik.
- Suara (lib/sfx.ts, Web Audio, tanpa file): tap tiap klik tombol/game di pembaca, nada pesan masuk ala chat saat gelembung selesai "mengetik", win saat hasil game dilaporkan, yes/no saat menjawab.
- Layar jawaban (components/surprise/reaction-screens.tsx): Mau -> logo salting beranimasi + "{Pengirim} pasti senyum-senyum sekarang." -> Lanjut -> kartu kata terakhir "Untuk {penerima}" + "— {pengirim}". Nggak/tombol sebaliknya -> logo tenang + "Makasih sudah jujur..." -> Lanjut -> kata terakhir. Berlaku di semua momen.
- Link custom: lib/custom-slug.ts, app/api/checkout/route.ts (cek duplikat, 409), lib/surprise-pages.ts (pola slug), kolom di editor-workspace.tsx. Slug 4-30 karakter huruf kecil/angka/hubung.
- Bahasa Inggris: baru label chat (Continue/Keep reading/typing) dan layar reaksi/kata terakhir. BELUM: landing, FAQ, harga, editor, sisa halaman pembaca.
- Belum diuji di browser/typecheck (node_modules tidak ada). Teks kata terakhir bisa diisi pembuat: belum.

## Revisi 18 (15 Desember 2026)
- Bahasa Inggris halaman pembaca: kamus lib/reader-en.ts + fungsi t() di useLanguage() (components/i18n/language-provider.tsx). Teks tetap (tombol, amplop, pertanyaan bawaan, jawaban per momen, kartu kenangan, toast, musik, mode siang/malam, sapaan) diterjemahkan; tulisan pembuat tidak. Tambah kata baru: tambah pasangan di READER_EN lalu bungkus t("...").
- Kata terakhir bisa ditulis pembuat: kolom "Kata terakhir (opsional)" di editor, maks 500 karakter, disimpan di data halaman (closingNote, tanpa migrasi), tampil di kartu "Untuk {penerima} … — {pengirim}" setelah menjawab. Kosong = teks bawaan.
- BELUM diterjemahkan: landing, FAQ, harga, editor, demo hero, tema Hari Spesial (openingKicker/openingCopy), panel kontak. Usul urutan: landing+harga, FAQ, editor.
- Cek syntax saja; belum typecheck/lint/browser.

## Revisi 19 (15 Desember 2026)
- Terjemahan Inggris seluruh situs lewat PageTranslator (components/i18n/page-translator.tsx, dipasang di app/layout.tsx): saat bahasa English dipilih, teks tetap di halaman diganti dari kamus lib/site-en.ts (+ lib/reader-en.ts), termasuk placeholder/aria-label/alt/title; teks asli dikembalikan saat kembali ke Indonesia. Tidak mengubah komponen satu per satu. Tulisan pengguna tidak ikut berubah (tidak ada di kamus). Tambah terjemahan = tambah pasangan "teks Indonesia persis": "English" di SITE_EN; pola angka di SITE_EN_PATTERNS.
- Tercakup: landing (hero, fitur, langkah, momen, harga/paket, FAQ, CTA, banner, popup), demo hero, editor (label, bantuan, tombol), tema Hari Spesial (judul+salam), panel kontak.
- BELUM: lib/games.ts (soal/permainan ~170 teks), lib/special-day-guides.ts (~140), placeholder panjang & teks bawaan di lib/editor.ts, halaman syarat & privasi, chat CS (bot Bahasa Indonesia), jawaban FAQ yang memuat angka/dinamis. Teks yang tak ada di kamus tetap Indonesia.
- Catatan: kunci kamus harus sama persis dengan teks tampil (spasi dinormalisasi). Cek tampilan lewat mode English di browser lalu tambah yang terlewat.

## Revisi 20 (15 Desember 2026)
- Kamus tambahan lib/site-en-2.ts (dipakai PageTranslator): nama/deskripsi 14 permainan, seluruh panduan & contoh ucapan Hari Spesial, teks bawaan editor (tanggal, bubble bawaan, nama desain/tema, kartu alasan/janji), nama fitur paket, halaman Syarat & Privasi, opsi contoh, UI chat CS + pertanyaan cepat + jawaban topik utama, jawaban FAQ masa aktif (translateDynamic).
- Catatan chat CS: bot mencocokkan kata kunci Indonesia. Tombol pertanyaan cepat & jawabannya terjemah otomatis; ketikan bahasa Inggris belum dipahami bot (butuh sinonim Inggris di lib/cs-bot.ts).
- Isi bawaan yang masuk kolom isian (textarea/input value) tidak diterjemahkan (hanya placeholder/teks tampil). Surat/cerita contoh panjang (/contoh) per kalimat belum diterjemahkan.
- Sisa jawaban CS (topik minor) dan teks panjang di examples.ts masih Indonesia.

## Revisi 22 (15 Desember 2026), dari SuprizeGo-5.zip (posisi revisi 16)
- Membangun ulang revisi 17–19, plus kamus revisi 20 dan terjemahan isi kolom revisi 21. Paket: SuprizeGo-revisi-22.zip (timpa ke proyek).
- WAJIB: jalankan supabase/migrations/0004_custom_slug.sql di Supabase SQL Editor sebelum deploy, kalau tidak link custom ditolak database.
- Link custom hanya Plus dan Spesial (label di lib/plans.ts jadi "ready"). Menekan Bayar lagi dengan isian sama membuka pembayaran yang sama (selama halaman editor belum dimuat ulang). Order yang tidak lunas tetap menahan nama link.
- Kata terakhir: kolom editor, maks 500 karakter, closingNote.
- Cek sintaks lolos; belum npm run typecheck/lint/build dan belum diuji di browser.
- BELUM: sinonim Inggris bot CS, jawaban CS minor, contoh panjang /contoh (file sudah ada di SuprizeGo-5.zip).
- Catatan: tombol "Peluk aku" (wisuda) masuk ke layar tenang "Makasih sudah jujur", mungkin perlu teks sendiri.
