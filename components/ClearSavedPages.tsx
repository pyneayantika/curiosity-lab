"use client";

import { useEffect } from "react";

/** Must match PAGES_CACHE in public/sw.js. */
const PAGES_CACHE = "cl-pages-v1";

/**
 * Placed on signed-out pages (home, sign-in). Deletes the offline copy of Today so a child's
 * Spark page is not kept on the phone after a parent signs out.
 */
export function ClearSavedPages() {
  useEffect(() => {
    if ("caches" in window) {
      caches.delete(PAGES_CACHE).catch(() => {
        // Nothing saved, or storage blocked: nothing to clear.
      });
    }
  }, []);
  return null;
}
