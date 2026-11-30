# FleetOS — Transport Operations Workspace

FleetOS is a Next.js + Prisma + PostgreSQL operations app for small Indian transport businesses.

## Included in this build
- Responsive multi-colour operations dashboard and sidebar.
- Database-backed create/list/update/delete flows for vehicles, drivers, parties, bookings, trips, freight bills and maintenance.
- POD and market-hire upsert flows; company settings editor.
- Search, refresh, CSV export and print actions on module tables.
- Live dashboard totals and report record counts.
- Existing freight/GST/P&L/mileage/ageing/advance domain engine and unit tests.
- Existing Prisma schema and initial migration retained.

## Run on Windows PowerShell
```powershell
cd D:\Desktop\FleetOS
$env:Path += ";D:\nodejs"
npm install
# Keep your existing .env and DATABASE_URL (PostgreSQL port 5447)
docker-compose -p fleetos -f compose.yaml up -d
npx prisma generate
npx prisma migrate deploy
npm run dev
```
Open http://localhost:3000. For a production build run `npm run build` then `npm start`.

## Important data-entry notes
- The first API request creates a starter company named **Om Sai Transport** if no company exists.
- Booking consignor/consignee, trip vehicle/driver, POD booking, freight-bill party, maintenance vehicle and market-hire trip fields currently accept existing database IDs. Create the linked record first. The API returns validation/foreign-key errors rather than silently fabricating related records.
- LR number, FY, freight total and GST values are entered explicitly. The domain calculation helpers are available in `lib/engine`; this UI does not yet auto-populate every calculation.
- CSV export contains the currently filtered table rows. Print uses the browser print dialog.

## Scope / production-readiness
This is an integrated working CRUD foundation, not a certified production release. Authentication, tenant isolation beyond the starter company scope, granular role permissions, secure document storage, payment and trip-expense entry screens, vehicle-document and driver-advance workflows, audit logs, automated reminders, invoice/POD PDF generation, and full end-to-end/UAT coverage remain to be implemented and verified before real customer or financial data is used. Do not expose this build publicly or use it for live invoicing until those controls are added and tested.
