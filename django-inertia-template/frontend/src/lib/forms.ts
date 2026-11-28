import type { FormErrors } from "@/types";

/**
 * Django reports non-field errors (e.g. "wrong credentials") under the `__all__` key.
 * `useForm` types `errors` by field name, so read that key through this helper.
 */
export function nonFieldError(errors: object): string | undefined {
  return (errors as FormErrors).__all__;
}
