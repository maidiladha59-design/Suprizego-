"use client";

import { useEffect } from "react";
import { useToast, type ToastInput } from "@/components/ui/toast";

const TIPS: ToastInput[] = [
  { icon: "party", title: "Baru: 14 permainan", text: "Kuis, roda janji, kartu gosok, puzzle foto, dan banyak lagi." },
  { icon: "pen", title: "Tanda tangan asli", text: "Gambar tanda tanganmu sendiri di surat penutup." },
  { icon: "mail", title: "Amplop interaktif", text: "Dia harus membuka amplopnya dulu sebelum kejutan muncul." },
  { icon: "frame", title: "Simpan jadi gambar", text: "Kartu kenangan bisa diunduh dan dibagikan." },
];

const FIRST_DELAY = 8000;
const INTERVAL = 16000;
const STORAGE_KEY = "sg-tips-seen";

/** Pop-up kecil di latar belakang halaman depan. Tampil beberapa kali per sesi, lalu berhenti. */
export function AmbientPopups() {
  const { push } = useToast();

  useEffect(() => {
    let seen = 0;
    try {
      seen = Number(window.sessionStorage.getItem(STORAGE_KEY)) || 0;
    } catch {
      /* penyimpanan tidak tersedia: mulai dari awal */
    }
    if (seen >= TIPS.length) return;

    let index = seen;
    let timer = window.setTimeout(show, FIRST_DELAY);

    function show() {
      if (index >= TIPS.length) return;
      if (!document.hidden) {
        push({ ...TIPS[index]!, duration: 6000 });
        index += 1;
        try {
          window.sessionStorage.setItem(STORAGE_KEY, String(index));
        } catch {
          /* abaikan */
        }
      }
      if (index < TIPS.length) timer = window.setTimeout(show, INTERVAL);
    }

    return () => window.clearTimeout(timer);
  }, [push]);

  return null;
}
