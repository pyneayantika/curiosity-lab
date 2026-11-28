"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const hasSpeech = () => "speechSynthesis" in window;
const noSpeechOnServer = () => false;

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === "en-IN") ?? voices.find((v) => v.lang.startsWith("en"));
}

/** Reads the story aloud with the phone's own voice. Never starts by itself. */
export function ReadAloudButton({ text }: { text: string }) {
  const supported = useSyncExternalStore(subscribe, hasSpeech, noSpeechOnServer);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (hasSpeech()) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!supported) {
    return null;
  }

  function toggle() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 0.9;
    const voice = pickVoice();
    if (voice) {
      utterance.voice = voice;
    }
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(utterance);
    setSpeaking(true);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={speaking}
      className="min-h-12 w-full rounded-lg border-2 border-green-800 bg-white px-5 text-lg font-semibold text-green-900 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-green-900"
    >
      {speaking ? "⏹ Stop reading" : "🔊 Read to me"}
    </button>
  );
}
