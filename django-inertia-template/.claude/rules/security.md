---
description: Security rules for Django + Inertia
paths:
  - "**/*.py"
  - "frontend/**"
---

# Security

- `DEBUG=False`, with explicit `ALLOWED_HOSTS` and `CSRF_TRUSTED_ORIGINS` in production.
- Behind a proxy (Azure): `SECURE_PROXY_SSL_HEADER`, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`, HSTS.
- CSRF is always on; the Inertia/Axios client sends `X-CSRFToken` (`csrftoken` cookie).
- Never trust an id from the client: filter querysets by the authenticated user/tenant (prevents IDOR).
- Every protected view uses `LoginRequiredMixin` and checks object permissions.
- Never pass into Inertia props: hashes, tokens, other people's emails or internal fields. Use an explicit allowlist of fields.
- No raw SQL with interpolation; if raw SQL is unavoidable, use parameters.
- File uploads: validate type and size, use generated names, store outside the repo (Blob Storage).
- Secrets only in environment variables / Key Vault; never in the repo or in logs.
- Dependencies: `pip-audit` and `bun audit` in CI.
- Rate limiting on login and sensitive endpoints.
