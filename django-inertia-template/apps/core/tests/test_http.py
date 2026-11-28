import pytest
from django.contrib.auth.models import AnonymousUser, User
from django.core.exceptions import PermissionDenied
from django.test import RequestFactory

from apps.core.http import authenticated_user


@pytest.mark.django_db
def test_authenticated_user_returns_the_user(user: User) -> None:
    request = RequestFactory().get("/")
    request.user = user

    assert authenticated_user(request) == user


def test_authenticated_user_rejects_anonymous() -> None:
    request = RequestFactory().get("/")
    request.user = AnonymousUser()

    with pytest.raises(PermissionDenied):
        authenticated_user(request)
