"use client";

import { useEffect, useState } from "react";
import { FormError } from "@/components/FormError";
import { PipSays } from "@/components/PipSays";
import { ERROR_LINE, MAX_QUESTION_CHARS, type AskResponse } from "@/lib/ai/schema";
import { shrinkPhoto } from "@/lib/kid/shrink-photo";
import { OFFLINE_LINE } from "@/lib/pwa/use-online";
import { AnswerCard } from "./AnswerCard";
import { PhotoPicker } from "./PhotoPicker";
import { VoiceButton } from "./VoiceButton";

type Phase = { name: "asking" } | { name: "thinking" } | { name: "done"; response: AskResponse };

export function AskForm() {
  const [question, setQuestion] = useState("");
  const [usedVoice, setUsedVoice] = useState(false);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>({ name: "asking" });
  const [error, setError] = useState<string | undefined>();

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  async function pickPhoto(file: File) {
    setError(undefined);
    const small = await shrinkPhoto(file);
    if (small.type !== "image/jpeg" && small.type !== "image/png") {
      setError("Please use a JPEG or PNG photo.");
      return;
    }
    setPhoto(small);
    setPreviewUrl(URL.createObjectURL(small));
  }

  function reset() {
    setQuestion("");
    setUsedVoice(false);
    setPhoto(null);
    setPreviewUrl(null);
    setError(undefined);
    setPhase({ name: "asking" });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!question.trim() && !photo) {
      setError("Ask Pip a question or take a photo first!");
      return;
    }
    if (!navigator.onLine) {
      setError(OFFLINE_LINE);
      return;
    }
    setError(undefined);
    setPhase({ name: "thinking" });
    const body = new FormData();
    if (question.trim()) body.set("question", question.trim());
    body.set("inputType", photo ? "photo" : usedVoice ? "voice" : "text");
    if (photo) body.set("photo", photo, photo.type === "image/png" ? "photo.png" : "photo.jpg");
    try {
      const res = await fetch("/api/ask", { method: "POST", body });
      const data = (await res.json()) as AskResponse;
      setPhase({ name: "done", response: data });
    } catch {
      setPhase({ name: "done", response: { kind: "error", message: ERROR_LINE } });
    }
  }

  if (phase.name === "thinking") {
    return (
      <div role="status" aria-busy="true">
        <PipSays>Pip is thinking...</PipSays>
      </div>
    );
  }

  if (phase.name === "done") {
    const { response } = phase;
    return (
      <div className="flex flex-col gap-4">
        {response.kind === "answer" ? (
          <AnswerCard answer={response.answer} />
        ) : (
          <div role="status">
            <PipSays>{response.message}</PipSays>
          </div>
        )}
        {response.kind !== "limit" ? (
          <button
            type="button"
            onClick={reset}
            className="min-h-12 rounded-lg bg-green-800 px-5 text-lg font-semibold text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-green-900"
          >
            Ask another question
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <PhotoPicker
        previewUrl={previewUrl}
        onPick={pickPhoto}
        onRemove={() => {
          setPhoto(null);
          setPreviewUrl(null);
        }}
      />
      <label htmlFor="question" className="text-lg font-medium">
        Your question
      </label>
      <textarea
        id="question"
        name="question"
        rows={3}
        maxLength={MAX_QUESTION_CHARS}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Why do leaves change colour?"
        className="rounded-lg border-2 border-slate-400 p-3 text-lg focus:border-green-800 focus:outline-none"
      />
      <div className="flex gap-2">
        <VoiceButton
          onHeard={(text) => {
            setQuestion(text.slice(0, MAX_QUESTION_CHARS));
            setUsedVoice(true);
          }}
        />
      </div>
      <FormError message={error} />
      <button
        type="submit"
        className="min-h-12 rounded-lg bg-green-800 px-5 text-lg font-semibold text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-green-900"
      >
        Ask Pip
      </button>
    </form>
  );
}
