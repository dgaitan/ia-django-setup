"""Shared building blocks for class-based Inertia views."""

from typing import ClassVar

from django.http import HttpRequest, HttpResponse
from inertia import render


class InertiaPageMixin:
    """Renders one Inertia page, optionally with validation errors.

    Set ``component`` and override ``get_props``. Form views reuse ``render_page`` to show
    the same page again with ``props.errors``.
    """

    component: ClassVar[str]

    def get_props(self, request: HttpRequest) -> dict[str, object]:
        return {}

    def render_page(
        self, request: HttpRequest, errors: dict[str, str] | None = None
    ) -> HttpResponse:
        props = self.get_props(request)
        if errors is not None:
            props = {**props, "errors": errors}
        return render(request, self.component, props=props)
