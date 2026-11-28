import { NoteCard } from "@/components/molecules/NoteCard";
import type { Note } from "@/types";

interface NoteListProps {
  notes: Note[];
  onDelete: (note: Note) => void;
}

export function NoteList({ notes, onDelete }: NoteListProps) {
  if (notes.length === 0) {
    return <p className="text-sm text-muted-foreground">You have no notes yet.</p>;
  }

  return (
    <ul className="grid gap-4">
      {notes.map((note) => (
        <li key={note.id}>
          <NoteCard note={note} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  );
}
