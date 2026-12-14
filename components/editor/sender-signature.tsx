"use client";

import { SignaturePad } from "@/components/surprise/signature-pad";

export function SenderSignature({ onChange }: { onChange: (dataUrl: string | null) => void }) {
  return (
    <div className="rounded-[14px] border-4 border-ink bg-paper p-4">
      <h3 className="font-display text-base uppercase leading-6">Tanda tanganmu (opsional)</h3>
      <p className="mt-1 text-[12px] font-bold leading-5 text-ink-soft">
        Gambar sendiri pakai jari atau mouse. Tanda tangan ini muncul di bawah suratmu dan di kartu
        kenangan, jadi terasa tulisan tanganmu sendiri.
      </p>
      <div className="mx-auto mt-3 max-w-[320px]">
        <SignaturePad
          onChange={onChange}
          label="Tanda tangan di kotak ini ✍️"
          className="mt-1 aspect-[8/3] w-full"
        />
      </div>
    </div>
  );
}
