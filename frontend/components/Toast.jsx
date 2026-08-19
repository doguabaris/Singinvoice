"use client";

import { useEffect } from "react";
import { Icon } from "./Icon";

export function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(onClose, 3500);
    return () => window.clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div className={`toast toast-${toast.type || "success"}`} role="status">
      <Icon name={toast.type === "error" ? "alert" : "check"} size={19} />
      <span>{toast.message}</span>
      <button type="button" onClick={onClose} aria-label="Close notification"><Icon name="close" size={16} /></button>
    </div>
  );
}

