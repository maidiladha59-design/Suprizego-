# Revision 106: 5 game 8-bit bergaya adegan penuh + efek suara tema
Zip ini hanya berisi berkas yang diubah/ditambah. Ekstrak lalu timpa ke proyek (jangan hapus berkas lain).

Baru: lib/scene-sound.ts, components/surprise/scene-kit.tsx, components/surprise/scene-games.tsx
Diubah: lib/openers.ts, lib/gallery.ts, components/surprise/pixel-game.tsx, components/surprise/surprise-reader.tsx,
components/landing/design-demo-modal.tsx, components/landing/design-gallery.tsx, components/landing/card-scene.tsx

Game (1 per momen), game lama tetap ada dan tetap di galeri:
- Pengakuan: Brankas Surat (roda angka berdetak, gerendel, burung penolong)
- Ulang Tahun: Pukul Piñata (swish, thwack, permen berhamburan, letusan)
- Anniversary: Jentik Kelereng (kelereng bergelinding, beradu, jatuh ke toples kaca)
- Minta Maaf: Siram Bunga Layu (air mengalir, bunga mekar bertahap)
- Wisuda: Lempar Toga (whoosh, tangkap, tepuk tangan dan sorak)

## Perbaikan build Vercel (106b)
Baru: components/landing/pixel-sprite.tsx (dibutuhkan gallery-icon.tsx; berkas ini hilang dari repo GitHub).
