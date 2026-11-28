from django.conf import settings
from django.contrib.auth import login, logout
from django.contrib.auth.forms import AuthenticationForm
from django.http import HttpRequest, HttpResponse
from django.http.response import HttpResponseBase
from django.shortcuts import redirect
from django.utils.http import url_has_allowed_host_and_scheme
from django.views import View

from apps.core.inertia import form_errors
from apps.core.mixins import InertiaPageMixin


def _safe_next_url(request: HttpRequest) -> str:
    """Return the ``next`` target only if it points back to this host (open-redirect guard)."""
    target = request.POST.get("next") or request.GET.get("next") or ""
    allowed = url_has_allowed_host_and_scheme(
        target,
        allowed_hosts={request.get_host()},
        require_https=request.is_secure(),
    )
    return target if target and allowed else settings.LOGIN_REDIRECT_URL


class SignInView(InertiaPageMixin, View):
    component = "Auth/Login"

    def dispatch(self, request: HttpRequest, *args: object, **kwargs: object) -> HttpResponseBase:
        if request.user.is_authenticated:
            return redirect(settings.LOGIN_REDIRECT_URL)
        return super().dispatch(request, *args, **kwargs)

    def get_props(self, request: HttpRequest) -> dict[str, object]:
        params = request.POST if request.method == "POST" else request.GET
        return {"next": params.get("next", "")}

    def get(self, request: HttpRequest) -> HttpResponse:
        return self.render_page(request)

    def post(self, request: HttpRequest) -> HttpResponse:
        form = AuthenticationForm(request, data=request.POST)
        if not form.is_valid():
            return self.render_page(request, errors=form_errors(form))
        login(request, form.get_user())
        return redirect(_safe_next_url(request))


class SignOutView(View):
    def post(self, request: HttpRequest) -> HttpResponse:
        logout(request)
        return redirect("home")
