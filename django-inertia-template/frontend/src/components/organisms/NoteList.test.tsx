import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { Note } from "@/types";

import { NoteList } from "./NoteList";

const note: Note = { id: 1, title: "Groceries", body: "Milk", created_at: "2026-01-15T10:00:00Z" };

describe("NoteList", () => {
  it("shows an empty state", () => {
    render(<NoteList notes={[]} onDelete={vi.fn()} />);

    expect(screen.getByText("You have no notes yet.")).toBeInTheDocument();
  });

  it("renders each note's title and body", () => {
    render(<NoteList notes={[note]} onDelete={vi.fn()} />);

    expect(screen.getByText("Groceries")).toBeInTheDocument();
    expect(screen.getByText("Milk")).toBeInTheDocument();
  });

  it("calls onDelete with the note when the delete button is pressed", async () => {
    const onDelete = vi.fn();
    render(<NoteList notes={[note]} onDelete={onDelete} />);

    await userEvent.click(screen.getByRole("button", { name: "Delete Groceries" }));

    expect(onDelete).toHaveBeenCalledExactlyOnceWith(note);
  });
});
