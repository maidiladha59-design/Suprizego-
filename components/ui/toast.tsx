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
  /** Lama tampil dalam milidetik (maksimal 2500 supaya tidak lama menutupi halaman). */
  duration?: number;
};

type Toast = ToastInput & { id: number; leaving?: boolean };

const MAX_DURATION = 2500;
const LEAVE_MS = 260;

const ToastContext = createContext<{ push: (toast: ToastInput) => void }>({
  push: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

/**
 * Notifikasi kecil: satu pil di tengah atas, satu baris teks, tidak bisa disentuh
 * (tidak menghalangi tombol di bawahnya), hilang cepat. Notifikasi baru menggantikan yang lama.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const counter = useRef(0);
  const timers = useRef<number[]>([]);

  const push = useCallback((input: ToastInput) => {
    timers.current.forEach((timer: number) => window.clearTimeout(timer));
    timers.current = [];
    counter.current += 1;
    const id = counter.current;
    setToast({ ...input, id });
    const life = Math.min(input.duration ?? MAX_DURATION, MAX_DURATION);
    timers.current.push(
      window.setTimeout(() => setToast((current: Toast | null) => (current?.id === id ? { ...current, leaving: true } : current)), life),
      window.setTimeout(() => setToast((current: Toast | null) => (current?.id === id ? null : current)), life + LEAVE_MS),
    );
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center px-3 pt-[max(0.5rem,env(safe-area-inset-top))]"
      >
        {toast ? (
          <div
            key={toast.id}
            data-leaving={toast.leaving ? "true" : undefined}
            className="sg-toast flex max-w-[min(20rem,calc(100vw-1.5rem))] items-center gap-2 rounded-full border-[2.5px] border-ink bg-paper py-1 pr-3.5 pl-1.5 text-ink shadow-[2px_2px_0_0_#111]"
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun">
              <SgIcon name={toast.icon ?? "star"} className="size-4" />
            </span>
            <p className="min-w-0 truncate text-[11px] font-bold leading-4">
              <span className="font-display uppercase">{toast.title}</span>
            </p>
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}
