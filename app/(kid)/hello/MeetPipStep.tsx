import { PipSays } from "@/components/PipSays";

/** Step 2: Pip asks the child to be its partner. One positive answer only. */
export function MeetPipStep({ nickname, onNext }: { nickname: string; onNext: () => void }) {
  const line = `Hello, ${nickname}! I'm Pip, a nature detective. The world outside is full of mysteries. Will you be my partner?`;
  return (
    <div className="flex flex-col gap-8">
      <PipSays mood="curious" size={110} speak={line}>
        {line}
      </PipSays>
      <button type="button" onClick={onNext} className="btn btn-primary text-2xl">
        Yes! 🙌
      </button>
    </div>
  );
}
