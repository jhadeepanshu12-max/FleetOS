FleetOS Modules Pack — integration bundle
==========================================

Target: D:\Desktop\FleetOS
Stack: Next.js App Router, React 19, TypeScript, Prisma 5.22, PostgreSQL.

IMPORTANT:
- This is a functional foundation pack, not a claim that every production/security/QA requirement in the Leapforge brief is already complete.
- It includes the core module data model, reusable calculation engine, validation schemas, responsive module navigation/dashboard, and starter module screens.
- Authentication/RBAC, encrypted file storage, full transactional workflows, audit coverage, PDF print templates, seed dataset, e2e/security suite, licensing and release packaging still require completion and verification.
- The supplied starter repository was unavailable; this pack does not satisfy the brief's requirement to copy ClassOS starter.

INSTALL:
1. Extract this ZIP.
2. Copy the contents of the extracted `FleetOS-Modules-Pack` folder into:
   D:\Desktop\FleetOS
   Choose Replace only if asked for files that are explicitly included in this pack.
3. From PowerShell:
   cd D:\Desktop\FleetOS
   npm install
   npx prisma format
   npx prisma generate
   npx prisma migrate dev --name fleetos_initial
   npm run dev -- -p 3107
4. Open http://localhost:3107

Database:
- This pack expects DATABASE_URL in .env:
  postgresql://fleetos:YOUR_PASSWORD@localhost:5447/fleetos?schema=public
- Keep your real .env private. Never share it or commit it.
- PostgreSQL container should already be started with your compose.yaml.

Core engine functions are in `lib/engine/index.ts`.
Tests are in `tests/engine.test.ts`. Run with `npx vitest run`.

No claim is made that the app is production-ready. Validate GST treatment with your CA before using tax calculations for real invoices.
