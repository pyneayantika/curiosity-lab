import { SpeakButton } from "@/components/SpeakButton";
import { HoldToPromise } from "./HoldToPromise";

const PROMISES = ["I will look closely.", "I will ask questions.", "I will be gentle with living things."];

/** Step 3: the Explorer Promise, made by holding the thumbs-up. */
export function PromiseStep({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-2">
        <h1 className="kid-heading">The Explorer Promise</h1>
        <SpeakButton text={`The Explorer Promise. ${PROMISES.join(" ")}`} />
      </div>
      <ul className="card flex flex-col gap-3">
        {PROMISES.map((line, i) => (
          <li key={line} className="flex items-center gap-3 text-xl font-bold text-forest-900">
            <span aria-hidden="true" className="text-2xl">{["👀", "❓", "🐞"][i]}</span>
            {line}
          </li>
        ))}
      </ul>
      <HoldToPromise onDone={onNext} />
    </div>
  );
}
