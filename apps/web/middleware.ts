import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const protectedRoutes = ['/dashboard', '/admin'];
const authRoutes = ['/login', '/register'];

function decodeUnverifiedPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function verifySessionToken(
  token: string
): Promise<{ valid: boolean; role: string | null }> {
  const secret = process.env.JWT_SECRET;

  if (secret) {
    try {
      const key = new TextEncoder().encode(secret);
      const { payload } = await jwtVerify(token, key, {
        issuer: process.env.JWT_ISSUER || 'nash-api',
        audience: process.env.JWT_AUDIENCE || 'nash-web',
      });
      const roleClaim =
        payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
        payload.role;
      return { valid: true, role: typeof roleClaim === 'string' ? roleClaim : null };
    } catch {
      return { valid: false, role: null };
    }
  }

  // Fallback for local dev only if JWT_SECRET is omitted in .env.local (still enforces exp!)
  if (process.env.NODE_ENV === 'production') {
    return { valid: false, role: null };
  }

  const payload = decodeUnverifiedPayload(token);
  if (!payload) return { valid: false, role: null };
  const exp = typeof payload.exp === 'number' ? payload.exp : 0;
  if (!exp || exp * 1000 <= Date.now()) {
    return { valid: false, role: null };
  }
  const roleClaim =
    payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
    payload.role;
  return { valid: true, role: typeof roleClaim === 'string' ? roleClaim : null };
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get('X-Access-Token')?.value;
  const session = token ? await verifySessionToken(token) : { valid: false, role: null };
  const hasInvalidCookie = Boolean(token) && !session.valid;
  const isAuthenticated = session.valid;
  const role = session.role;

  const withCookieCleanup = (response: NextResponse) => {
    if (hasInvalidCookie) {
      response.cookies.delete('X-Access-Token');
    }
    return response;
  };

  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));
  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    if (hasInvalidCookie) {
      loginUrl.searchParams.set('session_expired', 'true');
    }
    return withCookieCleanup(NextResponse.redirect(loginUrl));
  }

  if (isAuthenticated && role) {
    if (pathname.startsWith('/admin') && role !== 'Admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    if (pathname.startsWith('/dashboard') && role === 'Admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }

    if (pathname.startsWith('/dashboard/client') && role !== 'Client') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    if (
      (pathname.startsWith('/dashboard/skills') || pathname.startsWith('/dashboard/profile')) &&
      role === 'Client'
    ) {
      return NextResponse.redirect(new URL('/dashboard/client/profile', request.url));
    }
  }

  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));
  if (isAuthRoute && isAuthenticated) {
    if (role === 'Admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return withCookieCleanup(NextResponse.next());
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|uploads).*)'],
};
