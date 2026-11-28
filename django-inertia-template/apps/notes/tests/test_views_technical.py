"""Technical checks that are not user-facing behaviour, so they are not .feature scenarios."""

import pytest
from django.contrib.auth.models import User
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext
from django.urls import reverse

from .factories import NoteFactory

pytestmark = pytest.mark.django_db


def test_index_runs_a_single_notes_query(auth_client: Client, user: User) -> None:
    NoteFactory.create_batch(5, owner=user)

    with CaptureQueriesContext(connection) as ctx:
        auth_client.get(reverse("notes:index"))

    notes_queries = [q for q in ctx.captured_queries if "notes_note" in q["sql"]]
    assert len(notes_queries) == 1


def test_create_only_accepts_post(auth_client: Client) -> None:
    assert auth_client.get(reverse("notes:create")).status_code == 405


def test_delete_only_accepts_post(auth_client: Client, user: User) -> None:
    note = NoteFactory.create(owner=user)

    assert auth_client.get(reverse("notes:delete", args=[note.pk])).status_code == 405
