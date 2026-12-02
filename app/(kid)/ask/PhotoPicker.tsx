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
      <p id={`${inputId}-note`} className="rounded-2xl bg-sunset-100 p-3 text-base font-bold text-sunset-800">
        📷 Take a photo of the plant or animal only. No people, please!
      </p>
      {previewUrl ? (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- a local preview, not a hosted image */}
          <img src={previewUrl} alt="Your photo" className="size-24 rounded-2xl object-cover ring-4 ring-white" />
          <button
            type="button"
            onClick={onRemove}
            className="btn-ghost"
          >
            Remove photo
          </button>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className="btn btn-green cursor-pointer focus-within:outline-4 focus-within:outline-forest-900"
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
