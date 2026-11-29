type PipProps = {
  mood?: "hello" | "celebrate";
  size?: number;
};

/**
 * Pip, Curiosity Lab's guide: an original little leaf-green bird with a sprout on its head.
 * Drawn in code (no image download). Decorative: the words next to Pip carry the meaning.
 */
export function Pip({ mood = "hello", size = 72 }: PipProps) {
  const celebrating = mood === "celebrate";
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 ${celebrating ? "pip-celebrate" : "pip-hello"}`}
    >
      {/* sprout */}
      <path d="M50 18 C50 10 50 8 50 6" stroke="#166534" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M50 10 C42 2 34 6 36 12 C40 14 46 13 50 10 Z" fill="#4ade80" />
      <path d="M50 9 C57 1 66 4 64 10 C60 13 54 12 50 9 Z" fill="#22c55e" />
      {/* body */}
      <circle cx="50" cy="56" r="36" fill="#22c55e" />
      <ellipse cx="50" cy="68" rx="22" ry="18" fill="#bbf7d0" />
      {/* wings: up when celebrating */}
      {celebrating ? (
        <>
          <ellipse cx="16" cy="44" rx="8" ry="15" transform="rotate(-35 16 44)" fill="#15803d" />
          <ellipse cx="84" cy="44" rx="8" ry="15" transform="rotate(35 84 44)" fill="#15803d" />
        </>
      ) : (
        <>
          <ellipse cx="17" cy="62" rx="7" ry="14" transform="rotate(20 17 62)" fill="#15803d" />
          <ellipse cx="83" cy="62" rx="7" ry="14" transform="rotate(-20 83 62)" fill="#15803d" />
        </>
      )}
      {/* eyes */}
      <circle cx="38" cy="47" r="10" fill="#ffffff" />
      <circle cx="62" cy="47" r="10" fill="#ffffff" />
      <circle cx="40" cy="48" r="5.5" fill="#1f2937" />
      <circle cx="64" cy="48" r="5.5" fill="#1f2937" />
      <circle cx="42" cy="46" r="1.8" fill="#ffffff" />
      <circle cx="66" cy="46" r="1.8" fill="#ffffff" />
      {/* beak */}
      <path d="M45 58 L55 58 L50 66 Z" fill="#f59e0b" />
      {/* cheeks */}
      <circle cx="30" cy="60" r="4" fill="#fda4af" opacity="0.7" />
      <circle cx="70" cy="60" r="4" fill="#fda4af" opacity="0.7" />
      {/* feet */}
      <path d="M42 91 l-3 5 M42 91 l0 6 M42 91 l3 5 M58 91 l-3 5 M58 91 l0 6 M58 91 l3 5" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
