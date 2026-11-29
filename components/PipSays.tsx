import type { ReactNode } from "react";
import { Pip } from "./Pip";

type PipSaysProps = {
  children: ReactNode;
  mood?: "hello" | "celebrate";
};

/** Pip with a speech bubble. The bubble text is what screen readers read. */
export function PipSays({ children, mood = "hello" }: PipSaysProps) {
  return (
    <div className="flex items-end gap-2">
      <Pip mood={mood} />
      <div className="relative rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-lg font-medium shadow-sm ring-2 ring-green-200">
        <span className="sr-only">Pip says: </span>
        {children}
      </div>
    </div>
  );
}
