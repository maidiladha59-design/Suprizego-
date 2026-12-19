import { MAX_REASONS, MAX_REASON_LENGTH } from "@/lib/editor";

const buttonClass =
  "h-[42px] rounded-xl border-[3px] border-ink px-4 font-display text-[0.85rem] uppercase text-ink shadow-[4px_4px_0_0_#111] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none";

export function ReasonsSection({
  title,
  values,
  examples,
  onChange,
  labels,
  subtitle,
}: {
  labels?: readonly string[];
  subtitle?: string;
  title: string;
  values: string[];
  examples: readonly string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <section className="rounded-[1.25rem] border-4 border-ink bg-white p-5 text-ink shadow-[6px_6px_0_0_#111]">
      <h2 className="font-display text-2xl uppercase leading-8">{title}</h2>
      <p className="mt-1 text-sm font-bold leading-5">
        {subtitle ?? "Boleh dikosongkan. Tiap isian jadi satu kartu yang dibalik penerima."}
      </p>
      <div className="mt-4 space-y-3">
        {values.map((value, index) => (
          <label key={index} className="block">
            {labels?.[index] ? <span className="mb-1 block text-xs font-bold uppercase">{labels[index]}</span> : null}
            <input
              value={value}
              maxLength={MAX_REASON_LENGTH}
              aria-label={labels?.[index] ?? `Kartu kejutan ${index + 1}`}
              placeholder={labels?.[index] ?? `Kartu ${index + 1}`}
              onChange={(event) =>
                onChange(values.map((item, i) => (i === index ? event.target.value : item)))
              }
              className="h-14 w-full rounded-[14px] border-4 border-ink bg-white px-4 text-base placeholder:text-ink-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
            />
          </label>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        {labels ? null : <button
          type="button"
          disabled={values.length >= MAX_REASONS}
          onClick={() => onChange([...values, ""])}
          className={`${buttonClass} bg-lime`}
        >
          + Tambah kartu
        </button>}
        <button
          type="button"
          disabled={values.length > 0 && values.every((item) => item.trim())}
          onClick={() =>
            onChange(
              Array.from(
                { length: Math.max(values.length, examples.length) },
                (_, i) => values[i]?.trim() || examples[i] || "",
              ),
            )
          }
          className={`${buttonClass} bg-paper`}
        >
          Pakai contoh isi
        </button>
      </div>
    </section>
  );
}
