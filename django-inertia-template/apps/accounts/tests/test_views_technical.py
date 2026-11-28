"""Technical checks that don't describe user-facing behaviour."""

from django.test import Client


def test_logout_only_accepts_post(auth_client: Client) -> None:
    assert auth_client.get("/logout/").status_code == 405
