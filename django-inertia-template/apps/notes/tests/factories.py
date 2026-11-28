import factory
from django.contrib.auth.models import User
from factory.declarations import Sequence, SubFactory

from apps.notes.models import Note


class UserFactory(factory.django.DjangoModelFactory[User]):
    class Meta:
        model = User
        skip_postgeneration_save = True

    username = Sequence(lambda n: f"user{n}")


class NoteFactory(factory.django.DjangoModelFactory[Note]):
    class Meta:
        model = Note

    owner = SubFactory(UserFactory)
    title = Sequence(lambda n: f"Note {n}")
    body = "Content"
