import { AGE_BANDS } from "@/lib/children/profile";

type AgeBandPickerProps = {
  error?: string;
  selected?: string;
};

export function AgeBandPicker({ error, selected }: AgeBandPickerProps) {
  return (
    <fieldset
      className="flex flex-col gap-2"
      aria-invalid={Boolean(error)}
      aria-describedby={error ? "ageBand-error" : undefined}
    >
      <legend className="mb-2 font-display text-xl font-bold text-forest-900">Age group</legend>
      <div className="grid grid-cols-2 gap-2">
        {AGE_BANDS.map((band) => (
          <label key={band.id}>
            <input type="radio" name="ageBand" value={band.id} defaultChecked={selected === band.id} className="peer sr-only" required />
            <span className="flex min-h-12 items-center justify-center rounded-2xl border-2 border-slate-300 bg-white px-2 text-lg peer-checked:border-forest-800 peer-checked:bg-mint-100 peer-checked:font-semibold peer-focus-visible:outline-4 peer-focus-visible:outline-forest-900">
              {band.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
