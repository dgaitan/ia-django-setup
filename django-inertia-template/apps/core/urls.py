from django.urls import path

from . import views

urlpatterns = [
    path("", views.HomeView.as_view(), name="home"),
    path("healthz/", views.HealthView.as_view(), name="health"),
]
