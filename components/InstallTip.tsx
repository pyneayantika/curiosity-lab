"use client";

import { useEffect, useState } from "react";

/** Chrome's install prompt event (not in TypeScript's built-in types). */
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const DISMISS_KEY = "cl_install_tip_dismissed";

function readDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function isStandalone(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches;
}

function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/**
 * Parent page only: suggests installing the app. Uses Chrome's install prompt on Android,
 * and shows the Share > Add to Home Screen steps on iPhone. Hidden once installed or dismissed.
 */
export function InstallTip() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [mode, setMode] = useState<"hidden" | "android" | "ios">("hidden");

  useEffect(() => {
    if (isStandalone() || readDismissed()) return;
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
      setMode("android");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    const timer = window.setTimeout(() => {
      if (isIos()) setMode("ios");
    }, 0);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.clearTimeout(timer);
    };
  }, []);

  if (mode === "hidden") {
    return null;
  }

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Private mode: the tip simply shows again next time.
    }
    setMode("hidden");
  }

  async function install() {
    if (!promptEvent) return;
    await promptEvent.prompt();
    await promptEvent.userChoice.catch(() => null);
    setPromptEvent(null);
    setMode("hidden");
  }

  return (
    <section aria-label="Install the app" className="flex flex-col gap-3 rounded-lg bg-green-50 p-4">
      <p className="text-lg font-semibold text-green-900">📲 Install Curiosity Lab on your phone</p>
      {mode === "android" ? (
        <p className="text-base">One tap to open it, like any other app.</p>
      ) : (
        <p className="text-base">
          In Safari, tap the <strong>Share</strong> button, then <strong>Add to Home Screen</strong>.
        </p>
      )}
      <div className="flex gap-2">
        {mode === "android" ? (
          <button
            type="button"
            onClick={install}
            className="min-h-11 flex-1 rounded-lg bg-green-800 px-4 text-base font-semibold text-white focus-visible:outline-4 focus-visible:outline-green-900"
          >
            Install app
          </button>
        ) : null}
        <button
          type="button"
          onClick={dismiss}
          className="min-h-11 flex-1 rounded-lg px-4 text-base text-slate-700 underline focus-visible:outline-4 focus-visible:outline-green-900"
        >
          Not now
        </button>
      </div>
    </section>
  );
}
