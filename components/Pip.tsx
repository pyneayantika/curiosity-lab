export type PipMood = "hello" | "curious" | "thinking" | "celebrate" | "sleepy";

type PipProps = {
  mood?: PipMood;
  size?: number;
  className?: string;
};

const MOTION: Record<PipMood, string> = {
  hello: "pip-hello",
  curious: "pip-hello",
  thinking: "",
  celebrate: "pip-celebrate",
  sleepy: "",
};

/**
 * Pip, Curiosity Lab's guide: an original leaf-green bird with a sprout on its head.
 * Drawn in code (no image download). Decorative: the words next to Pip carry the meaning.
 */
export function Pip({ mood = "hello", size = 72, className = "" }: PipProps) {
  const wingsUp = mood === "celebrate";
  const eyesClosed = mood === "sleepy";
  const lookUp = mood === "thinking";
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 overflow-visible ${MOTION[mood]} ${className}`}
    >
      <path d="M50 18 C50 10 50 8 50 6" stroke="#166534" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M50 10 C42 2 34 6 36 12 C40 14 46 13 50 10 Z" fill="#4ade80" />
      <path d="M50 9 C57 1 66 4 64 10 C60 13 54 12 50 9 Z" fill="#22c55e" />
      <circle cx="50" cy="56" r="36" fill="#22c55e" />
      <ellipse cx="50" cy="68" rx="22" ry="18" fill="#bbf7d0" />
      {wingsUp ? (
        <>
          <ellipse cx="16" cy="44" rx="8" ry="15" transform="rotate(-35 16 44)" fill="#15803d" />
          <ellipse cx="84" cy="44" rx="8" ry="15" transform="rotate(35 84 44)" fill="#15803d" />
        </>
      ) : (
        <>
          <ellipse cx="17" cy="62" rx="7" ry="14" transform="rotate(20 17 62)" fill="#15803d" />
          <ellipse
            cx="83"
            cy={mood === "hello" ? 50 : 62}
            rx="7"
            ry="14"
            transform={mood === "hello" ? "rotate(-50 83 50)" : "rotate(-20 83 62)"}
            fill="#15803d"
          />
        </>
      )}
      {eyesClosed ? (
        <>
          <path d="M31 48 Q38 53 45 48" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M55 48 Q62 53 69 48" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="38" cy="47" r="10" fill="#ffffff" />
          <circle cx="62" cy="47" r="10" fill="#ffffff" />
          <circle cx={lookUp ? 40 : 40} cy={lookUp ? 43 : 48} r="5.5" fill="#1f2937" />
          <circle cx={lookUp ? 64 : 64} cy={lookUp ? 43 : 48} r="5.5" fill="#1f2937" />
          <circle cx="42" cy={lookUp ? 41 : 46} r="1.8" fill="#ffffff" />
          <circle cx="66" cy={lookUp ? 41 : 46} r="1.8" fill="#ffffff" />
        </>
      )}
      <path d="M45 58 L55 58 L50 66 Z" fill="#f59e0b" />
      <circle cx="30" cy="60" r="4" fill="#fda4af" opacity="0.7" />
      <circle cx="70" cy="60" r="4" fill="#fda4af" opacity="0.7" />
      <path
        d="M42 91 l-3 5 M42 91 l0 6 M42 91 l3 5 M58 91 l-3 5 M58 91 l0 6 M58 91 l3 5"
        stroke="#f59e0b"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {mood === "curious" ? (
        <g>
          <circle cx="86" cy="30" r="10" fill="#e0f2fe" stroke="#78350f" strokeWidth="3" />
          <path d="M79 37 L70 46" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
        </g>
      ) : null}
      {mood === "sleepy" ? (
        <text x="78" y="22" fontSize="14" fontWeight="700" fill="#14532d" className="zzz">
          z
        </text>
      ) : null}
    </svg>
  );
}
