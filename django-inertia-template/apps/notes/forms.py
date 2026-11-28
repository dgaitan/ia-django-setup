from django import forms


class NoteForm(forms.Form):
    """Input-shape validation only; business rules live in services."""

    title = forms.CharField(max_length=200)
    body = forms.CharField(required=False, max_length=5000)
