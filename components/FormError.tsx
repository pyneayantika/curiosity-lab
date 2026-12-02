type FormErrorProps = {
  message?: string;
  id?: string;
};

/** Error text that screen readers announce as soon as it appears. Readable on any background. */
export function FormError({ message, id }: FormErrorProps) {
  if (!message) {
    return null;
  }
  return (
    <p id={id} role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-base font-semibold text-red-800">
      {message}
    </p>
  );
}
