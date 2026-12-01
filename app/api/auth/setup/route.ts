import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { createToken, COOKIE_NAME } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const suppliedSecret = String(body.setupSecret || '');
    const expectedSecret = process.env.SETUP_SECRET || '';

    if (!expectedSecret || suppliedSecret !== expectedSecret) {
      return NextResponse.json(
        { error: 'Invalid setup key' },
        { status: 403 }
      );
    }

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const companyName = String(body.companyName || '').trim();
    const city = String(body.city || '').trim();
    const state = String(body.state || '').trim();

    if (!name || !email || !password || !companyName) {
      return NextResponse.json(
        { error: 'Name, email, password and company name are required' },
        { status: 400 }
      );
    }

    if (password.length < 10) {
      return NextResponse.json(
        { error: 'Password must be at least 10 characters' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Enter a valid email address' },
        { status: 400 }
      );
    }

    const existingUsers = await db.user.count();

    if (existingUsers > 0) {
      return NextResponse.json(
        { error: 'Owner setup has already been completed' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await db.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          name: companyName,
          city: city || undefined,
          state: state || undefined,
        },
      });

      return tx.user.create({
        data: {
          companyId: company.id,
          name,
          email,
          passwordHash,
          role: 'OWNER',
        },
      });
    });

    const token = await createToken({
      id: user.id,
      companyId: user.companyId,
      role: user.role,
    });

    const response = NextResponse.json({
      ok: true,
      message: 'Owner account created successfully',
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error('Owner setup error:', error);

    return NextResponse.json(
      { error: 'Could not create owner account. Check database connection.' },
      { status: 500 }
    );
  }
}
