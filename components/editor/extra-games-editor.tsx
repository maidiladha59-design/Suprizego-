"use client";

import {
  MAX_AGREE_ITEMS,
  MAX_CARDS,
  MAX_CHOICE_LENGTH,
  MAX_HINT_LENGTH,
  MAX_PROMPT_LENGTH,
  MAX_SECRET_LENGTH,
  MAX_SEGMENTS,
  MAX_SEGMENT_LENGTH,
  MAX_STATEMENT_LENGTH,
  MAX_WORD_LENGTH,
  cleanWord,
  createAgreeItem,
  type ExtraGame,
  type Game,
} from "@/lib/games";

type Props = {
  game: ExtraGame;
  photoCount: number;
  onChange: (game: Game) => void;
};

const input =
  "h-11 min-w-0 flex-1 rounded-full border-[3px] border-ink bg-white px-3.5 text-sm font-normal leading-5 text-ink placeholder:text-ink-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink";
const label = "block text-[10px] font-bold uppercase tracking-[0.04em]";
const box = "mt-3 rounded-xl border-[3px] border-ink bg-white p-3";
const addBtn =
  "mt-2 inline-flex items-center border-b-2 border-ink text-[11px] font-bold uppercase leading-4 tracking-[0.02em] disabled:cursor-not-allowed disabled:opacity-40";
const delBtn =
  "grid size-10 shrink-0 place-items-center rounded-lg border-[3px] border-ink bg-tangerine font-display text-lg leading-none shadow-[3px_3px_0_0_#111] disabled:opacity-35 disabled:shadow-none";

function Note({ children }: { children: React.ReactNode }) {
  return <div className={box}><p className="text-[11px] font-bold leading-4">{children}</p></div>;
}

function Field({
  title,
  value,
  max,
  placeholder,
  onChange,
}: {
  title: string;
  value: string;
  max: number;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className={label}>
      {title}
      <input
        type="text"
        value={value}
        maxLength={max}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`${input} mt-1 w-full`}
      />
    </label>
  );
}

function ListEditor({
  title,
  items,
  min,
  max,
  length,
  placeholder,
  onChange,
}: {
  title: string;
  items: string[];
  min: number;
  max: number;
  length: number;
  placeholder: string;
  onChange: (items: string[]) => void;
}) {
  return (
    <div className="mt-3">
      <p className={label}>{title}</p>
      <div className="mt-1 space-y-2">
        {items.map((text, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              type="text"
              value={text}
              maxLength={length}
              placeholder={`${placeholder} ${i + 1}`}
              aria-label={`${placeholder} ${i + 1}`}
              onChange={(e) => onChange(items.map((t, n) => (n === i ? e.target.value : t)))}
              className={input}
            />
            <button
              type="button"
              aria-label={`Hapus ${placeholder} ${i + 1}`}
              disabled={items.length <= min}
              onClick={() => onChange(items.filter((_, n) => n !== i))}
              className={delBtn}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <button type="button" disabled={items.length >= max} onClick={() => onChange([...items, ""])} className={addBtn}>
        + {placeholder.toLowerCase()}
      </button>
    </div>
  );
}

export function ExtraGameEditor({ game, photoCount, onChange }: Props) {
  switch (game.type) {
    case "kartu":
      return (
        <div className={box}>
          <Field title="Judul ajakan" value={game.prompt} max={MAX_PROMPT_LENGTH} onChange={(prompt) => onChange({ ...game, prompt })} />
          <ListEditor
            title="Pesan di tiap kartu"
            items={game.messages}
            min={2}
            max={MAX_CARDS}
            length={MAX_STATEMENT_LENGTH}
            placeholder="Kartu"
            onChange={(messages) => onChange({ ...game, messages })}
          />
        </div>
      );
    case "gosok":
      return (
        <div className={box}>
          <Field title="Judul ajakan" value={game.prompt} max={MAX_PROMPT_LENGTH} onChange={(prompt) => onChange({ ...game, prompt })} />
          <div className="mt-3">
            <Field title="Pesan rahasia" value={game.secret} max={MAX_SECRET_LENGTH} placeholder="Yang muncul setelah digosok" onChange={(secret) => onChange({ ...game, secret })} />
          </div>
        </div>
      );
    case "roda":
      return (
        <div className={box}>
          <Field title="Judul ajakan" value={game.prompt} max={MAX_PROMPT_LENGTH} onChange={(prompt) => onChange({ ...game, prompt })} />
          <ListEditor
            title="Isi roda (hadiah atau janji)"
            items={game.segments}
            min={3}
            max={MAX_SEGMENTS}
            length={MAX_SEGMENT_LENGTH}
            placeholder="Janji"
            onChange={(segments) => onChange({ ...game, segments })}
          />
        </div>
      );
    case "kata":
      return (
        <div className={box}>
          <label className={label}>
            Kata rahasia (3–{MAX_WORD_LENGTH} huruf, tanpa spasi)
            <input
              type="text"
              value={game.word}
              maxLength={MAX_WORD_LENGTH}
              autoCapitalize="characters"
              placeholder="Contoh: BAKSO"
              onChange={(e) => onChange({ ...game, word: cleanWord(e.target.value) })}
              className={`${input} mt-1 w-full uppercase tracking-widest`}
            />
          </label>
          <div className="mt-3">
            <Field title="Petunjuk" value={game.hint} max={MAX_HINT_LENGTH} placeholder="Makanan favorit kita" onChange={(hint) => onChange({ ...game, hint })} />
          </div>
        </div>
      );
    case "angka":
      return (
        <div className={box}>
          <Field title="Pertanyaan" value={game.prompt} max={MAX_PROMPT_LENGTH} onChange={(prompt) => onChange({ ...game, prompt })} />
          <label className={`${label} mt-3`}>
            Jawaban (angka 1–999)
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={999}
              value={game.answer || ""}
              placeholder="Contoh: 17"
              onChange={(e) => {
                const n = Math.trunc(Number(e.target.value));
                onChange({ ...game, answer: n >= 1 && n <= 999 ? n : 0 });
              }}
              className={`${input} mt-1 w-full`}
            />
          </label>
        </div>
      );
    case "sepaham":
      return (
        <div className={box}>
          <div className="space-y-3">
            {game.items.map((item, i) => {
              const set = (patch: Partial<typeof item>) =>
                onChange({ ...game, items: game.items.map((x) => (x.id === item.id ? { ...x, ...patch } : x)) });
              return (
                <fieldset key={item.id} className="rounded-xl border-[3px] border-ink bg-paper px-3 pb-3 pt-1">
                  <legend className="ml-1 px-1 text-[10px] font-bold uppercase">Pertanyaan {i + 1}</legend>
                  <div className="space-y-2">
                    {(["a", "b"] as const).map((key, side) => (
                      <div key={key} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`pick-${item.id}`}
                          checked={item.pick === side}
                          onChange={() => set({ pick: side as 0 | 1 })}
                          aria-label={`Jawabanku pilihan ${key.toUpperCase()}`}
                          className="size-5 shrink-0 accent-black"
                        />
                        <input
                          type="text"
                          value={item[key]}
                          maxLength={MAX_CHOICE_LENGTH}
                          placeholder={`Pilihan ${key.toUpperCase()}`}
                          onChange={(e) => set({ [key]: e.target.value })}
                          className={input}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[10px] font-bold text-ink-soft">Bulatan terisi = pilihanmu sendiri.</p>
                  {game.items.length > 1 && (
                    <button type="button" onClick={() => onChange({ ...game, items: game.items.filter((x) => x.id !== item.id) })} className={addBtn}>
                      Hapus pertanyaan
                    </button>
                  )}
                </fieldset>
              );
            })}
          </div>
          <button
            type="button"
            disabled={game.items.length >= MAX_AGREE_ITEMS}
            onClick={() => onChange({ ...game, items: [...game.items, createAgreeItem()] })}
            className={addBtn}
          >
            + pertanyaan
          </button>
        </div>
      );
    case "puzzle":
      return (
        <Note>
          {photoCount >= 1
            ? "Pakai foto pertama dari bagian Foto, dipecah jadi 9 kotak geser."
            : "Tambah minimal 1 foto di bagian Foto supaya permainan ini bisa dimainkan."}
        </Note>
      );
    case "pasangan":
      return <Note>Tanpa isian. Dia mencocokkan 6 pasang kartu bergambar.</Note>;
    case "tangkap":
      return <Note>Tanpa isian. Hati berjatuhan selama 20 detik, skornya muncul untuknya.</Note>;
    case "ketuk":
      return <Note>Tanpa isian. Dia mengetuk secepat mungkin selama 10 detik.</Note>;
  }
}
