import pytest

from .factories import NoteFactory

pytestmark = pytest.mark.django_db


def test_note_str_is_its_title() -> None:
    assert str(NoteFactory.create(title="Groceries")) == "Groceries"


def test_notes_are_ordered_newest_first() -> None:
    first = NoteFactory.create()
    second = NoteFactory.create(owner=first.owner)

    from apps.notes.models import Note

    assert list(Note.objects.all()) == [second, first]
