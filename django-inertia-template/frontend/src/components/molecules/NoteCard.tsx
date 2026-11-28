import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Note } from "@/types";

interface NoteCardProps {
  note: Note;
  onDelete: (note: Note) => void;
}

export function NoteCard({ note, onDelete }: NoteCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle>{note.title}</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${note.title}`}
            onClick={() => onDelete(note)}
          >
            <Trash2 />
          </Button>
        </div>
        <CardDescription>{new Date(note.created_at).toLocaleDateString("en")}</CardDescription>
      </CardHeader>
      {note.body && <CardContent className="text-sm whitespace-pre-wrap">{note.body}</CardContent>}
    </Card>
  );
}
