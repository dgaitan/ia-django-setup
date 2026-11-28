import { Head, router } from "@inertiajs/react";

import { NoteForm } from "@/components/organisms/NoteForm";
import { NoteList } from "@/components/organisms/NoteList";
import type { Note } from "@/types";
import type { NotesIndexProps } from "@/types/pages";

export default function NotesIndex({ notes }: NotesIndexProps) {
  function remove(note: Note) {
    router.post(`/notes/${note.id}/delete/`);
  }

  return (
    <>
      <Head title="Notes" />
      <div className="grid gap-8">
        <NoteForm />
        <section aria-labelledby="notes-heading" className="grid gap-4">
          <h2 id="notes-heading" className="text-xl font-semibold">
            Your notes
          </h2>
          <NoteList notes={notes} onDelete={remove} />
        </section>
      </div>
    </>
  );
}
