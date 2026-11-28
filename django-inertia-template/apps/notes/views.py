from django.contrib.auth.mixins import LoginRequiredMixin
from django.http import HttpRequest, HttpResponse
from django.shortcuts import redirect
from django.views import View

from apps.core.exceptions import DomainError
from apps.core.http import authenticated_user
from apps.core.inertia import form_errors
from apps.core.mixins import InertiaPageMixin

from . import selectors, services
from .forms import NoteForm


class NotesPageMixin(InertiaPageMixin):
    """The notes page, shared by the list view and by the create view when it has errors."""

    component = "Notes/Index"

    def get_props(self, request: HttpRequest) -> dict[str, object]:
        # Explicit field whitelist: the frontend never receives the whole model.
        notes = selectors.notes_for_user(authenticated_user(request)).values(
            "id", "title", "body", "created_at"
        )
        return {"notes": list(notes)}


class NoteIndexView(LoginRequiredMixin, NotesPageMixin, View):
    def get(self, request: HttpRequest) -> HttpResponse:
        return self.render_page(request)


class NoteCreateView(LoginRequiredMixin, NotesPageMixin, View):
    def post(self, request: HttpRequest) -> HttpResponse:
        form = NoteForm(request.POST)
        if not form.is_valid():
            return self.render_page(request, errors=form_errors(form))

        try:
            services.create_note(
                owner=authenticated_user(request),
                title=form.cleaned_data["title"],
                body=form.cleaned_data["body"],
            )
        except DomainError as exc:
            return self.render_page(request, errors={exc.field: exc.message})
        return redirect("notes:index")


class NoteDeleteView(LoginRequiredMixin, View):
    def post(self, request: HttpRequest, note_id: int) -> HttpResponse:
        note = selectors.get_note_for_user(authenticated_user(request), note_id)
        services.delete_note(note=note)
        return redirect("notes:index")
