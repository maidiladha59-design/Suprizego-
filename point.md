# SuprizeGo — Poin Diskusi (point.md)
Terakhir diperbarui: 15 Desember 2026 (Revisi 28)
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

## Riwayat sesi 15 Desember 2026 (Revisi 23–28)

### Revisi 23: suara dan penyimpanan
- Permintaan: pakai Vercel Blob, suara klik amplop, suara game yang berbeda-beda, hadirkan fitur "segera hadir".
- Suara amplop dan suara klik 10 permainan tambahan.
- Foto, voice note, dan tanda tangan ke Blob private. Pemutar Spotify di layar akhir (Plus/Spesial).

### Pemasangan
- Blob store `suprizego-media` dibuat: Private, Singapore (sin1).
- Folder proyek: C:\Users\User\Documents\SuprizeGo (Windows, CMD).
- `npm install @vercel/blob` sudah berhasil.
- `SuprizeGo-perbaikan-build.zip` diekstrak; isinya tidak diketahui di sesi ini.
- npm melaporkan 6 celah (1 low, 4 high, 1 critical). Belum dicek. Jangan `npm audit fix --force`.

### Revisi 24: banner dan kecepatan
- Banner oranye tidak lagi berganti tulisan saat dimuat.
- Chat CS dan kamus Inggris dimuat belakangan.

### Revisi 25: tampilan untuk pelanggan
- Label "segera hadir" disembunyikan dari harga dan syarat.
- Pesan teknis diganti bahasa pelanggan.
- Logo dibuat simetris.

### Revisi 26: fitur baru
- Kapsul waktu (Dasar maks. 30 hari, lainnya 90).
- Ucapan bareng lewat `/p/<link>/tulis` (10/50/100), tanpa moderasi.
- Desain "Edisi Spesial" untuk paket Spesial.

### Revisi 27: tanpa Supabase
- Pengguna TIDAK memakai Supabase. Catatan lama soal Supabase dan SQL migrasi sudah tidak berlaku.
- Halaman, pesanan, dan ucapan disimpan di Vercel Blob (lib/supabase/server.ts, nama lama dipertahankan).
- Batas gratis Blob: 2.000 operasi tulis/daftar per bulan.

### Revisi 28: alur amplop
- Amplop digambar ulang (segel lilin, bayangan lembut), animasi lebih halus, tata letak dirapikan.
- File terbaru: SuprizeGo-revisi-28.zip (mencakup revisi 23–28).

## Status dan belum selesai
- Revisi 28 belum dikonfirmasi terpasang.
- Revisi 23–28 baru dicek sintaks: belum `npm run build`, belum diuji di browser.
- Belum dibuat: edit ulang halaman.
- Env Vercel wajib: MIDTRANS_SERVER_KEY, NEXT_PUBLIC_MIDTRANS_CLIENT_KEY, MIDTRANS_IS_PRODUCTION, NEXT_PUBLIC_SITE_URL, Blob store terhubung.
- Langkah berikut: pasang revisi 28, `npm run build`, push, tes pembayaran sandbox, kirim tangkapan layar amplop.

## Revisi 29 (15 Desember 2026), dari SuprizeGo-6.zip
- Layar pertanyaan (QuestionStep): tombol "Mau, dong!" dan "Nggak" kini sama persis ukurannya (tinggi 59px, border 4, bayangan 6px). Logo diganti PartyLogo mode "love": mata hati berdetak, bergoyang, hati naik terus.
- Layar jawaban "pasti senyum-senyum": logo PartyLogo mode "party" (joget, cincin disko, ledakan konfeti berkala, kilau, not musik), kartu kenyal, kata-kata bergelombang, dua hati berdetak di sudut kartu, tombol Lanjut berkilau. Jawaban "Nggak": mode "calm" (melayang pelan, dua hati lembut).
- Demo di landing (demo-question-screen.tsx) ikut memakai PartyLogo.
- Amplop pembuka lebih cepat: retak 450 -> 300 ms, buka 1050 -> 720 ms, kartu keluar ~480 ms, melayang 5 s -> 3,2 s.
- File: components/ui/party-logo.tsx (baru), components/Logo.tsx (prop love), app/globals.css (animasi di bagian akhir), opening-envelope.tsx, surprise-reader.tsx, reaction-screens.tsx, demo-question-screen.tsx. Paket: SuprizeGo-revisi-29.zip.
- Semua animasi mati otomatis bila perangkat meminta gerak dikurangi. Cek sintaks saja; belum typecheck/lint/browser (node_modules tidak ada di sandbox).

## Revisi 30 (15 Desember 2026)
- Perbaikan build revisi 29: party-logo.tsx (warna konfeti bisa undefined, nilai kosong di vars()).
- Logo baru (components/Logo.tsx): amplop dengan tutup terbuka pink, hati kejutan menyembul, dua kilau kuning dan satu titik biru. Wajah (senyum, kaget, kedip, nakal, mata hati) tetap sama. Tampil di header, favicon, OG image, demo, dan semua layar karena semua memakai komponen Logo.
- Animasi baru di globals.css bagian akhir: hati naik-turun pelan, kilau berkedip (hanya logo animated, mati saat reduced motion).
- Demo jawaban (demo-question-screen.tsx) kini memakai Logo yang sama, bukan gambar terpisah.
- Paket: SuprizeGo-revisi-30.zip (berisi revisi 29 + 30, timpa ke proyek). Belum diuji di browser; cek npm run build.

## Revisi 31 (15 Desember 2026)
- Lambang merek profesional: Logo punya prop `mark` (amplop tutup terbuka pink + hati menyembul, tanpa wajah/kilau, statis). Dipakai di Brand (header/footer), favicon (app/icon.tsx), OG image, header editor.
- Maskot berwajah (versi revisi 30) tetap dipakai di layar kejutan, demo, dan CTA band.
- File: components/Logo.tsx, components/brand.tsx, app/icon.tsx, app/opengraph-image.tsx, components/editor/editor-workspace.tsx. Paket: SuprizeGo-revisi-31.zip (kumulatif).

## Revisi 32 (15 Desember 2026)
- Logo diganti total: desain B "Melesat/Go" warna hijau (amplop hijau miring, garis kecepatan, kilau kuning, tutup pink). Tanpa kotak lime lagi.
- Logo prop `mark` = lambang bersih dengan segel hati (header, favicon, OG, editor). Default = maskot berwajah (tutup dangkal + hati) untuk layar kejutan, demo, CTA.
- Cincin disko PartyLogo kini bulat (globals.css). Pivot tutup amplop diperbarui (transform-origin 32px 15px).
- Paket: SuprizeGo-revisi-32.zip (kumulatif).

## Revisi 33 (15 Desember 2026)
- Teks tertutup warna: kotak berlatar terang di halaman kejutan kini selalu berteks gelap (tema Lebaran, Halloween, Tahun Baru, Pahlawan, mode malam). Garis putus di kartu pertanyaan terlihat di mode malam.
- Amplop: bayangan hitam kembali di siang hari (cahaya kuning hanya mode malam). Layar amplop bisa digulir bila nama panjang.
- Paket Hemat: daftar fitur dobel dirapikan.
- Papan Abadi (/papan): paket Spesial dan Hemat. Pengirim isi kutipan (maks 160) di editor, penerima menyetujui di bawah halaman kejutan. Disimpan di Blob db/papan/, tanpa nama/foto. Belum ada moderasi: hapus file di Vercel Blob bila perlu.
- Belum: npm run build dan uji browser.
- Revisi 34: halaman pembaca (/p, /contoh) kini lebar penuh (maks 440px) dan tinggi mengikuti isi, tanpa gulir dalam kotak; amplop lebih besar. Pratinjau editor tetap ukuran HP tetap.
- Revisi 35: navbar baru (menu tautan + tombol menu di HP), footer 4 kolom (kolom INFORMASI berisi Papan Abadi, Syarat, Privasi, Hubungi kami), Syarat & Privasi diperluas (daftar isi, 17 pasal/15 pasal), halaman /papan dilengkapi (filter, cara masuk, aturan, FAQ). Dokumen hukum perlu ditinjau ahli hukum sebelum dipakai resmi.
- Revisi 36: gelembung chat awal satu warna hijau tua (#166534), teks krem.

## Revisi 43 (15 Desember 2026, diperbarui di revisi 44)
- Kartu pembaca tidak terpotong (kotak gulir dilebarkan sampai tepi bingkai). Bingkai pembaca sama tinggi di semua langkah (tinggi layar dikurangi navbar). Halaman terakhir dipadatkan, muat tanpa gulir.
- Navbar halaman /buat/[momen] kini memakai SiteHeader seperti halaman lain.
- Warna gelembung chat awal dan cerita mengikuti hari spesial (variabel --day-bubble di globals.css).
- Footer paling bawah dirapikan (copyright 2 baris + ikon hati, tombol bahasa sama lebar).
- File: app/globals.css, app/buat/[momen]/page.tsx, components/site/site-footer.tsx, point.md. Belum diuji di browser; jalankan npm run build.
- Catatan: "Papan Abadi" masih ada di navbar/footer; belum dihapus.

## Revisi 44 (15 Desember 2026)
- Balik kartu ("Yang aku suka dari kamu"): kartu muncul satu per satu; kartu berikutnya tampil setelah kartu sebelumnya dibalik (components/surprise/reader-steps.tsx, ReasonsStep), otomatis menggulir ke kartu baru.
- Bingkai pembaca dibuat lebih tinggi/vertikal (min-height max(700px, 100svh - 5.5rem)) dan ikut memanjang bila isi lebih panjang, jadi bagian bawah tidak terpotong (menggantikan tinggi tetap di revisi 43). Pratinjau editor (embedded, 640px) tidak diubah.
- File: app/globals.css, components/surprise/reader-steps.tsx, point.md.

## Revisi 45 (15 Desember 2026)
- Pratinjau editor dibuat lebih tinggi: 740px di HP, di desktop menyesuaikan tinggi layar (min 640px, maks 740px). Kelas sg-preview-phone di PreviewPhone (editor-workspace.tsx) + aturan di akhir globals.css. Demo beranda tidak berubah.
- File: app/globals.css, components/editor/editor-workspace.tsx, point.md.

## Revisi 46 (15 Desember 2026)
- Kontak pengelola: Muhammad Aidil Adha, maidiladha59@gmail.com (lib/contact.ts, jadi bawaan bila env NEXT_PUBLIC_CONTACT_EMAIL kosong; env tetap menimpa). Tampil di footer (kolom Informasi), Syarat, Privasi; tombol email di chat CS dan kontak melayang di demo kini aktif otomatis.
- File: lib/contact.ts, components/site/site-footer.tsx, app/syarat/page.tsx, app/privasi/page.tsx, point.md.

## Revisi 47 (15 Desember 2026)
- Tombol kontak melayang (DemoFloatingContact di beranda, ReaderContact di halaman kejutan) dicopot karena menimpa tombol chat CS. Kontak pengelola ada di footer (kolom Informasi), Syarat, Privasi, dan tombol email di chat CS. File reader-contact.tsx dan demo-floating-contact.tsx masih ada, tidak dipakai.
- File: components/landing/hero-demo.tsx, components/surprise/surprise-reader.tsx, point.md.

## Revisi 48 (15 Desember 2026)
- Halaman biasa (bikin dan contoh, semua momen): warna amplop dan kolom chat awal/cerita mengikuti warna desain terpilih (chip + titik desain), lewat variabel --special-accent, --special-accent-soft, --day-bubble di surprise-reader.tsx dan aturan [data-colored] di globals.css. Hari spesial tetap memakai warna hari spesialnya.
- File: components/surprise/surprise-reader.tsx, app/globals.css, point.md.

## Revisi 49 (15 Desember 2026), dari SuprizeGo-10.zip
- Chat CS (Si Amplop) ditulis ulang: lebih paham bahasa gaul/singkatan/typo, jawaban beremoji dengan banyak variasi, ada candaan, jokes, tebak-tebakan, pantun, gombalan, balasan "ngedate", curhat/patah hati, salam, dan pesan peduli bila ada tanda bahaya (arah ke 112).
- Jawaban produk disamakan dengan isi zip: paket Dasar/Plus/Spesial/Hemat, link custom, kapsul waktu, ucapan bareng, Spotify, Papan Abadi, desain eksklusif sudah siap; hanya "edit ulang" yang masih segera hadir. Tema hari spesial (17 hari) dijawab dinamis sesuai tanggal.
- Pertanyaan lanjutan ("jokes lagi") diingat lewat lastIntent; satu pesan berisi dua pertanyaan dijawab keduanya; sapaan di awal dibalas.
- File: lib/cs-bot.ts (mesin + topik produk), lib/cs-chat-intents.ts (obrolan), lib/cs-slang.ts (kamus), lib/cs-types.ts (tipe, tombol cepat), components/landing/cs-chat.tsx (konteks, jeda mengetik, tombol seru).
- Diuji: tsc strict lolos untuk lib/cs-*, 86 judul topik kembali ke topiknya, ratusan kalimat gaul, 2000 input acak tanpa error. Belum npm run build/lint dan belum dicoba di browser.
- Catatan: jawaban baru berbahasa Indonesia; mode English belum menerjemahkan jawaban baru (kamus di lib/site-en-2.ts perlu ditambah). Tambah topik/kata: edit PRODUCT_INTENTS (cs-bot.ts), CHAT_INTENTS (cs-chat-intents.ts), atau GROUPS (cs-slang.ts).
