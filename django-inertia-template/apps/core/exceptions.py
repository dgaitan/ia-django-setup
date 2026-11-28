class DomainError(Exception):
    """Base class for business-rule violations raised by services.

    Views catch these and turn them into user-facing form errors; they are never
    used for programming mistakes (those should crash loudly).
    """

    def __init__(self, message: str, *, field: str = "__all__") -> None:
        super().__init__(message)
        self.message = message
        self.field = field
