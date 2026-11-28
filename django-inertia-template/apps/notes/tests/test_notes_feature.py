"""Binds apps/notes/features/notes.feature to its steps (defined in conftest.py)."""

import pytest
from pytest_bdd import scenarios

scenarios("../features/notes.feature")

pytestmark = pytest.mark.django_db
