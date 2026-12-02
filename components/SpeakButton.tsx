"use client";

import { useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const hasSpeech = () => "speechSynthesis" in window;
const noSpeechOnServer = () => false;

/** Small 🔊 button that reads a line aloud with the phone's voice. Hidden if the phone cannot speak. */
export function SpeakButton({ text, label = "Read aloud" }: { text: string; label?: string }) {
  const supported = useSyncExternalStore(subscribe, hasSpeech, noSpeechOnServer);
  const [speaking, setSpeaking] = useState(false);
  if (!supported) return null;

  function speak() {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-IN";
    u.rate = 0.9;
    const voice = synth.getVoices().find((v) => v.lang === "en-IN");
    if (voice) u.voice = voice;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.speak(u);
    setSpeaking(true);
  }

  return (
    <button
      type="button"
      onClick={speak}
      aria-label={speaking ? "Stop reading" : label}
      aria-pressed={speaking}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-mint-100 text-xl focus-visible:outline-4 focus-visible:outline-forest-900"
    >
      <span aria-hidden="true">{speaking ? "⏹" : "🔊"}</span>
    </button>
  );
}
