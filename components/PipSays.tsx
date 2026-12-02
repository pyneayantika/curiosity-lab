import type { ReactNode } from "react";
import { Pip, type PipMood } from "./Pip";
import { SpeakButton } from "./SpeakButton";

type PipSaysProps = {
  children: ReactNode;
  mood?: PipMood;
  /** When given, a 🔊 button reads this text aloud (kid screens). */
  speak?: string;
  size?: number;
};

/** Pip with a speech bubble. The bubble text is what screen readers read. */
export function PipSays({ children, mood = "hello", speak, size = 76 }: PipSaysProps) {
  return (
    <div className="flex items-end gap-2">
      <Pip mood={mood} size={size} />
      <div className="relative flex flex-1 items-start gap-2 rounded-3xl rounded-bl-md bg-white px-4 py-3 text-lg font-semibold leading-snug text-ink-900 shadow-[0_2px_0_rgba(20,83,45,0.08)] ring-2 ring-mint-200">
        <p className="flex-1">
          <span className="sr-only">Pip says: </span>
          {children}
        </p>
        {speak ? <SpeakButton text={speak} label="Hear Pip" /> : null}
      </div>
    </div>
  );
}
