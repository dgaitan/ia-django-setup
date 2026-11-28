import pytest
from django.contrib.auth.models import User

from apps.notes import services
from apps.notes.exceptions import InvalidNoteError, NoteLimitReachedError
from apps.notes.models import Note

from .factories import NoteFactory

pytestmark = pytest.mark.django_db


def test_create_note_strips_whitespace(user: User) -> None:
    note = services.create_note(owner=user, title="  Hello  ", body=" world ")

    assert (note.title, note.body, note.owner) == ("Hello", "world", user)


def test_create_note_rejects_blank_title(user: User) -> None:
    with pytest.raises(InvalidNoteError) as exc_info:
        services.create_note(owner=user, title="   ")

    assert exc_info.value.field == "title"
    assert not Note.objects.exists()


def test_create_note_enforces_per_user_limit(user: User, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(services, "MAX_NOTES_PER_USER", 2)
    NoteFactory.create_batch(2, owner=user)

    with pytest.raises(NoteLimitReachedError):
        services.create_note(owner=user, title="One more")


def test_limit_is_per_user(user: User, other_user: User) -> None:
    NoteFactory.create_batch(3, owner=other_user)

    note = services.create_note(owner=user, title="Mine")

    assert note.owner == user


def test_delete_note_removes_it() -> None:
    note = NoteFactory.create()

    services.delete_note(note=note)

    assert not Note.objects.filter(pk=note.pk).exists()
