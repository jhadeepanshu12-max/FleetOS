import { cookies } from 'next/headers';
import { jwtVerify, SignJWT } from 'jose';

export const COOKIE_NAME = 'fleetos_session';
const secret = () => {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error('AUTH_SECRET is missing from environment');
  return new TextEncoder().encode(value);
};

export async function createToken(user: {
  id: string;
  companyId: string;
  role: string;
}) {
  return new SignJWT({
    companyId: user.companyId,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret());
}

export async function getSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub || !payload.companyId) return null;

    return {
      userId: payload.sub,
      companyId: String(payload.companyId),
      role: String(payload.role || ''),
    };
  } catch {
    return null;
  }
}
