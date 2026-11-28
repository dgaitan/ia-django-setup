"""Step definitions for apps/notes/features/*.feature (shared by every notes feature file)."""

import pytest
from django.contrib.auth.models import User
from django.urls import reverse
from pytest_bdd import given, parsers, then, when

from apps.core.tests.common_steps import Ctx
from apps.notes import services
from apps.notes.models import Note

from .factories import NoteFactory

# ---- Given ---------------------------------------------------------------------------------


@given(parsers.parse('"{username}" has a note titled "{title}"'))
def _user_has_note(users: dict[str, User], username: str, title: str) -> None:
    NoteFactory.create(owner=users[username], title=title)


@given(parsers.parse("the limit of notes per user is {limit:d}"))
def _notes_limit(monkeypatch: pytest.MonkeyPatch, limit: int) -> None:
    monkeypatch.setattr(services, "MAX_NOTES_PER_USER", limit)


# ---- When ----------------------------------------------------------------------------------


@when("an anonymous visitor opens the notes page")
@when("I open the notes page")
def _open_notes(ctx: Ctx) -> None:
    ctx.response = ctx.client.get(reverse("notes:index"))


@when(parsers.parse('I create a note titled "{title}" with body "{body}"'))
def _create_note_with_body(ctx: Ctx, title: str, body: str) -> None:
    ctx.response = ctx.client.post(reverse("notes:create"), {"title": title, "body": body})


@when(parsers.parse('I create a note titled "{title}"'))
def _create_note(ctx: Ctx, title: str) -> None:
    ctx.response = ctx.client.post(reverse("notes:create"), {"title": title})


@when("I submit a note without a title")
def _create_note_without_title(ctx: Ctx) -> None:
    ctx.response = ctx.client.post(reverse("notes:create"), {"body": "no title here"})


@when(parsers.parse('I delete the note titled "{title}"'))
def _delete_note(ctx: Ctx, title: str) -> None:
    note = Note.objects.get(title=title)
    ctx.response = ctx.client.post(reverse("notes:delete", args=[note.pk]))


# ---- Then ----------------------------------------------------------------------------------


@then(parsers.parse('the notes list contains "{title}"'))
def _list_contains(ctx: Ctx, title: str) -> None:
    assert title in [note["title"] for note in ctx.props()["notes"]]


@then(parsers.parse('the notes list does not contain "{title}"'))
def _list_does_not_contain(ctx: Ctx, title: str) -> None:
    assert title not in [note["title"] for note in ctx.props()["notes"]]


@then(parsers.parse('each note exposes only the fields "{fields}"'))
def _exposed_fields(ctx: Ctx, fields: str) -> None:
    expected = {name.strip() for name in fields.split(",")}
    notes = ctx.props()["notes"]
    assert notes, "the scenario should have at least one note"
    for note in notes:
        assert set(note) == expected


@then(parsers.re(r'"(?P<username>[^"]+)" has (?P<count>\d+) notes?'))
def _note_count(users: dict[str, User], username: str, count: str) -> None:
    assert Note.objects.for_user(users[username]).count() == int(count)


@then(parsers.parse('"{username}" has a note titled "{title}"'))
def _has_note(users: dict[str, User], username: str, title: str) -> None:
    assert Note.objects.for_user(users[username]).filter(title=title).exists()
