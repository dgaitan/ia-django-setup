from django import forms

from apps.core.inertia import form_errors


class _DemoForm(forms.Form):
    name = forms.CharField()
    age = forms.IntegerField(min_value=18)


def test_form_errors_returns_first_message_per_field() -> None:
    form = _DemoForm({"name": "", "age": "3"})

    errors = form_errors(form)

    assert set(errors) == {"name", "age"}
    assert all(isinstance(message, str) for message in errors.values())


def test_form_errors_is_empty_for_valid_form() -> None:
    assert form_errors(_DemoForm({"name": "Ana", "age": "30"})) == {}
