"""Reusable pytest-bdd steps shared by every feature.

Loaded globally through ``pytest_plugins`` in the root ``conftest.py``. Search here first:
a scenario should reuse these steps before anyone writes a new one.
"""

from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

import pytest
from django.contrib.auth.models import User
from django.test import Client
from pytest_bdd import given, parsers, then

from apps.core.tests.constants import PASSWORD

if TYPE_CHECKING:
    # Stub-only name: django-stubs types the test client's response (with .json()) this way.
    from django.test.client import _MonkeyPatchedWSGIResponse as TestResponse


@dataclass
class Ctx:
    """Mutable scenario context: the HTTP client and the last response."""

    client: Client
    response: "TestResponse | None" = None

    @property
    def last(self) -> "TestResponse":
        assert self.response is not None, "No request has been made yet in this scenario."
        return self.response

    def page(self) -> dict[str, Any]:
        """The Inertia page object (component, props...) of the last response."""
        assert self.last["Content-Type"] == "application/json", (
            f"The last response was HTTP {self.last.status_code} ({self.last['Content-Type']}), "
            "not an Inertia page. If the scenario follows a redirect, add a step that opens the "
            "page again before asserting on its content."
        )
        page: dict[str, Any] = self.last.json()
        return page

    def props(self) -> dict[str, Any]:
        props: dict[str, Any] = self.page()["props"]
        return props


@pytest.fixture
def ctx() -> Ctx:
    # The X-Inertia header makes Inertia answer with the JSON page object instead of HTML.
    return Ctx(client=Client(HTTP_X_INERTIA="true"))


@pytest.fixture
def users() -> dict[str, User]:
    return {}


# ---- Given ---------------------------------------------------------------------------------


@given(parsers.parse('a registered user "{username}"'), target_fixture="registered_user")
def _registered_user(db: Any, users: dict[str, User], username: str) -> User:
    user = User.objects.create_user(username=username, password=PASSWORD)
    users[username] = user
    return user


@given(parsers.parse('I am logged in as "{username}"'))
def _logged_in_as(ctx: Ctx, users: dict[str, User], username: str) -> None:
    ctx.client.force_login(users[username])


# ---- Then ----------------------------------------------------------------------------------


@then(parsers.parse("the response status is {status:d}"))
def _status_is(ctx: Ctx, status: int) -> None:
    assert ctx.last.status_code == status


@then(parsers.parse('I am redirected to "{path}"'))
def _redirected_to(ctx: Ctx, path: str) -> None:
    assert ctx.last.status_code == 302
    assert ctx.last["Location"] == path


@then(parsers.parse('I am redirected to a path starting with "{prefix}"'))
def _redirected_to_prefix(ctx: Ctx, prefix: str) -> None:
    assert ctx.last.status_code == 302
    assert ctx.last["Location"].startswith(prefix)


@then(parsers.parse('I see the Inertia component "{name}"'))
def _sees_component(ctx: Ctx, name: str) -> None:
    assert ctx.page()["component"] == name


@then(parsers.parse('the form shows an error on "{field}"'))
def _form_error_on(ctx: Ctx, field: str) -> None:
    assert field in ctx.props()["errors"]
