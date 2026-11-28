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
      <legend className="mb-2 text-lg font-medium">Age group</legend>
      <div className="grid grid-cols-2 gap-2">
        {AGE_BANDS.map((band) => (
          <label key={band.id}>
            <input type="radio" name="ageBand" value={band.id} defaultChecked={selected === band.id} className="peer sr-only" required />
            <span className="flex min-h-12 items-center justify-center rounded-lg border-2 border-slate-300 px-2 text-lg peer-checked:border-green-800 peer-checked:bg-green-100 peer-checked:font-semibold peer-focus-visible:outline-4 peer-focus-visible:outline-green-900">
              {band.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
