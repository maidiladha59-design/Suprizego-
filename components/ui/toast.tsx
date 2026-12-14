"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SgIcon, type SgIconName } from "./sg-icons";

export type ToastInput = {
  title: string;
  text?: string;
  icon?: SgIconName;
  /** Lama tampil dalam milidetik (bawaan 5000). */
  duration?: number;
};

type Toast = ToastInput & { id: number; leaving?: boolean };

const MAX_VISIBLE = 3;
const LEAVE_MS = 260;

const ToastContext = createContext<{ push: (toast: ToastInput) => void }>({
  push: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), LEAVE_MS);
  }, []);

  const push = useCallback(
    (input: ToastInput) => {
      counter.current += 1;
      const id = counter.current;
      setToasts((list) => [...list.slice(-(MAX_VISIBLE - 1)), { ...input, id }]);
      window.setTimeout(() => dismiss(id), input.duration ?? 5000);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-start sm:p-5"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            data-leaving={toast.leaving ? "true" : undefined}
            className="sg-toast pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border-[3px] border-ink bg-paper p-3 text-ink shadow-[4px_4px_0_0_#111]"
          >
            <span className="sg-toast-icon grid size-11 shrink-0 place-items-center rounded-xl border-[3px] border-ink bg-sun">
              <SgIcon name={toast.icon ?? "star"} className="size-7" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="font-display text-xs uppercase leading-4">{toast.title}</p>
              {toast.text ? (
                <p className="mt-0.5 text-[12px] font-bold leading-4 text-ink-soft">{toast.text}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className="grid size-7 shrink-0 place-items-center rounded-lg border-2 border-ink bg-white font-display text-sm leading-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
