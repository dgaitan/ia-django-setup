"""Composable query pieces for notes. Selectors combine them into use cases."""

from typing import TYPE_CHECKING

from django.contrib.auth.models import User
from django.db import models

if TYPE_CHECKING:
    from .models import Note  # noqa: F401 (used by the "Note" forward reference)


class NoteQuerySet(models.QuerySet["Note"]):
    def for_user(self, user: User) -> "NoteQuerySet":
        return self.filter(owner=user)
