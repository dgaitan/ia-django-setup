import pytest
from django.contrib.auth.models import User
from django.http import Http404

from apps.notes import selectors

from .factories import NoteFactory

pytestmark = pytest.mark.django_db


def test_notes_for_user_only_returns_own_notes(user: User, other_user: User) -> None:
    mine = NoteFactory.create(owner=user)
    NoteFactory.create(owner=other_user)

    assert list(selectors.notes_for_user(user)) == [mine]


def test_get_note_for_user_returns_own_note(user: User) -> None:
    note = NoteFactory.create(owner=user)

    assert selectors.get_note_for_user(user, note.pk) == note


def test_get_note_for_user_hides_other_users_notes(user: User, other_user: User) -> None:
    foreign = NoteFactory.create(owner=other_user)

    with pytest.raises(Http404):
        selectors.get_note_for_user(user, foreign.pk)
