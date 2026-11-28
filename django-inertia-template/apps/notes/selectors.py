"""Read-side queries. Always scoped to a user to rule out IDOR."""

from django.contrib.auth.models import User
from django.db.models import QuerySet
from django.shortcuts import get_object_or_404

from .models import Note


def notes_for_user(user: User) -> QuerySet[Note]:
    return Note.objects.for_user(user)


def get_note_for_user(user: User, note_id: int) -> Note:
    """Return the note or raise Http404 if it doesn't exist *or* belongs to someone else."""
    return get_object_or_404(notes_for_user(user), pk=note_id)
