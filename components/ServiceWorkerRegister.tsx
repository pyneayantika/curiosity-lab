"use client";

import { useEffect } from "react";

/** Registers the offline helper (public/sw.js) in production builds only. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) {
      return;
    }
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Not critical: the app works without it, only offline support is lost.
    });
  }, []);
  return null;
}
