
import { NextRequest, NextResponse } from 'next/server';
import { db as prisma } from '@/lib/db';
import { modules } from '@/lib/modules';

const fields: Record<string, string[]> = {
  vehicles: ['number', 'type', 'capacityTon', 'ownership', 'active'],
  drivers: ['name', 'phone', 'licenceNumber', 'licenceExpiry', 'payType', 'active'],
  parties: ['name', 'kind', 'gstin', 'phone', 'creditDays'],
  bookings: [
    'lrNumber', 'financialYear', 'bookingDate', 'fromLocation', 'toLocation',
    'consignorId', 'consigneeId', 'payerId', 'goods', 'packages',
    'actualWeightKg', 'chargedWeightKg', 'freightBasis', 'rate', 'loading',
    'detention', 'halting', 'otherCharges', 'freightTotal', 'gstMode',
    'gstRate', 'ewayBillNumber', 'status'
  ],
  trips: [
    'tripNumber', 'vehicleId', 'driverId', 'routeFrom', 'routeTo',
    'startOdometer', 'endOdometer', 'startedAt', 'endedAt', 'status', 'advances'
  ],
  pod: ['bookingId', 'status', 'receivedAt', 'photoKey', 'remarksEnc'],
  'freight-bills': [
    'partyId', 'billNumber', 'billDate', 'dueDate',
    'subtotal', 'gstAmount', 'total', 'tdsAmount'
  ],
  'market-hire': [
    'tripId', 'ownerName', 'brokerName', 'hireAmount',
    'advance', 'paidAfterPod', 'status'
  ],
  maintenance: [
    'vehicleId', 'kind', 'description', 'cost',
    'odometer', 'serviceDate', 'nextDueDate'
  ],
  settings: ['name', 'city', 'state', 'gstin']
};

const modelNames: Record<string, string> = {
  vehicles: 'vehicle',
  drivers: 'driver',
  parties: 'party',
  bookings: 'booking',
  trips: 'trip',
  pod: 'pod',
  'freight-bills': 'freightBill',
  'market-hire': 'marketHire',
  maintenance: 'maintenance',
  settings: 'company'
};

const decimalFields = new Set([
  'capacityTon', 'actualWeightKg', 'chargedWeightKg', 'rate',
  'loading', 'detention', 'halting', 'otherCharges', 'freightTotal',
  'gstRate', 'startOdometer', 'endOdometer', 'advances',
  'subtotal', 'gstAmount', 'total', 'tdsAmount',
  'hireAmount', 'advance', 'paidAfterPod', 'cost', 'odometer'
]);

const dateFields = new Set([
  'licenceExpiry', 'bookingDate', 'startedAt', 'endedAt',
  'receivedAt', 'billDate', 'dueDate', 'serviceDate', 'nextDueDate'
]);

const intFields = new Set(['creditDays', 'packages']);

async function companyId() {
  let company = await prisma.company.findFirst({
    orderBy: { createdAt: 'asc' }
  });

  if (!company) {
    company = await prisma.company.create({
      data: {
        name: 'Om Sai Transport',
        city: 'Bhiwandi',
        state: 'Maharashtra'
      }
    });
  }

  return company.id;
}

function clean(body: Record<string, unknown>, module: string) {
  const allowed = fields[module] || [];
  const data: Record<string, unknown> = {};

  for (const key of allowed) {
    const value = body[key];

    if (value === undefined || value === '') continue;

    if (decimalFields.has(key)) {
      data[key] = String(value);
    } else if (dateFields.has(key)) {
      data[key] = new Date(String(value));
    } else if (intFields.has(key)) {
      data[key] = Number(value);
    } else if (key === 'active') {
      data[key] = value === true || value === 'true';
    } else {
      data[key] = value;
    }
  }

  return data;
}

function mapRows(module: string, rows: any[]) {
  return rows.map((row) => {
    switch (module) {
      case 'bookings':
        return {
          ...row,
          consignorName: row.consignor?.name ?? '',
          consigneeName: row.consignee?.name ?? '',
          payerName: row.payer?.name ?? ''
        };

      case 'trips':
        return {
          ...row,
          vehicleNumber: row.vehicle?.number ?? '',
          driverName: row.driver?.name ?? ''
        };

      case 'pod':
        return {
          ...row,
          lrReference: row.booking?.lrNumber ?? '',
          bookingRoute: row.booking
            ? `${row.booking.fromLocation} → ${row.booking.toLocation}`
            : ''
        };

      case 'freight-bills':
        return {
          ...row,
          partyName: row.party?.name ?? ''
        };

      case 'market-hire':
        return {
          ...row,
          tripNumber: row.trip?.tripNumber ?? '',
          vehicleNumber: row.trip?.vehicle?.number ?? '',
          driverName: row.trip?.driver?.name ?? ''
        };

      case 'maintenance':
        return {
          ...row,
          vehicleNumber: row.vehicle?.number ?? ''
        };

      default:
        return row;
    }
  });
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ module: string }> }
) {
  try {
    const { module } = await params;

    if (!modules[module]) {
      return NextResponse.json({ error: 'Unknown module' }, { status: 404 });
    }

    const db = prisma as any;
    const cid = await companyId();

    let rows: any[] = [];

    switch (module) {
      case 'settings':
        rows = await db.company.findMany({
          where: { id: cid }
        });
        break;

      case 'bookings':
        rows = await db.booking.findMany({
          where: { companyId: cid },
          include: {
            consignor: { select: { name: true } },
            consignee: { select: { name: true } },
            payer: { select: { name: true } }
          },
          orderBy: { createdAt: 'desc' },
          take: 500
        });
        break;

      case 'trips':
        rows = await db.trip.findMany({
          where: { companyId: cid },
          include: {
            vehicle: { select: { number: true } },
            driver: { select: { name: true } }
          },
          orderBy: { createdAt: 'desc' },
          take: 500
        });
        break;

      case 'pod':
        rows = await db.pod.findMany({
          where: { booking: { companyId: cid } },
          include: {
            booking: {
              select: {
                lrNumber: true,
                fromLocation: true,
                toLocation: true
              }
            }
          },
          orderBy: { receivedAt: 'desc' },
          take: 500
        });
        break;

      case 'freight-bills':
        rows = await db.freightBill.findMany({
          where: { companyId: cid },
          include: {
            party: { select: { name: true } }
          },
          orderBy: { createdAt: 'desc' },
          take: 500
        });
        break;

      case 'market-hire':
        rows = await db.marketHire.findMany({
          where: { trip: { companyId: cid } },
          include: {
            trip: {
              include: {
                vehicle: { select: { number: true } },
                driver: { select: { name: true } }
              }
            }
          },
          take: 500
        });
        break;

      case 'maintenance':
        rows = await db.maintenance.findMany({
          where: { vehicle: { companyId: cid } },
          include: {
            vehicle: { select: { number: true } }
          },
          orderBy: { serviceDate: 'desc' },
          take: 500
        });
        break;

      default:
        rows = await db[modelNames[module]].findMany({
          where: { companyId: cid },
          orderBy: { createdAt: 'desc' },
          take: 500
        });
    }

    return NextResponse.json({
      rows: mapRows(module, rows)
    });
  } catch (error) {
    console.error('GET module error:', error);

    return NextResponse.json(
      { error: 'Could not load records. Check database connection.' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ module: string }> }
) {
  try {
    const { module } = await params;

    if (!fields[module]) {
      return NextResponse.json(
        { error: 'Module is read-only or unknown' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const cid = await companyId();
    const data = clean(body, module);
    const db = prisma as any;

    let row;

    if (module === 'settings') {
      row = await db.company.update({
        where: { id: cid },
        data
      });
    } else if (module === 'pod') {
      row = await db.pod.upsert({
        where: { bookingId: String(data.bookingId) },
        create: data,
        update: data
      });
    } else if (module === 'maintenance') {
      row = await db.maintenance.create({ data });
    } else if (module === 'market-hire') {
      row = await db.marketHire.upsert({
        where: { tripId: String(data.tripId) },
        create: data,
        update: data
      });
    } else {
      row = await db[modelNames[module]].create({
        data: { ...data, companyId: cid }
      });
    }

    return NextResponse.json({ row });
  } catch (error) {
    console.error('POST module error:', error);

    return NextResponse.json(
      {
        error: error instanceof Error
          ? error.message
          : 'Could not save record. Check required fields and linked IDs.'
      },
      { status: 400 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ module: string }> }
) {
  try {
    const { module } = await params;

    if (!fields[module] || ['settings', 'pod', 'market-hire'].includes(module)) {
      return NextResponse.json(
        { error: 'Use the module save action for this record.' },
        { status: 400 }
      );
    }

    const body = await req.json();

    if (!body.id) {
      return NextResponse.json({ error: 'Record ID required' }, { status: 400 });
    }

    const cid = await companyId();

    const row = await (prisma as any)[modelNames[module]].update({
      where: {
        id: String(body.id),
        companyId: cid
      },
      data: clean(body, module)
    });

    return NextResponse.json({ row });
  } catch (error) {
    console.error('PATCH module error:', error);

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Could not update record' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ module: string }> }
) {
  try {
    const { module } = await params;

    if (!fields[module] || ['settings', 'pod', 'market-hire'].includes(module)) {
      return NextResponse.json(
        { error: 'Delete is not supported for this record type.' },
        { status: 400 }
      );
    }

    const id = new URL(req.url).searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Record ID required' }, { status: 400 });
    }

    const cid = await companyId();

    await (prisma as any)[modelNames[module]].delete({
      where: {
        id,
        companyId: cid
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE module error:', error);

    return NextResponse.json(
      {
        error: error instanceof Error
          ? error.message
          : 'Could not delete record. It may be linked to other records.'
      },
      { status: 400 }
    );
  }
}
