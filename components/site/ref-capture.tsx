"use client";

import { useEffect } from "react";
import { storeRef } from "@/lib/ref-client";

/** Menyimpan kode ajakan teman (?ref=...) dari alamat mana pun yang dibuka pengunjung. */
export function RefCapture() {
  useEffect(() => {
    storeRef(new URLSearchParams(window.location.search).get("ref"));
  }, []);
  return null;
}
