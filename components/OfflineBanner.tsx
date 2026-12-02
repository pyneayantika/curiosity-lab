"use client";

import { useOnline } from "@/lib/pwa/use-online";

/** A calm note at the top of kid pages when the connection drops. */
export function OfflineBanner() {
  const online = useOnline();
  if (online) {
    return null;
  }
  return (
    <p role="status" className="rounded-2xl bg-slate-200 p-3 text-base font-semibold text-slate-800">
      📶 You&apos;re offline. Today&apos;s Spark still works! Saving and asking Pip need the internet.
    </p>
  );
}
