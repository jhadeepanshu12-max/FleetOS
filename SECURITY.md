# Security status

This pack is a development foundation and must not be deployed with real customer data.

Before production:
- Implement owner/manager/accounts/driver authentication and server-side permission checks on every page and action.
- Hash passwords with bcrypt cost 12 and use secure HttpOnly SameSite=Lax cookies.
- Encrypt driver bank details, document scans and sensitive notes with AES-256-GCM and a managed 32-byte base64 ENCRYPTION_KEY.
- Validate every input with Zod; enforce upload size and magic-byte checks; store uploads outside public/.
- Add CSP, HSTS, nosniff, frame denial, referrer and permissions policies.
- Add login rate limits, lockout, audit logs, tenant scoping, IDOR tests and CSV formula neutralisation.
- Keep .env out of Git. Rotate development credentials before production.
