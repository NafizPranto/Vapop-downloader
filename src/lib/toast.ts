"use client";

/** Fire a toast from anywhere in the client tree. */
export function toast(
  message: string,
  variant: "success" | "error" | "info" = "info",
): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("vapor:toast", { detail: { message, variant } }),
  );
}
