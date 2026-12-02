/** Onboarding progress as little leaf shapes, not numbers. Screen readers hear "Step 3 of 7". */
export function StepDots({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5" role="img" aria-label={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`h-3.5 w-5 rounded-[60%_0] transition-colors ${i < step ? "bg-leaf-600" : "bg-mint-200"}`}
        />
      ))}
    </div>
  );
}
