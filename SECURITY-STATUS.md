# Security status

This build is intended for local development and demonstration only.

- The API currently has no login/session authentication. Do not expose it to the public internet.
- Company scoping is based on a single starter company record; this is not complete multi-tenant isolation.
- Uploads are not implemented; no document or bank-detail upload endpoint is exposed.
- Add authentication, RBAC, CSRF protections, rate limits, audit logging, encrypted sensitive fields, secure file validation/storage and tenant-isolation tests before production.
- Keep `.env` private. Never commit database credentials.
