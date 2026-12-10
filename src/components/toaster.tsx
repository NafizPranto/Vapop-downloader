"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, Info, XCircle } from "lucide-react";

type ToastVariant = "success" | "error" | "info";
type ToastItem = { id: number; message: string; variant: ToastVariant };

const ICONS: Record<ToastVariant, typeof Info> = {
  success: CircleCheck,
  error: XCircle,
  info: Info,
};

const STYLES: Record<ToastVariant, string> = {
  success: "border-emerald-300/30 text-emerald-200",
  error: "border-rose-300/30 text-rose-200",
  info: "border-sky-300/30 text-sky-200",
};

export default function Toaster() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    let id = 0;
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<{ message: string; variant: ToastVariant }>).detail;
      if (!detail?.message) return;
      const item: ToastItem = { id: ++id, message: detail.message, variant: detail.variant ?? "info" };
      setToasts((prev) => [...prev.slice(-2), item]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== item.id));
      }, 4200);
    };
    window.addEventListener("vapor:toast", onToast);
    return () => window.removeEventListener("vapor:toast", onToast);
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-[60] flex w-full max-w-md -translate-x-1/2 flex-col items-center gap-2 px-4"
    >
      <AnimatePresence>
        {toasts.map((item) => {
          const Icon = ICONS[item.variant];
          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 22, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.95 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto flex w-auto max-w-full items-center gap-2.5 rounded-xl border bg-[#0b1120]/90 px-4 py-2.5 text-[13px] font-medium shadow-[0_16px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl ${STYLES[item.variant]}`}
            >
              <Icon size={16} className="shrink-0" />
              <span className="text-slate-100/95">{item.message}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
