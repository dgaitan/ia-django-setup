"""Small helpers for working with Inertia from Django views."""

from django.forms import Form


def form_errors(form: Form) -> dict[str, str]:
    """Flatten Django form errors into the ``{field: message}`` shape Inertia's useForm expects."""
    return {field: str(errors[0]) for field, errors in form.errors.items() if errors}
