from collections.abc import Callable

from django.http import HttpRequest, HttpResponse
from inertia import share


class InertiaSharedDataMiddleware:
    """Shares data every Inertia page needs (currently the authenticated user).

    Share only what the UI needs: never whole models, hashes or internal flags.
    """

    def __init__(self, get_response: Callable[[HttpRequest], HttpResponse]) -> None:
        self.get_response = get_response

    def __call__(self, request: HttpRequest) -> HttpResponse:
        user = request.user
        share(
            request,
            auth={
                "user": (
                    {"id": user.pk, "username": user.get_username()}
                    if user.is_authenticated
                    else None
                )
            },
        )
        return self.get_response(request)
