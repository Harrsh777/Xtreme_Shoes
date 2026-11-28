"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";

export function GlobalToast() {
  const { toast } = useStore();

  if (!toast) return null;

  return (
    <div
      className="toast on"
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        bottom: "24px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
      }}
    >
      <span>{toast}</span>
    </div>
  );
}
