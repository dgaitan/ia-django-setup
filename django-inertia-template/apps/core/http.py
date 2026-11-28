from django.contrib.auth.models import User
from django.core.exceptions import PermissionDenied
from django.http import HttpRequest


def authenticated_user(request: HttpRequest) -> User:
    """Return the logged-in user with a precise type.

    Call it from views already guarded by ``LoginRequiredMixin``. If you switch to a custom
    user model, change the ``User`` import here and in the services/selectors.
    """
    user = request.user
    if not isinstance(user, User):
        raise PermissionDenied
    return user
