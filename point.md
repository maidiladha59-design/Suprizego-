# Poin Diskusi SuprizeGo (lanjutan)
Terakhir diperbarui: 18 Desember 2026

## Konteks
- SuprizeGo: web kejutan digital (Next.js 16 + Tailwind 4, Vercel), domain suprizego.us.ci, repo lokal C:\Users\User\Documents\Suprize...
- Riwayat Revision 52-60 ada di Riwayat-Percakapan-Revision-60.md; Revision 66-69 ada di Riwayat-Percakapan-Revision-69.md. Basis pekerjaan ini: SuprizeGo-13.zip.
- Preferensi: semua poin diskusi dicatat di point.md.

## Revision 61
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Banner "Hari Ibu X hari lagi" jadi oranye seperti Imlek | Warna #ff6a3d (warna tema Imlek) | components/landing/announcement-bar.tsx |
| Chat CS tertutup saat mengetik | Tinggi chat mengikuti area layar di atas keyboard; saat sempit, chip pertanyaan dan catatan disembunyikan | components/landing/cs-chat.tsx |
| Gambar share link sesuai dashboard dan lebih menarik | Latar lime bergaris, judul seperti beranda, ajakan + alamat web | app/opengraph-image.tsx, assets/ArchivoBlack-Regular.ttf |
| Kata ajakan + link saat share ke Story IG/WA | Ajakan di gambar kartu Story, teks share, pesan WA; alamat web disalin otomatis | lib/memory-card.ts, components/surprise/surprise-reader.tsx, components/editor/payment-result-view.tsx, app/layout.tsx |

## Revision 62
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Garis bayangan Chat Malam jadi putih | Gelembung, tombol, kotak di layar malam bergaris dan berbayang putih; kartu pilihan Chat Malam bergaris putih | app/globals.css, surprise-reader.tsx, editor-workspace.tsx |
| Pilihan desain bermotif | Kartu desain bermotif + pilihan "Pola latar" (Otomatis, Bola-bola, Sinar, Garis miring, Kotak, Bintang, Hati), tersimpan di halaman | lib/motifs.ts, types.ts, checkout.ts, checkout-validation.ts, surprise-pages.ts, api/checkout/route.ts, editor-workspace.tsx |

## Revision 63
Build Vercel Revision 62 gagal: `motif` belum ada di tipe SurprisePage. Diperbaiki di lib/types.ts.

## Revision 64
Chat CS: saat jawaban muncul, tampilan berhenti di pertanyaan user sehingga awal jawaban terbaca (components/landing/cs-chat.tsx).

## Revision 65
Tambah 35 pola latar (total 42 pilihan), daftar bisa digulir, label dirapikan. Berkas: lib/motifs.ts, app/globals.css, editor-workspace.tsx.

## Revision 66
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Kartu balik di Chat Siang ikut bergaris bayangan seperti Chat Malam | Kartu di mode siang diberi bayangan hitam 4px; ruang gulir kartu dilebarkan agar bayangan tidak terpotong | app/globals.css, components/surprise/reader-steps.tsx |
| Benefit paket Hemat 30k ditambah, tiap paket beda tingkat | Batas foto: Dasar 8, Plus 10, Spesial 12, Hemat 15. Ucapan bareng Hemat 200 teman. Kapsul waktu Hemat sampai 180 hari. Batas ini berlaku di server (bukan teks saja) | lib/plans.ts, lib/checkout-validation.ts, lib/wishes.ts, lib/cs-bot.ts, lib/site-en.ts |

### Keputusan ukuran foto (Revision 66)
- Dipilih: hasil foto tersimpan maks 1 MB lewat kompresi otomatis di browser (target sekitar 300 KB, sisi terpanjang 1600 px). Batas foto asli tetap 10 MB. Tidak ada perubahan kode.

## Revision 66 (lanjutan: Kontak Admin)
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| "Pengelola" di footer diganti tombol Kontak Admin; saat diklik baru muncul nama dan email, plus kata-kata beranimasi berulang dan maskot | Tombol lime "Kontak Admin" membuka kartu: maskot Si Amplop (naik-turun berulang, hati melayang), nama pengelola, kalimat ajakan yang tiap katanya melompat bergantian terus-menerus, dan email (mailto). Animasi mati otomatis bila perangkat memakai "kurangi gerakan" | components/site/site-footer.tsx, app/globals.css |

## Revision 67
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Garis bayangan di dasbor utama kepotong sedikit | Bingkai demo di beranda dipersempit sedikit di HP (sisa 22px tiap sisi) agar bayangan 10px tidak terpotong tepi layar; kotak "Biarkan linknya bercerita" diberi jarak kanan 8px agar bayangannya utuh; area gulir amplop diberi ruang bawah dan samping kecil agar bayangan amplop tidak terpotong | components/surprise/surprise-reader.tsx, components/landing/hero.tsx, components/ui/envelope-page.tsx |

## Revision 68
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Tulisan SUPRIZEGO di navbar lebih tebal, bergaya cat tumpah/mengalir | Huruf ditebalkan (outline 0.04em) dan sedikit diperbesar, tepi dibuat kasar seperti dicat tangan (filter SVG), 7 tetesan cat di bawah huruf S, U, I, Z, E, G, O yang memanjang-memendek berulang (mati bila "kurangi gerakan"). Berlaku juga di footer karena memakai komponen Brand yang sama | components/brand.tsx, app/globals.css |
| Logo web di hasil pencarian/tab diperbagus warnanya | Ikon baru: latar lime penuh, amplop pink besar bertutup krem, segel kuning, garis hitam tebal supaya jelas di ukuran kecil. Ditambah ikon layar utama iPhone (apple-icon). Gambar share (opengraph) tidak diubah | lib/og-mark.tsx, app/icon.tsx, app/apple-icon.tsx |

## Revision 69
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Maskot chat CS beranimasi dan ada keterangan Online | Maskot Si Amplop bergoyang pelan, mata berkedip, hati berdenyut, titik hijau online berdenyut (di header chat dan tombol CS mengambang). Header chat kini menulis "● Online · balasan otomatis" dengan titik hijau berdenyut. Animasi mati bila "kurangi gerakan" | components/landing/cs-avatar.tsx, components/landing/cs-chat.tsx, app/globals.css, lib/site-en.ts |

## Revision 70
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Chat Malam: garis bayangan maskot amplop (Hai, Sekar!) jadi putih | Bayangan keras dan garis kecepatan maskot putih saat mode malam. Sempat dibatalkan, lalu DIPULIHKAN di Revision 71 atas permintaan pengguna (hasilnya bagus, tetap dipakai) | components/Logo.tsx, app/globals.css |
| Bagikan tautan lewat QR/barcode | Ternyata QR sudah ada di halaman setelah bayar (/selesai). Ditingkatkan jadi "Bagikan lewat QR": kartu QR siap kirim (gambar 1080x1350, latar lime), tombol Bagikan kartu QR (menu share HP), Unduh kartu QR, dan Unduh QR polos. Memakai paket qrcode yang sudah ada | components/editor/qr-share-card.tsx (baru), components/editor/payment-result-view.tsx |
| Tambah pilihan warna amplop, banyak warna | 30 pilihan (Otomatis + 29 warna) di editor, bagian desain, tiap pilihan menampilkan contoh amplop mini. Tersimpan di data halaman (tanpa perubahan database), dipakai pada amplop yang diketuk penerima. Hari Spesial tetap memakai warna tema | lib/envelope-colors.ts (baru), lib/types.ts, lib/checkout.ts, lib/checkout-validation.ts, lib/surprise-pages.ts, app/api/checkout/route.ts, components/editor/editor-workspace.tsx, components/surprise/surprise-reader.tsx |

## Revision 71
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Chat Malam: garis bayangan bingkai luar (persegi 4 sisi) tidak tampak, sedangkan siang tampak | Bukan perubahan maskot (itu tetap dipakai); ini bingkai luar yang dimaksud. Bingkai luar saat malam kini bergaris putih 6px dan bayangan hitam 10px berpinggir putih, sehingga terpisah dari layar hitam dan terlihat di latar lime | app/globals.css, components/Logo.tsx |

## Revision 72
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Tombol Lanjut/Continue di halaman foto tertimpa/tertutup sedikit | Penyebab: tombol bukan flex, jadi panah (ikon) turun ke baris kedua dan keluar dari tinggi tombol 42px, sehingga tulisan terpotong. Tombol "Foto lain" dan "Lanjut" kini inline-flex rata tengah dengan jarak 8px antara teks dan panah | components/editor/photo-reader.tsx |

## Revision 73
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Chat Malam: garis bayangan gambar kenangan (kartu kenangan) tidak tampak, ubah putih | Kartu kenangan kini bergaris putih dan bayangan putih 6px saat malam. Sekalian: tombol "Bikin juga buat dia" (tautan) ikut bergaris dan berbayang putih; tombol bergaya tautan ("Hapus tanda tangan", "Ulangi dari awal") tidak lagi dikotaki sehingga tulisannya tidak menempel ke garis | components/surprise/surprise-reader.tsx, components/surprise/signature-pad.tsx, app/globals.css |

## Revision 74
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Gambar share link (WhatsApp dll) dibagusin: ada warna lain dan maskot | Desain baru 1200x630: maskot Si Amplop berwajah (mata mengedip) besar di atas panggung lingkaran kuning, hati pink dan bintang melayang, stiker oranye "ADA KEJUTAN BUAT KAMU!", confetti warna-warni (pink, kuning, biru langit, oranye), "BERCERITA." berwarna pink, tombol hitam berbayangan oranye. Tulisan utama tetap sama | app/opengraph-image.tsx, lib/og-mark.tsx |

## Revision 75
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Tombol Lanjut di halaman foto tertutup sedikit | Penyebab: tumpukan kartu foto (miring, z-index 10) menimpa bagian atas tombol. Wadah tombol kini relative z-20 dan jaraknya ditambah (mt-9) | components/editor/photo-reader.tsx |
| Chat Malam: garis bayangan maskot putih | Aturan putih diperkuat (!important, berlaku untuk data-mode night maupun data-night) dan disertakan lagi bersama Logo.tsx supaya pasti ikut tertimpa | app/globals.css, components/Logo.tsx |

## Revision 76
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Fitur edit setelah bayar; terkunci jika sudah dibuka penerima | Paket Plus, Spesial, Hemat punya tautan edit rahasia (HMAC dari id halaman, tanpa kolom database baru) yang tampil di halaman "Kejutanmu siap". Halaman edit /edit/[slug]?k=token mengubah: nama, tanggal, pertanyaan, kartu cerita, kartu kejutan, keterangan foto, surat, kata terakhir, kutipan Papan Abadi, desain, pola, warna amplop, musik/Spotify, tanggal kapsul. Tidak bisa: ganti foto/voice/tanda tangan/link custom/paket/Hari Spesial. Penguncian: saat penerima mengetuk amplop, /api/opened mencatat first_opened_at (tidak mencatat untuk pratinjau, contoh, dan tautan ?lihat=1). Tombol "Buka halaman kejutan" di halaman selesai kini memakai ?lihat=1. Paket Dasar tidak bisa edit. Kartu Plus: "Bisa diedit sebelum dibuka penerima" (ready) | lib/edit-token.ts, lib/page-edit.ts, app/api/edit/route.ts, app/api/opened/route.ts, app/edit/[slug]/page.tsx, components/editor/edit-form.tsx, lib/plans.ts, lib/payment-result.ts, components/editor/payment-result-view.tsx, components/surprise/surprise-reader.tsx |
| Kata Indonesia tersisa di mode English | Kamus baru lib/site-en-3.ts (228 entri + pola bulan "Musim 22 Des" jadi "Season: Dec 22"): chat CS, hari spesial (nama dan "Ucapan untuk ..."), tag momen, halaman hasil/edit, QR, pesan editor dan voice note, permainan, Papan Abadi, halaman tidak tersedia, dll. Belum: jawaban bot CS (tetap Indonesia), halaman Privasi/Syarat | lib/site-en-3.ts, lib/translate.ts |
| Bot CS lebih paham dan seolah AI | Modul lib/cs-extra.ts: topik baru (siapa admin, jam balas, komplain, cicilan/DP, musik tidak bunyi, link dipendekin, gender, cerita, fakta unik, tautan edit, sudah dibuka?, warna amplop, perpanjang), frasa singkatan/gaul baru ("min", "komplen", "dp", dll.), ingatan nama ("namaku Budi" lalu disapa "kak Budi"). Jokes +10, gombalan +7, pantun +4, tebakan +5. Perbaikan: "aku lagi sedih" tidak lagi dianggap "ulangi"; jawaban foto dan kapsul kini per paket (8/10/12/15 foto; kapsul 30/90/90/180 hari); jawaban edit diperbarui | lib/cs-extra.ts, lib/cs-bot.ts, lib/cs-types.ts, lib/cs-chat-intents.ts, components/landing/cs-chat.tsx |
| Pelanggan tidak perlu tahu Midtrans | Semua teks untuk pelanggan (kartu bayar, bot CS, Syarat, Privasi, terjemahan) kini bilang "layar pembayaran yang aman" / "penyedia pembayaran berlisensi". Kode dan docs internal tetap memakai Midtrans | components/editor/plan-section.tsx, app/privasi/page.tsx, app/syarat/page.tsx, lib/cs-bot.ts, lib/site-en.ts, lib/site-en-2.ts |

Catatan teknis Revision 76:
- Disarankan isi env EDIT_TOKEN_SECRET di Vercel (nilai acak panjang). Bila kosong, dipakai MIDTRANS_SERVER_KEY lalu BLOB_READ_WRITE_TOKEN; jika kunci itu diganti, semua tautan edit lama tidak berlaku.
- Data tambahan di baris halaman Blob: first_opened_at, edited_at, edit_count (tanpa migrasi SQL).
- Edit sebelum dibuka penerima saja; penerima mengetuk amplop = terkunci.

## Status
- Kode sudah diubah; BELUM di-build atau dicoba di HP.

## Perlu dicek setelah deploy
1. Buka /bantuan di HP, ketik: chat harus tetap terlihat.
2. Bagikan link ke WA dengan tambahan ?v=61 (WA menyimpan pratinjau lama).
3. Bagikan ke Story: ajakan terlihat, teks tidak bertumpuk.

## Revision 77 (17 Des 2026) - Tahap 1 SELESAI
Dikerjakan bertahap. Basis: SuprizeGo-14.zip.
- Tahap 1: terjemahan jawaban bot CS, terjemahan Syarat & Privasi, notifikasi "sudah dibuka". Hasil Zip dulu.
- Tahap 2 (setelah tahap 1 diterima): edit foto dan voice note.

| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Jawaban bot berbahasa Inggris | Penjawab Inggris terpisah (topik utama, jokes, gombalan, contoh ucapan), sapaan dan chip Inggris. Ketikan bahasa Indonesia tetap dijawab versi Indonesia. Topiknya lebih ringkas dari bot Indonesia | lib/cs-bot-en.ts, components/landing/cs-chat.tsx |
| Halaman Syarat & Privasi berbahasa Inggris | Kamus baru; versi Indonesia tetap acuan. Batas ucapan Hemat di Syarat dibetulkan jadi 200 (sesuai lib/plans.ts) | lib/site-en-legal.ts, lib/translate.ts, app/syarat/page.tsx |
| Notifikasi "sudah dibuka" | Email ke pengirim (Resend) saat amplop pertama kali diketuk, semua paket, hanya bila email diisi. Tautan di email pembayaran memakai ?lihat=1 supaya pengirim yang mengecek tidak dihitung. Privasi, petunjuk kolom email, dan jawaban bot disesuaikan | lib/page-edit.ts, lib/email/opened-notification.ts, lib/email/templates.ts, app/privasi/page.tsx, components/editor/editor-workspace.tsx, lib/cs-bot.ts, lib/cs-extra.ts |

Catatan: butuh env RESEND_API_KEY dan RESEND_FROM_EMAIL. Belum di-build penuh atau dicoba di HP (hanya bot Inggris dan pola terjemahan yang diuji dengan Node).

Cek setelah deploy:
1. Mode English: chat /bantuan, /syarat, /privasi.
2. Buat halaman dengan email, buka sebagai penerima (ketuk amplop): email "sudah dibuka" masuk sekali saja.
3. Klik "Buka halaman" dari email pembayaran: tidak memicu notifikasi.

Berikutnya (Tahap 2): edit foto dan voice note lewat tautan edit (hanya sebelum dibuka penerima).

## Revision 78 (17 Des 2026) - Tahap 2 SELESAI
Pasang setelah Revision-77.zip.
- Halaman edit: ganti, tambah, hapus foto (dikompres di HP, batas sesuai paket) dan rekam ulang, unggah, atau hapus voice note (paket Plus ke atas, maks 4 MB). Langsung tersimpan per tindakan. Hanya sebelum dibuka penerima; dicek ulang setelah unggah.
- Foto tidak bisa dihapus jika masih dibutuhkan permainan. Berkas lama dihapus dari Blob.
- Tidak bisa: tanda tangan, link custom, paket, urutan foto.
- Berkas: lib/media-edit.ts, app/api/edit/media/route.ts, components/editor/edit-media.tsx, components/editor/edit-form.tsx, components/editor/voice-note-editor.tsx, lib/page-edit.ts, lib/checkout-validation.ts, lib/cs-bot.ts, lib/cs-bot-en.ts, lib/site-en-3.ts
- Status: belum di-build dan belum dicoba di HP.
- Cek setelah deploy: ganti/tambah/hapus foto, rekam suara di HP, lihat halaman (?lihat=1), lalu buka sebagai penerima dan pastikan edit ditolak.
- Perbaikan tambahan: rekaman suara langsung dari HP bertipe "audio/webm;codecs=opus" sehingga kemungkinan ditolak server (juga saat checkout). Diperbaiki di lib/audio-rules.ts.

## Revision 79 (17 Des 2026) - hemat Vercel Blob
- Voice note maksimal 1 MB (sebelumnya 5 MB); rekaman di browser diset 32 kbps (1 menit sekitar 250 KB).
- File gabungan: Revision-79-gabungan.zip (Revision 77 + 78 + 79), basis SuprizeGo-14.zip.
- Belum ada: penghapusan otomatis foto/suara halaman yang sudah kedaluwarsa (usulan berikutnya).

## Revision 80 (17 Des 2026) - pembersihan otomatis Blob
- Vercel Cron tiap hari pukul 02.00 WIB (vercel.json, /api/cron/cleanup). Menghapus foto, voice note, tanda tangan: halaman berakhir > 7 hari (kapsul waktu diperhitungkan), halaman tidak pernah dibayar > 7 hari, dan sisa unggahan tanpa data halaman. Data teks, pesanan, dan kutipan Papan Abadi tetap ada.
- WAJIB: env CRON_SECRET di Vercel, lalu redeploy.
- Cek tanpa menghapus: /api/cron/cleanup?dry=1 dengan header Authorization: Bearer <CRON_SECRET>.
- Berkas: lib/cleanup.ts, lib/cleanup-rules.ts, app/api/cron/cleanup/route.ts, vercel.json, .env.example
- Status: aturan hapus diuji dengan Node (7 kasus); belum di-build dan belum dijalankan di Vercel.
- File gabungan: Revision-80-gabungan.zip (Revision 77-80), basis SuprizeGo-14.zip.

## Revision 81 (17 Des 2026) - sisa teks Indonesia di mode English
Temuan: tangkapan layar user (jokes bot masih Indonesia, daftar isi Privasi campur) berasal dari build lama. Di SuprizeGo-15.zip, bot Inggris dan kamus Privasi/Syarat sudah benar (diuji dengan Node: "Tell me a joke" dijawab jokes Inggris, semua teks Privasi dan Syarat punya terjemahan). Kemungkinan besar build Revision 77-80 belum terpasang di Vercel (cek log build) atau gagal build lalu Vercel tetap memakai versi lama.
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Sisa teks Indonesia | Ditambah terjemahan: "Sedang mengetik...", label tutup chat, "Customer Service SuprizeGo", deskripsi halaman Privasi dan Syarat | lib/site-en-3.ts |
| Judul tab browser | Judul tab (mis. "Kebijakan Privasi") ikut diterjemahkan saat English dan dikembalikan saat Indonesia | components/i18n/page-translator.tsx |
Cek setelah deploy: buka /privasi dan /bantuan dengan mode English, lalu muat ulang paksa (cache). Status: kamus diuji Node; belum di-build penuh.

## Revision 82 (17 Des 2026) - pratinjau editor kepotong di laptop/desktop/tablet landscape
Penyebab: bingkai pratinjau minimal 640-740px tinggi, ditambah judul dan tombol "Ulangi dari awal", padahal kolomnya lengket (sticky) tanpa batas tinggi. Di layar laptop pendek (tinggi tampilan sekitar 650-800px) bagian bawah bingkai dan tombol keluar dari layar dan tidak bisa dijangkau.
| Perbaikan | Berkas |
|---|---|
| Bingkai tetap 740px (isi tidak terpotong), lalu seluruh pratinjau diperkecil bertahap (zoom 0.93 sampai 0.62) mengikuti tinggi layar sehingga muat bersama judul dan tombol Ulangi | app/globals.css |
| Kolom pratinjau punya batas tinggi (tinggi layar dikurangi 7rem) dan bisa digulir sendiri bila layar sangat pendek; ruang bawah untuk bayangan | components/editor/editor-workspace.tsx |
Berlaku mulai lebar 1024px (laptop, desktop, tablet landscape). Di bawah itu pratinjau tetap lewat tombol "Lihat pratinjau". Status: belum dicoba di browser. Cek: buka editor di laptop dengan tinggi jendela berbeda (mis. 650, 800, 1000px), pastikan bingkai utuh dan tombol "Ulangi dari awal" terlihat.

## Revision 93 (18 Des 2026) - Coba Gratis, kode teman, promo musiman
Basis: SuprizeGo-16.zip (Revision 83-92 tidak tercatat di sini). Keputusan pengguna: ambil amplop pertama gratis per email, kode referral, dan promo musiman.
| Fitur | Yang dikerjakan | Berkas |
|---|---|---|
| Paket Coba Gratis | Aktif 24 jam, maks 3 foto, musik bawaan, tanpa voice note/Spotify/link custom/kapsul/tautan edit. Langsung aktif tanpa Midtrans, email wajib. Tanda "Dibuat dengan SuprizeGo, bikin juga buat dia" di halaman penerima. Kartu di editor dan daftar harga (urutan pertama), halaman selesai ada ajakan upgrade ke Plus. PLANS tetap paket berbayar saja; FREE_PLAN dan ALL_PLANS terpisah | lib/pricing.ts, lib/plans.ts, lib/checkout.ts, lib/checkout-validation.ts, app/api/checkout/route.ts, components/editor/*, components/landing/pricing-section.tsx, components/surprise/surprise-reader.tsx |
| Anti-penyalahgunaan | Jatah 1 per email (Gmail titik/plus disamakan), 2 per perangkat (cookie sg_dev), maks 4 per jaringan per 24 jam, email sementara ditolak. Hanya hash HMAC disimpan di Blob (db/claims/...), pembuatan atomik, dikembalikan bila gagal | lib/claim-rules.ts, lib/free-claims.ts |
| Kode referral | Tiap halaman punya kode 10 hex (db/refs). Tombol "Bikin juga buat dia" membawa ?ref=. Teman baru: potongan Rp2.000 di paket berbayar (sekali per email, bisa dipakai lagi bila pesanan belum lunas) atau 1 amplop gratis tambahan. Kode sendiri (email sama) tidak sah. Total Midtrans dan cek notifikasi memakai gross_amount pesanan | lib/referral.ts, lib/ref-client.ts, components/site/ref-capture.tsx, lib/midtrans/config.ts, app/api/midtrans/notification/route.ts |
| Promo musiman | Daftar di lib/promos.ts: Hari Ibu 17-23 Des 2026, Valentine 7-14 Feb 2027, Hari Ibu 2027. Selama promo: 1 amplop gratis tambahan per email, aktif 48 jam. Catatan promo di daftar harga dan editor | lib/promos.ts, components/landing/promo-note.tsx, components/site/use-promo.ts |
| Pembersihan | Media halaman gratis diberi jalur /vb/f/ dan dihapus segera setelah masa aktif habis (maks sekitar 2 hari karena cron harian) | lib/cleanup-rules.ts, lib/cleanup.ts |
| Lainnya | Bot CS (ID dan EN) menjawab amplop gratis, kode teman, promo; Syarat dan Privasi diperbarui (ID+EN); email konfirmasi versi gratis; konfirmasi sebelum ganti paket yang membuang foto | lib/cs-bot.ts, lib/cs-bot-en.ts, lib/cs-extra.ts, app/syarat, app/privasi, lib/site-en-*.ts |
Env baru (opsional): FREE_CLAIM_SECRET (acak panjang).
Status: logika murni dan jatah (dengan Blob tiruan) diuji Node; tsc tanpa error baru yang relevan, tapi BELUM di-build penuh atau dicoba di HP.
Cek setelah deploy: (1) buat amplop Coba Gratis dengan email baru, harus langsung ke /selesai; (2) ulangi dengan email sama, harus ditolak; (3) buka halaman penerima, tanda SuprizeGo muncul; (4) klik tombol ajakan, banner kode teman muncul di editor, bayar paket Dasar harus Rp3.000; (5) setelah 24 jam, foto hilang setelah cron.
Belum: upgrade di tempat (saat ini membuat halaman Plus baru), hadiah untuk pengirim kode.

## Revision 94 (18 Des 2026) - status pembayaran beranimasi + pratinjau link kado
Basis: SuprizeGo-17.zip. Permintaan: halaman tunggu/diproses dibuat lebih bagus (animasi centang, keterangan berhasil/gagal, maskot sesuai ekspresi), dan pratinjau saat share link kejutan diberi gambar kado + QR + tanda aman (bukan phishing) agar penerima penasaran dan yakin.
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Maskot beranimasi | Si Amplop dengan 5 ekspresi: menunggu (mata melirik, titik berputar), berhasil (mata senyum, melompat, bintang berkilau), gagal (menangis, bergetar, awan petir), kedaluwarsa (tidur, zZ), tidak ditemukan (bingung, tanda tanya). Animasi CSS murni, mati otomatis bila perangkat meminta gerak dikurangi. Centang dan silang cap tergambar sendiri | components/ui/status-mascot.tsx, app/globals.css |
| Halaman diproses | Maskot menunggu, lencana "Sedang diproses", 3 tahap (dikirim, menunggu konfirmasi, disiapkan), tombol "Cek status sekarang", catatan bila >45 detik. Tetap cek otomatis tiap 4 detik | components/editor/payment-result-view.tsx |
| Berhasil / gagal | Berhasil: maskot senang + centang animasi + confetti + lencana "Berhasil". Gagal: maskot sedih + silang + lencana "Gagal" + penjelasan penyebab + "Coba bayar lagi" + tautan CS. Kedaluwarsa dan tidak ditemukan punya maskot sendiri | components/editor/payment-result-view.tsx |
| Gambar share link | Gambar pratinjau per kejutan (1200x630): kado besar, QR yang bisa dipindai, lencana "LINK AMAN, bukan phishing, tanpa minta password", domain. Gambar tidak memuat nama penerima. Deskripsi pratinjau diberi tanda aman; ditambah twitter card besar | app/p/[slug]/opengraph-image.tsx, app/p/[slug]/page.tsx |
| Tanda aman untuk pelanggan | Panel "Tautan resmi dan aman" di halaman selesai; teks WhatsApp berisi kado dan jaminan aman; kartu QR yang diunduh kini 1080x1600 dengan kado dan lencana aman | components/editor/payment-result-view.tsx, components/editor/qr-share-card.tsx |
Catatan: pakai NEXT_PUBLIC_SITE_URL bila ada (default https://suprizego.us.ci). Teks baru berbahasa Indonesia belum ada terjemahan English. Status: hanya diperiksa sintaks; BELUM di-build dan belum dicoba di HP (sesuai permintaan cepat).
Cek setelah deploy: (1) buka /selesai?order=... saat pending: maskot, tahap, tombol cek; (2) pesanan gagal: maskot sedih; (3) share link ke WA dengan tambahan ?v=94 (WA menyimpan pratinjau lama), gambar kado muncul; (4) scan QR di gambar pratinjau; (5) unduh kartu QR, lencana aman terlihat.

## Revision 95 (18 Des 2026) - lagu bawaan baru + email wajib
Basis: SuprizeGo-18.zip.
- 7 lagu bawaan baru (karangan sendiri, dibuat lewat Web Audio): Pesta Ulang Tahun, Dansa Berdua, Santai Lofi, Langkah Ceria, Piano Rindu, Lagu Bintang, Joget Bareng (lib/music.ts).
- Email wajib untuk semua paket (gratis dan berbayar), dicek di formulir dan di server; teks privasi dan terjemahan ikut diubah.
- Status: cek sintaks dan tipe lib/music.ts; BELUM di-build dan belum dicoba di HP.

## Revision 100 (18 Des 2026) - desain pembuka berbasis game
- Pilihan baru di editor: Amplop, Rasi Bintang, Balon Rahasia. Disimpan di data halaman (`opener`); halaman lama tetap amplop.
- Termasuk perubahan bingkai Revision 99.
- Belum di-build dan belum dicoba di HP.

## Revision 101 (18 Des 2026) - 4 game 8-bit
- Labirin Surat, Hujan Hati, Kartu Kembar, Gali Harta (components/surprise/pixel-game.tsx). Belum di-build/dicoba di HP.

## Revision 102 (18 Des 2026) - tema dan suara game 8-bit
- Tema mengikuti momen/hari penting (lib/pixel-themes.ts), efek suara 8-bit (lib/pixel-sound.ts). Belum di-build/dicoba di HP.

## Revision 104 (18 Des 2026) - galeri desain beranda ala "pilih momen, coba demo"
Basis: SuprizeGo.zip (sudah berisi Revision 100-102; Revision 103 TIDAK ada di zip ini). Permintaan: beranda dibuat seperti referensi tangkapan layar (chip momen, kartu desain, tombol Demo, jendela demo bertab, tombol suara, Bikin pakai ini). Keputusan pengguna: alur galeri dulu (pakai game yang sudah ada), kategori Kenangan ikut. Gambar, nama desain, dan merek referensi TIDAK disalin; semua orisinal.
| Fitur | Yang dikerjakan | Berkas |
|---|---|---|
| Galeri beranda | Menggantikan bagian "Momen apa?". 6 chip (5 momen + Kenangan), 6 kartu desain per momen (30), 8 kartu Kenangan dengan "Cocok untuk: ..." (24 hari spesial tercakup). Kartu: ilustrasi piksel bertema, label jenis, tombol Demo, tombol Bikin | components/landing/design-gallery.tsx, lib/gallery.ts, app/page.tsx |
| Jendela Demo | Bottom sheet di HP / tengah di desktop: judul "Demo interaktif", tombol ulang dan tutup, tab desain (geser), panggung game sungguhan (game 8-bit, Rasi Bintang, Balon, Amplop), tombol suara, layar "Itu pembukanya!" + Main lagi, tombol "Bikin pakai ini" | components/landing/design-demo-modal.tsx |
| Suara | Tombol mute tersimpan (localStorage) memengaruhi efek 8-bit dan efek umum | lib/pixel-sound.ts, lib/sfx.ts |
| Ke editor | Tombol Bikin membawa ?desain=<pembuka>&hari=<hari>; editor langsung memilih desain pembuka (menimpa draf tersimpan); hari spesial hanya dipasang bila sedang musim | app/buat/[momen]/page.tsx, components/editor/editor-workspace.tsx |
Catatan: teks baru belum ada terjemahan English. Kartu Kenangan memakai momen Pengakuan sebagai dasar editor. Status: tsc untuk berkas baru bersih (selain noise tipe React karena node_modules tidak ada); BELUM di-build dan belum dicoba di HP.
Cek setelah deploy: (1) beranda di HP: chip ganti kategori, kartu rapi; (2) Demo tiap jenis (amplop, bintang, balon, 4 game) dan ganti tab; (3) tombol suara; (4) "Bikin pakai ini" membuka editor dengan desain pembuka terpilih; (5) Kenangan: "Cocok untuk".
Belum: game dengan ilustrasi adegan penuh per tema (loker, panggung, dll.) dan game baru per momen; pratinjau mini di kartu editor.

## Revision 104b (18 Des 2026) - pemulihan Revision 103 + galeri
Zip terakhir pengguna memuat pixel-adventure.tsx tetapi lib/pixel-themes.ts, lib/pixel-sound.ts, lib/openers.ts, pixel-game.tsx, surprise-reader.tsx, site-en-3.ts masih versi Revision 102 (build Vercel gagal: Hat, Scene, night, scene, hat, obstacle, bunyi lompat/koin/tabrak/buka). Berkas itu DISUSUN ULANG dari kebutuhan pixel-adventure.tsx (bukan salinan asli Revision 103, jadi pemandangan/musik bisa sedikit berbeda dari aslinya).
- pixel-themes: tipe Scene, Hat, Mood; tiap tema punya scene, hat, night (Ramadan, Tahun Baru malam), obstacle (sprite batu), mood musik.
- pixel-sound: bunyi lompat, koin, tabrak, buka, klik; musik chiptune 6 suasana (startMusic/stopMusic); mute tersimpan.
- openers: "Petualangan 8-Bit"; pixel-game: jenis petualangan, tombol suara, musik main/berhenti saat menang; surprise-reader: petualangan ikut dibuka sebagai game; kamus English: 5 entri.
- Galeri beranda: tiap momen +1 kartu "Lari Menuju ..." (Petualangan 8-Bit), Kenangan +1 ("Lari Merah Putih").
Status: tsc tanpa error untuk berkas ini; BELUM di-build penuh dan belum dicoba di HP. Bila Anda masih punya berkas asli Revision 103, pakai yang asli untuk lima berkas itu.

## Revision 105 (18 Des 2026) - galeri: ikon sendiri, thumbnail beda, bingkai demo lebih panjang
| Permintaan | Yang dikerjakan | Berkas |
|---|---|---|
| Emoji jangan punya Google | Semua emoji galeri diganti ikon piksel buatan sendiri: ikon 6 kategori, ikon "Cocok untuk" (memakai SpecialDayIcon yang sudah ada), ikon speaker piksel | components/landing/gallery-icon.tsx, components/ui/speaker-icon.tsx, lib/gallery.ts, lib/pixel-themes.ts (sprite kado) |
| Thumbnail game sama semua | Tiap jenis pembuka punya adegan piksel sendiri (amplop, labirin, hujan, kartu, galian, rasi bintang, balon, petualangan) dan mengikuti warna/tema momen atau hari spesial. Footer kartu berwarna sesuai tema | components/landing/card-scene.tsx, components/landing/design-gallery.tsx |
| Game terpotong di demo | Bingkai demo dipanjangkan (94% tinggi layar di HP), panggung mengisi sisa ruang, tombol suara ganda dihapus (satu saja), latar panggung mengikuti tema | components/landing/design-demo-modal.tsx, components/surprise/pixel-game.tsx |
| Chip momen | Label diperkecil dan diberi ruang agar "Anniversary" tidak terpotong | components/landing/design-gallery.tsx |
Status: tsc bersih untuk berkas ini; BELUM dilihat di browser/HP. Cek: thumbnail 6 kartu per kategori berbeda, Kartu Kembar utuh di demo, satu tombol suara.
Belum: adegan penuh beresolusi tinggi seperti referensi (butuh ilustrasi per game), pratinjau dinamis.

## Revision 109 (18 Des 2026) - bingkai penuh, maskot, alur catatan, alur bikin game
Basis: SuprizeGo-1.zip (sudah Revision 106). Belum di-build penuh dan belum dicoba di HP.
- Bingkai game adegan memenuhi lebar jendela demo/halaman (tanpa padding, tanpa kotak bertepi), dialog bisa digulir sehingga tidak terpotong.
- Maskot piksel di tepi atas (kucing / anjing / kelinci sesuai game): berkedip, ekor goyang, bisa dielus (suara meong + hati).
- Alur main per game: tarik amplop ke bawah -> game -> baca catatan satu per satu (kartu krem, "Catatan 1 / 4") -> gunting amplop rahasia -> surat. Isi catatan diambil dari kolom Alasan pembuat, bila kosong pakai kalimat bawaan per game.
- Suara baru: page, snip, meow, note (lib/scene-sound.ts).
- Editor: kartu "Alur game ini" muncul saat desain pembuka berupa game adegan (beda dari amplop).
- Berkas baru: lib/scene-story.ts, components/surprise/scene-stage.tsx, scene-mascot.tsx, components/editor/scene-flow-card.tsx.
- Berkas diubah: lib/scene-sound.ts, scene-kit.tsx, pixel-game.tsx, surprise-reader.tsx, design-demo-modal.tsx, editor-workspace.tsx.
- Belum: adegan beresolusi halus per game, geser foto, geser jawaban Mau/Belum, kartu kenangan; ketiganya masih memakai layar reader yang ada.

## Revision 110 (18 Des 2026) - pertanyaan geser hati
- Game adegan kini punya layar pertanyaan bergaya game: geser hati ke kiri (belum/tidak) atau kanan (mau), suara detak dan gunting. Berkas baru components/surprise/scene-question.tsx; surprise-reader.tsx dipakai untuk memilihnya.
- Belum: geser foto di dalam game, kartu kenangan bergaya game, wizard bikin per langkah.

## Revision 111 (18 Des 2026) - foto bergaya game
- Langkah foto untuk game adegan: bingkai krem, geser kiri/kanan, "Foto 1 / N", tombol Lanjut muncul setelah semua foto dilihat. Berkas baru components/surprise/scene-photos.tsx; surprise-reader.tsx memilihnya.
- Belum: kartu kenangan bergaya game, wizard bikin per langkah.

## Revision 112 (18 Des 2026) - wizard bikin per langkah untuk game
- Saat desain pembuka berupa game adegan, editor tampil sebagai wizard "Langkah X dari 4" (Pilih desain, Siapa ke siapa, Cerita & surat, Paket & selesai) dengan bilah progres, pil langkah, tombol Kembali/Lanjut. Bagian yang tidak aktif disembunyikan (isian tetap tersimpan). Amplop klasik tetap satu halaman panjang seperti dulu. Berkas: components/editor/editor-workspace.tsx.
- Belum: kartu kenangan penutup bergaya game; kolom khusus (kode brankas, tanggal pertama kenal, anonim) belum ada di data halaman.

## Revision 113 (18 Des 2026) - game polos diganti adegan beranimasi
- Prinsip pengguna: game 8-bit harus punya latar belakang animasi, objek, suara tema; jangan polos (contoh bagus: Petualangan 8-Bit). Game lama yang polos diperbaiki.
- Labirin Surat, Hujan Hati, Kartu Kembar, Gali Harta kini adegan kanvas: langit/bintang/awan bergerak, bukit bergeser, kunang-kunang, obor/lampion/kincir, efek percikan, suara detak/tangkap/denting/sorak. Semuanya memakai bingkai penuh, maskot, alur catatan, amplop rahasia seperti game adegan lain.
- Berkas baru: components/surprise/scene-games-2.tsx. Diubah: lib/scene-story.ts, components/surprise/scene-stage.tsx.
- Belum: kartu kenangan penutup bergaya game; kolom khusus data (kode brankas, tanggal kenal, anonim).

## Revision 114 (18 Des 2026) - kartu kenangan bergaya game
- Layar penutup "Kartu kenangan kalian" untuk game adegan: latar gelap bergradasi, piksel warna melayang, maskot di atas (bisa dielus), judul kuning bertepi tebal, kartu dalam bingkai krem berborder kuning. Amplop klasik tidak berubah. Berkas: components/surprise/surprise-reader.tsx.
- Belum: kolom khusus data (kode brankas, tanggal pertama kenal, kirim anonim).

## Gabungan (18 Des 2026)
Revision 109-114 digabung dalam satu ZIP proyek penuh (SuprizeGo-Revision-114-Gabungan.zip). Riwayat: Riwayat-Percakapan-Revision-114.md.

## Revision 116 (18 Des 2026) - Tahap 1: beranda/galeri seperti contoh
Permintaan pengguna: beranda seperti contoh (tiap game punya thumbnail sesuai game-nya); tiap kategori 7 desain (Kenangan 8) dengan jenis game berbeda; game polos (tangkap hujan, kartu kembar, amplop biasa) dihapus dari galeri; gambar lebih halus, tidak terpatok 8-bit; web tidak berpatokan pada amplop; logo nanti diubah umum; dikerjakan bertahap.
- Katalog baru: Confess 7, Ulang Tahun 7, Anniversary 7, Minta Maaf 7, Wisuda 7, Kenangan 8. Tiap kategori memakai 7 mesin game berbeda (kunci, labirin, harta, petualangan, bintang, balon, kelereng, pinata, siram, toga). Tangkap, kembar, amplop tidak ada di galeri. Berkas: lib/gallery.ts.
- Thumbnail vektor halus per desain (43 gambar, tiap desain adegannya sendiri, judul di gambar). Berkas baru: components/landing/design-art.tsx, design-art-kit.tsx, design-art-a.tsx (Confess, Ulang Tahun), design-art-b.tsx (Anniversary, Minta Maaf), design-art-c.tsx (Wisuda, Kenangan).
- Galeri beranda: kartu bergambar geser ke samping (2 kartu terlihat di HP), "Geser untuk lihat game lain", judul "Mau bikin untuk momen apa?", chip "Confess"; bagian lipat "Desain klasik (lama) - tidak disarankan" berisi tautan amplop klasik. Berkas: components/landing/design-gallery.tsx.
- Pemilih desain di editor memakai thumbnail yang sama: components/editor/game-picker.tsx.
- Status: hanya tsc untuk berkas baru (dengan tipe React tiruan); 43 SVG berhasil dihasilkan dan valid XML; BELUM dilihat di layar, BELUM di-build penuh, belum dicoba di HP. components/landing/card-scene.tsx kini tidak terpakai (boleh dihapus).
- Belum (tahap berikut): (2) mesin game baru per kategori dan surat/kata muncul di tiap langkah serta amplop yang didapat membuka isi surat, sehingga isi game cocok dengan thumbnail; (3) adegan dalam game beresolusi halus; (4) kartu kenangan penutup, kata mutiara, alur amplop-chat; logo dan teks umum tidak berpatokan amplop; terjemahan English teks baru.

## Revision 116b (18 Des 2026) - perbaikan error build Tahap 1
- Error TS2322 `number | undefined` pada design-art-a.tsx (baris 94) dan design-art-b.tsx (baris 15): array koordinat `[[x, y], ...].map(([x, y]) => <Sparkle x={x} y={y} />)` dianggap `number[][]`, sehingga x dan y bisa undefined. Diperbaiki dengan `x={x as number} y={y as number}`.
- Pola array bersarang lain di design-art-a/b/c sudah memakai `as number` atau `!`, jadi tidak perlu diubah.
- Status: belum di-build penuh di sini (tanpa node_modules); mohon jalankan `npm run build` lagi.
- Tahap 2-4 dan peningkatan game ke HD (tidak 8-bit lagi) masih menunggu aba-aba pengguna.

## Revision 118 (19 Des 2026) - HD digabung ke SuprizeGo-5 + Tahap 2 (Rasi Bintang dan Balon Rahasia)
- Basis: SuprizeGo-5.zip (sudah berisi HD awal dan amplop jatuh saat bermain milik Revision 117 versi Anda). Revision 118 menggantikan ZIP "SuprizeGo-Revisi-117-HD" yang saya kirim sebelumnya; pakai yang ini saja.
- HD dilanjutkan: sprite kotak dihaluskan jadi bentuk lengkung (lib/smooth-grid.ts), 20 ikon benda tema jadi vektor (lib/vector-icons.ts), piñata bintang vektor, awan toga lengkung, ikon hati SVG halus, Petualangan dan maskot digambar 4x. Ekspor v5 (rrect, vgrad, glow, shadow) dipertahankan di scene-kit.tsx.
- Tahap 2 (sebagian): dua mesin game HD baru di components/surprise/scene-games-3.tsx. Rasi Bintang: 8 bintang jadi hati, tiap bintang yang benar memunculkan satu kata dan kalimat tersusun di bawah. Balon Rahasia: pecahkan balon bernomor, tiap balon mengirim satu kata ke pita. Keduanya memakai SceneStage (catatan, amplop jatuh, kartu kenangan) lewat scene-story.ts (cerita dasar dan versi ulang tahun, anniversary, minta maaf, wisuda). Sebelumnya dua mesin ini DOM polos (opener-game.tsx, kini tidak terpakai oleh alur game adegan).
- Belum: mesin game baru untuk desain lain per thumbnail (labirin, harta, petualangan, kunci, dll masih satu mesin per jenis), terjemahan English teks baru, Tahap 3 (tokoh lebih detail), Tahap 4.

## Revision 119 (19 Des 2026) - tokoh kecil vektor (kumulatif dengan 118)
- Berkas baru components/surprise/scene-chibi.ts: tokoh kecil (kepala bulat, rambut, mata, pipi, badan, lengan, kaki, topi tema toga/pesta/santa/peci/bunga/ikat; pose berdiri, jalan, lompat, sorak) dan penonton (bust).
- Dipakai di: Piñata (anak memegang tongkat vektor), Lempar Toga (wisudawan bersorak dan penonton), Labirin (tokoh berjalan), Petualangan (pelari dengan topi tema). Sprite kotak KID, GRAD, BODY dihapus.
- Belum: maskot kucing/anjing/kelinci masih piksel, tokoh Gali Harta, Kartu Kembar dan Hujan Hati; tampilan isi game per desain (latar khusus per thumbnail); terjemahan English (ditunda atas permintaan pengguna).

## Revision 120 (19 Des 2026) - latar per desain, tahap A (Confess, mesin yang memakai sceneBack)
- Basis: SuprizeGo-6.zip + Riwayat-Percakapan-Revision-119.md. Pengguna minta dikerjakan bertahap, tidak terburu-buru.
- Cara kerja: satu kategori tidak memakai mesin yang sama dua kali, jadi pasangan (momen atau hari spesial, mesin) sudah menunjuk satu desain. Tabel di lib/design-looks.ts memberi `setting` plus penimpa tema (scene, night, mood, hat, weather). Tanpa kolom data baru. Desain yang belum tercatat tampil seperti sebelumnya.
- Berkas baru: lib/design-looks.ts (tabel), components/surprise/scene-settings.ts (gambar latar vektor). Diubah: lib/pixel-themes.ts (field `setting`, parameter ketiga `kind` pada pixelTheme), scene-scenery.ts (sceneBack memanggil settingBack lebih dulu), scene-stage.tsx dan pixel-game.tsx (meneruskan kind).
- Latar selesai (4): Jendela Seberang (labirin, dua gedung dan bulan), Kotak Pos Tengah Malam (gali harta, lampu jalan, pagar, kotak pos merah), Atap Bintang (rasi bintang, kota jauh, tandon air, antena berkedip), Halte Senja (balon, atap halte, bangku, rambu bus, lampu jalan).
- Pemeriksaan: tsc berkas baru lolos (tipe React tiruan); keempat latar dirender di Chromium tanpa kepala dan dilihat sebagai gambar, tanpa error konsol. BELUM build penuh, BELUM dimainkan di HP.
- Belum: Loker Rahasia (kunci), Lari di Lorong Buku (petualangan), Lampion Malam (kelereng) karena mesin ini punya latar sendiri di scene-games.tsx dan pixel-adventure.tsx; kategori Ulang Tahun, Anniversary, Minta Maaf, Wisuda, Kenangan; maskot vektor; terjemahan English.
- Rencana tahap berikut: (B) Ulang Tahun dan Anniversary untuk mesin yang sama, (C) Minta Maaf dan Wisuda, (D) Kenangan, (E) mesin dengan latar sendiri (kunci, pinata, kelereng, siram, toga, petualangan), (F) maskot vektor.

## Revision 121 (19 Des 2026) - isi game harus sesuai thumbnail: Roket Cita-Cita (kumulatif dengan 120)
- Permintaan pengguna: isi game tiap desain harus benar-benar seperti thumbnail-nya. Contoh: thumbnail roket berarti pemain sungguh mendaratkan roket tepat di landasan yang ditentukan. Dikerjakan bertahap, satu desain demi satu.
- Dikerjakan: mesin baru "roket" (components/surprise/scene-games-4.tsx). Tahan layar = mesin menyala, geser jari = arahkan roket. Tiga planet berurutan (Bulan, Mars, Planet Impian), landasan berbendera makin sempit dan gravitasi makin kuat. Mendarat harus di atas landasan, pelan (laju aman) dan tidak miring; kalau gagal roket meledak lalu mengulang planet itu. Setelah gagal 3 kali, landasan dan batas laju dilonggarkan sedikit. Ada papan BBM (kiri) dan laju (kanan), amplop jatuh tiap 5 ketukan tetap berfungsi lewat SceneStage.
- Pendaftaran: lib/openers.ts (opener "roket"), lib/scene-story.ts (SceneKind + cerita dasar + versi wisuda), components/surprise/scene-stage.tsx, pixel-game.tsx, lib/gallery.ts (desain wisuda "Roket Cita-Cita" kini memakai opener "roket", bukan petualangan).
- Pemeriksaan: tsc lolos (tipe React tiruan). Pilot otomatis di Chromium tanpa kepala memenangkan ketiga planet tanpa error konsol; target di luar landasan menghasilkan tabrakan lalu mengulang. Tampilan dilihat sebagai gambar. BELUM build penuh, BELUM di HP.
- Catatan: halaman lama yang sudah dibuat dengan opener "petualangan" tidak berubah. Teks English untuk roket belum ditambahkan (ditunda).
- Antrean desain berikutnya (usul urutan): Wisuda lain (Hari Toga sudah mesin toga; Panggung Selamat, Gerbang Kampus, Perpustakaan Terakhir, Gulungan Ijazah, Piala Juara), lalu kategori lain satu per satu, mis. Kue Tengah Malam, Rumah Kita, Perahu Kertas, Bianglala. Tiap desain butuh mesin atau aturan main yang menyerupai thumbnail-nya.
