"""Step definitions for apps/accounts/features/*.feature."""

from pytest_bdd import parsers, then, when

from apps.core.tests.common_steps import Ctx
from apps.core.tests.constants import PASSWORD


@when("I open the login page")
def _open_login(ctx: Ctx) -> None:
    ctx.response = ctx.client.get("/login/")


@when(parsers.parse('I sign in as "{username}" with the right password'))
def _sign_in(ctx: Ctx, username: str) -> None:
    ctx.response = ctx.client.post("/login/", {"username": username, "password": PASSWORD})


@when(parsers.parse('I sign in as "{username}" with the password "{password}"'))
def _sign_in_with_password(ctx: Ctx, username: str, password: str) -> None:
    ctx.response = ctx.client.post("/login/", {"username": username, "password": password})


@when(parsers.parse('I sign in as "{username}" with the right password and next "{next_url}"'))
def _sign_in_with_next(ctx: Ctx, username: str, next_url: str) -> None:
    ctx.response = ctx.client.post(
        "/login/", {"username": username, "password": PASSWORD, "next": next_url}
    )


@when("I sign out")
def _sign_out(ctx: Ctx) -> None:
    ctx.response = ctx.client.post("/logout/")


@then("I am no longer signed in")
def _signed_out(ctx: Ctx) -> None:
    assert "_auth_user_id" not in ctx.client.session
