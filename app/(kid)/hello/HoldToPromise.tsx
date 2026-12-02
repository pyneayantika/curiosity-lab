"use client";

import { useEffect, useRef, useState } from "react";

const HOLD_MS = 1600;

/**
 * Press and hold the big thumbs-up while the promise is read. Works with touch, mouse and keyboard
 * (hold Space or Enter), and a tap alternative for children who cannot hold.
 */
export function HoldToPromise({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [hint, setHint] = useState(false);
  const start = useRef<number | null>(null);
  const frame = useRef<number | null>(null);
  const done = useRef(false);

  useEffect(() => () => {
    if (frame.current) cancelAnimationFrame(frame.current);
  }, []);

  function tick() {
    if (start.current === null) return;
    const p = Math.min(1, (performance.now() - start.current) / HOLD_MS);
    setProgress(p);
    if (p >= 1) {
      done.current = true;
      start.current = null;
      onDone();
      return;
    }
    frame.current = requestAnimationFrame(tick);
  }

  function begin() {
    if (done.current || start.current !== null) return;
    setHint(false);
    start.current = performance.now();
    frame.current = requestAnimationFrame(tick);
  }

  function release() {
    if (done.current || start.current === null) return;
    start.current = null;
    if (frame.current) cancelAnimationFrame(frame.current);
    setProgress(0);
    setHint(true);
  }

  const degrees = Math.round(progress * 360);
  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        aria-label="Hold to make the Explorer Promise"
        onPointerDown={begin}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            begin();
          }
        }}
        onKeyUp={release}
        onContextMenu={(e) => e.preventDefault()}
        className="relative flex size-36 touch-none items-center justify-center rounded-full text-6xl select-none focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-forest-900"
        style={{ background: `conic-gradient(var(--color-leaf-600) ${degrees}deg, var(--color-mint-200) ${degrees}deg)` }}
      >
        <span className="flex size-28 items-center justify-center rounded-full bg-white shadow-inner">
          <span aria-hidden="true">{progress >= 1 ? "✨" : "👍"}</span>
        </span>
      </button>
      <p className="text-center text-lg font-semibold text-forest-900" aria-live="polite">
        {hint ? "Keep holding… almost there!" : "Hold the thumb until the circle is full"}
      </p>
      <button type="button" onClick={() => { done.current = true; onDone(); }} className="btn-ghost">
        Tap here instead
      </button>
    </div>
  );
}
