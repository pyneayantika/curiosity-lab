import { Pip } from "../Pip";

/**
 * Original hero illustration: two children (seen from behind) and Pip with a magnifier,
 * looking at a big leaf on a Pune balcony. Flat, inline SVG, decorative.
 */
export function HeroScene() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md">
      <svg viewBox="0 0 400 340" className="w-full">
        <path d="M40 120 C40 40 140 10 220 30 C320 55 390 120 370 210 C350 300 240 330 150 310 C60 290 40 200 40 120 Z" fill="#99f6e4" />
        <path d="M80 70 C120 20 220 20 260 60 C230 70 160 90 80 70 Z" fill="#d1fae5" />
        <circle cx="330" cy="70" r="26" fill="#fcd34d" />
        <rect x="20" y="250" width="360" height="12" rx="6" fill="#166534" />
        {[40, 90, 140, 190, 240, 290, 340].map((x) => (
          <rect key={x} x={x} y="262" width="8" height="60" rx="4" fill="#166534" />
        ))}
        <rect x="20" y="318" width="360" height="10" rx="5" fill="#166534" />
        <path d="M250 250 L265 200 L305 200 L320 250 Z" fill="#c2410c" />
        <path d="M285 200 C285 160 270 130 240 110" stroke="#15803d" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M240 110 C200 80 170 110 175 140 C205 150 235 135 240 110 Z" fill="#22c55e" />
        <circle cx="205" cy="122" r="6" fill="#99f6e4" />
        <circle cx="218" cy="134" r="4" fill="#99f6e4" />
        <path d="M285 170 C320 140 350 155 345 180 C320 190 300 185 285 170 Z" fill="#4ade80" />
        <g>
          <rect x="70" y="190" width="70" height="62" rx="30" fill="#c2410c" />
          <circle cx="105" cy="170" r="30" fill="#1f2937" />
          <circle cx="78" cy="160" r="12" fill="#1f2937" />
          <circle cx="132" cy="160" r="12" fill="#1f2937" />
        </g>
        <g>
          <rect x="150" y="196" width="66" height="56" rx="28" fill="#0c4a6e" />
          <circle cx="183" cy="178" r="27" fill="#78350f" />
          <path d="M160 168 C170 150 200 150 208 168 Z" fill="#451a03" />
        </g>
      </svg>
      <div className="absolute top-[34%] right-[8%] w-[26%]">
        <Pip mood="curious" size={110} className="h-auto w-full" />
      </div>
    </div>
  );
}
