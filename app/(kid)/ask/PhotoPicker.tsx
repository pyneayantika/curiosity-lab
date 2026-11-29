"use client";

import { useId } from "react";

type PhotoPickerProps = {
  previewUrl: string | null;
  onPick: (file: File) => void;
  onRemove: () => void;
};

/** Opens the back camera (or the gallery). Always reminds the child: plants and animals only. */
export function PhotoPicker({ previewUrl, onPick, onRemove }: PhotoPickerProps) {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-2">
      <p id={`${inputId}-note`} className="rounded-lg bg-orange-100 p-3 text-base font-semibold text-orange-900">
        📷 Take a photo of the plant or animal only. No people, please!
      </p>
      {previewUrl ? (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- a local preview, not a hosted image */}
          <img src={previewUrl} alt="Your photo" className="size-24 rounded-lg object-cover" />
          <button
            type="button"
            onClick={onRemove}
            className="min-h-11 rounded-lg px-3 text-base text-slate-700 underline focus-visible:outline-4 focus-visible:outline-green-900"
          >
            Remove photo
          </button>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg bg-green-800 px-5 text-lg font-semibold text-white focus-within:outline-4 focus-within:outline-green-900"
        >
          📷 Take a photo
          <input
            id={inputId}
            type="file"
            accept="image/*"
            capture="environment"
            aria-describedby={`${inputId}-note`}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onPick(file);
              event.target.value = "";
            }}
          />
        </label>
      )}
    </div>
  );
}
