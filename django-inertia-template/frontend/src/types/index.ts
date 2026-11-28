/**
 * Types mirroring what the Django views send as Inertia props.
 * Keep them in sync with the `props=` of each view (and the field whitelists in the views).
 */

export interface AuthUser {
  id: number;
  username: string;
}

export interface Note {
  id: number;
  title: string;
  body: string;
  created_at: string;
}

/** Validation errors shaped as `{ field: message }`; `__all__` holds non-field errors. */
export type FormErrors = Record<string, string>;
