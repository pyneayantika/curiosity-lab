import { ReadAloudButton } from "@/components/ReadAloudButton";
import type { AskAnswer } from "@/lib/ai/schema";

/** Pip's answer. Every field here was produced and checked by our server. */
export function AnswerCard({ answer }: { answer: AskAnswer }) {
  const spoken = [answer.name, answer.answer, answer.funFact, answer.safetyNote, answer.wonderQuestion]
    .filter(Boolean)
    .join(". ");
  return (
    <article aria-live="polite" className="flex flex-col gap-3 rounded-xl bg-white p-4 ring-2 ring-green-200">
      {answer.name ? <h2 className="text-2xl font-bold text-green-900">{answer.name}</h2> : null}
      <p className="text-xl leading-relaxed">{answer.answer}</p>
      {answer.funFact ? (
        <p className="rounded-lg bg-yellow-50 p-3 text-lg">
          <span className="font-bold">✨ Fun fact: </span>
          {answer.funFact}
        </p>
      ) : null}
      {answer.safetyNote ? (
        <p className="rounded-lg bg-orange-100 p-3 text-lg font-semibold text-orange-900">✋ {answer.safetyNote}</p>
      ) : null}
      {answer.wonderQuestion ? (
        <p className="rounded-lg bg-sky-50 p-3 text-lg">
          <span className="font-bold">🤔 </span>
          {answer.wonderQuestion}
        </p>
      ) : null}
      {answer.mission ? (
        <p className="rounded-lg bg-green-50 p-3 text-lg">
          <span className="font-bold">🧭 Try this: </span>
          {answer.mission}
        </p>
      ) : null}
      <ReadAloudButton text={spoken} />
    </article>
  );
}
