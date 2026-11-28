"""Write-side use cases. Views call these; they never touch the ORM directly for writes."""

import logging

from django.contrib.auth.models import User
from django.db import transaction

from . import selectors
from .exceptions import InvalidNoteError, NoteLimitReachedError
from .models import Note

logger = logging.getLogger(__name__)

MAX_NOTES_PER_USER = 100


@transaction.atomic
def create_note(*, owner: User, title: str, body: str = "") -> Note:
    title = title.strip()
    if not title:
        raise InvalidNoteError("The title cannot be empty.", field="title")

    if selectors.notes_for_user(owner).count() >= MAX_NOTES_PER_USER:
        raise NoteLimitReachedError(f"You reached the limit of {MAX_NOTES_PER_USER} notes.")

    note = Note.objects.create(owner=owner, title=title, body=body.strip())
    logger.info("note_created", extra={"note_id": note.pk, "owner_id": owner.pk})
    return note


def delete_note(*, note: Note) -> None:
    note_id = note.pk
    note.delete()
    logger.info("note_deleted", extra={"note_id": note_id})
