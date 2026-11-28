"""Test settings: fast hasher, no Vite build required."""

from .base import *  # noqa: F403
from .base import BASE_DIR
from .base import MIDDLEWARE as _BASE_MIDDLEWARE

# WhiteNoise warns when STATIC_ROOT doesn't exist; it's irrelevant in tests.
MIDDLEWARE = [m for m in _BASE_MIDDLEWARE if "whitenoise" not in m]

SECRET_KEY = "test-only-secret-key-not-used-anywhere-else-0123456789"  # noqa: S105
ALLOWED_HOSTS = ["testserver", "localhost"]

PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]

STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
}

# dev_mode avoids reading the Vite manifest when a template is rendered.
DJANGO_VITE = {
    "default": {
        "dev_mode": True,
        "manifest_path": BASE_DIR / "frontend" / "dist" / ".vite" / "manifest.json",
    }
}
