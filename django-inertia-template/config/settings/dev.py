"""Local development settings."""

from .base import *  # noqa: F403
from .base import BASE_DIR, env

DEBUG = True
SECRET_KEY = env("SECRET_KEY", default="dev-only-not-for-production")
ALLOWED_HOSTS = ["localhost", "127.0.0.1", "[::1]"]

# Dev uses the plain storage so you don't need collectstatic.
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
}

# Vite dev server with HMR.
DJANGO_VITE = {
    "default": {
        "dev_mode": True,
        "dev_server_port": 5173,
        "manifest_path": BASE_DIR / "frontend" / "dist" / ".vite" / "manifest.json",
    }
}
