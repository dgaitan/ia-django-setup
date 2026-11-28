"""Guard for the project standard: every routed view in ``apps/`` is class-based."""

from collections.abc import Iterator
from typing import Any

from django.urls import URLResolver, get_resolver


def _project_views(patterns: list[Any]) -> Iterator[Any]:
    for pattern in patterns:
        if isinstance(pattern, URLResolver):
            yield from _project_views(pattern.url_patterns)
        elif pattern.callback.__module__.startswith("apps."):
            yield pattern.callback


def test_every_project_view_is_class_based() -> None:
    views = list(_project_views(get_resolver().url_patterns))

    assert views, "Expected routed views under apps/"
    function_views = [
        f"{view.__module__}.{view.__name__}" for view in views if not hasattr(view, "view_class")
    ]
    assert not function_views, f"Use class-based views instead of: {function_views}"
