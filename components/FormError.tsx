type FormErrorProps = {
  message?: string;
  id?: string;
};

/** Error text that screen readers announce as soon as it appears. */
export function FormError({ message, id }: FormErrorProps) {
  if (!message) {
    return null;
  }
  return (
    <p id={id} role="alert" className="text-base font-medium text-red-800">
      {message}
    </p>
  );
}
