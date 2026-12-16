# Poin Diskusi SuprizeGo (lanjutan)
Terakhir diperbarui: 16 Desember 2026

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

## Status
- Kode sudah diubah; BELUM di-build atau dicoba di HP.

## Perlu dicek setelah deploy
1. Buka /bantuan di HP, ketik: chat harus tetap terlihat.
2. Bagikan link ke WA dengan tambahan ?v=61 (WA menyimpan pratinjau lama).
3. Bagikan ke Story: ajakan terlihat, teks tidak bertumpuk.
