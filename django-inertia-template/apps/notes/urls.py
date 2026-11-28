from django.urls import path

from . import views

app_name = "notes"

urlpatterns = [
    path("", views.NoteIndexView.as_view(), name="index"),
    path("create/", views.NoteCreateView.as_view(), name="create"),
    path("<int:note_id>/delete/", views.NoteDeleteView.as_view(), name="delete"),
]
