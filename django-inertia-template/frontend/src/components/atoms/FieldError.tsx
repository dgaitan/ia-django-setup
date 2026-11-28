interface FieldErrorProps {
  id?: string;
  message?: string;
}

/** Shows a validation message below a field; renders nothing when there is no error. */
export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}
