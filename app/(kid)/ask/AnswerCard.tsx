import { ReadAloudButton } from "@/components/ReadAloudButton";
import type { AskAnswer } from "@/lib/ai/schema";

/** Pip's answer. Every field here was produced and checked by our server. */
export function AnswerCard({ answer }: { answer: AskAnswer }) {
  const spoken = [answer.name, answer.answer, answer.funFact, answer.safetyNote, answer.wonderQuestion]
    .filter(Boolean)
    .join(". ");
  return (
    <article aria-live="polite" className="card pop-in flex flex-col gap-3">
      {answer.name ? <h2 className="kid-heading">{answer.name}</h2> : null}
      <p className="text-xl leading-relaxed">{answer.answer}</p>
      {answer.funFact ? (
        <p className="rounded-2xl bg-sun-100 p-3 text-lg text-sun-900">
          <span className="font-bold">✨ Fun fact: </span>
          {answer.funFact}
        </p>
      ) : null}
      {answer.safetyNote ? (
        <p className="rounded-2xl bg-sunset-100 p-3 text-lg font-bold text-sunset-800">✋ {answer.safetyNote}</p>
      ) : null}
      {answer.wonderQuestion ? (
        <p className="rounded-2xl bg-sky-100 p-3 text-lg text-sky-900">
          <span className="font-bold">🤔 </span>
          {answer.wonderQuestion}
        </p>
      ) : null}
      {answer.mission ? (
        <p className="rounded-2xl bg-mint-100 p-3 text-lg text-forest-900">
          <span className="font-bold">🧭 Try this: </span>
          {answer.mission}
        </p>
      ) : null}
      <ReadAloudButton text={spoken} />
    </article>
  );
}
