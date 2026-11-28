from django.http import HttpRequest, HttpResponse, JsonResponse
from django.views import View

from .mixins import InertiaPageMixin


class HomeView(InertiaPageMixin, View):
    component = "Home"

    def get_props(self, request: HttpRequest) -> dict[str, object]:
        return {"app_name": "Project"}

    def get(self, request: HttpRequest) -> HttpResponse:
        return self.render_page(request)


class HealthView(View):
    """Liveness probe for the container platform."""

    def get(self, request: HttpRequest) -> JsonResponse:
        return JsonResponse({"status": "ok"})
