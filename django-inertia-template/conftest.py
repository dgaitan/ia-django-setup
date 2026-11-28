"""Shared pytest fixtures."""

from typing import Any

import pytest
from django.contrib.auth.models import User
from django.test import Client

from apps.core.tests.constants import PASSWORD

# Steps reusable by every .feature (see apps/core/tests/common_steps.py).
pytest_plugins = ["apps.core.tests.common_steps"]


@pytest.fixture
def user(db: Any) -> User:
    return User.objects.create_user(username="ana", password=PASSWORD)


@pytest.fixture
def other_user(db: Any) -> User:
    return User.objects.create_user(username="beto", password=PASSWORD)


@pytest.fixture
def inertia_client() -> Client:
    """Client that sends the X-Inertia header, so responses are JSON page objects."""
    return Client(HTTP_X_INERTIA="true")


@pytest.fixture
def auth_client(user: User) -> Client:
    client = Client(HTTP_X_INERTIA="true")
    client.force_login(user)
    return client
