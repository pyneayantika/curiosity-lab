import { AVATARS } from "@/lib/children/profile";

type AvatarPickerProps = {
  error?: string;
  selected?: string;
};

/** Grid of large emoji choices. Each is a real radio button, so it works with screen readers. */
export function AvatarPicker({ error, selected }: AvatarPickerProps) {
  return (
    <fieldset
      className="flex flex-col gap-2"
      aria-invalid={Boolean(error)}
      aria-describedby={error ? "avatar-error" : undefined}
    >
      <legend className="mb-2 text-lg font-medium">Pick an avatar</legend>
      <div className="grid grid-cols-5 gap-2">
        {AVATARS.map((avatar) => (
          <label key={avatar.id} className="relative">
            <input type="radio" name="avatar" value={avatar.id} defaultChecked={selected === avatar.id} className="peer sr-only" required />
            <span
              aria-hidden="true"
              className="flex aspect-square min-h-12 items-center justify-center rounded-lg border-2 border-slate-300 text-3xl peer-checked:border-green-800 peer-checked:bg-green-100 peer-focus-visible:outline-4 peer-focus-visible:outline-green-900"
            >
              {avatar.emoji}
            </span>
            <span className="sr-only">{avatar.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
