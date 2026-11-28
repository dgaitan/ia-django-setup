/** Props of each Inertia page, matching what its Django view sends. */

import type { Note } from "./index";

export interface HomeProps {
  app_name: string;
}

export interface LoginProps {
  next: string;
}

export interface NotesIndexProps {
  notes: Note[];
}
