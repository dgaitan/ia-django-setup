"""Binds apps/accounts/features/login.feature to its steps (defined in conftest.py)."""

import pytest
from pytest_bdd import scenarios

scenarios("../features/login.feature")

pytestmark = pytest.mark.django_db
