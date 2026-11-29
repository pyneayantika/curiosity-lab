"use client";

import { useRef, useState, useSyncExternalStore } from "react";

/** The browser's speech-to-text. Not in TypeScript's built-in types, so described here. */
type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionConstructor = new () => Recognition;

function getRecognition(): RecognitionConstructor | null {
  const w = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const subscribe = () => () => {};
const isSupported = () => getRecognition() !== null;
const notOnServer = () => false;

type VoiceButtonProps = {
  onHeard: (text: string) => void;
};

/** Tap, speak, and the words appear in the question box. Hidden if the phone cannot do it. */
export function VoiceButton({ onHeard }: VoiceButtonProps) {
  const supported = useSyncExternalStore(subscribe, isSupported, notOnServer);
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);

  if (!supported) {
    return null;
  }

  function toggle() {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const Ctor = getRecognition();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript;
      if (text) onHeard(text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognition.current = rec;
    setListening(true);
    rec.start();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={listening}
      className="min-h-12 flex-1 rounded-lg border-2 border-green-800 bg-white px-3 text-lg font-semibold text-green-900 focus-visible:outline-4 focus-visible:outline-green-900"
    >
      {listening ? "👂 Listening... tap to stop" : "🎤 Speak"}
    </button>
  );
}
