from apps.core.exceptions import DomainError


class InvalidNoteError(DomainError):
    """The note violates a business rule (e.g. empty title)."""


class NoteLimitReachedError(DomainError):
    """The user already owns the maximum number of notes."""
