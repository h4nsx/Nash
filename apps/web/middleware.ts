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

function getEdgeEnv(name: string): string | undefined {
  const fromProcess = process.env[name];
  if (fromProcess) return fromProcess;
  const netlifyEnv = (
    globalThis as unknown as {
      Netlify?: { env?: { get?: (key: string) => string | undefined } };
    }
  ).Netlify?.env;
  return netlifyEnv?.get?.(name);
}

async function verifySessionToken(
  rawToken: string
): Promise<{ valid: boolean; role: string | null; reason: string }> {
  const token = rawToken.includes('%') ? decodeURIComponent(rawToken) : rawToken;
  const secret = getEdgeEnv('JWT_SECRET');

  if (secret) {
    try {
      const key = new TextEncoder().encode(secret.trim());
      const { payload } = await jwtVerify(token, key, {
        issuer: (getEdgeEnv('JWT_ISSUER') || 'nash-api').trim(),
        audience: (getEdgeEnv('JWT_AUDIENCE') || 'nash-web').trim(),
      });
      const roleClaim =
        payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
        payload.role;
      return { valid: true, role: typeof roleClaim === 'string' ? roleClaim : null, reason: 'ok' };
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : 'verify_failed';
      return { valid: false, role: null, reason: code };
    }
  }

  // Fallback for local dev only if JWT_SECRET is omitted in .env.local (still enforces exp!)
  if (process.env.NODE_ENV === 'production') {
    return { valid: false, role: null, reason: 'missing_jwt_secret' };
  }

  const payload = decodeUnverifiedPayload(token);
  if (!payload) return { valid: false, role: null, reason: 'malformed_jwt' };
  const exp = typeof payload.exp === 'number' ? payload.exp : 0;
  if (!exp || exp * 1000 <= Date.now()) {
    return { valid: false, role: null, reason: 'expired' };
  }
  const roleClaim =
    payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
    payload.role;
  return { valid: true, role: typeof roleClaim === 'string' ? roleClaim : null, reason: 'ok_dev' };
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get('X-Access-Token')?.value;
  const session = token
    ? await verifySessionToken(token)
    : { valid: false, role: null, reason: 'no_cookie' };
  const hasInvalidCookie = Boolean(token) && !session.valid;
  const isAuthenticated = session.valid;
  const role = session.role;

  const withCookieCleanup = (response: NextResponse) => {
    if (hasInvalidCookie) {
      response.cookies.delete('X-Access-Token');
    }
    response.headers.set('X-Auth-Status', session.reason);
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
      (pathname.startsWith('/dashboard/skills') ||
        pathname.startsWith('/dashboard/profile') ||
        pathname.startsWith('/dashboard/projects') ||
        pathname.startsWith('/dashboard/earnings')) &&
      role === 'Client'
    ) {
      if (pathname.startsWith('/dashboard/projects')) {
        return NextResponse.redirect(new URL('/dashboard/client/projects', request.url));
      }
      if (pathname.startsWith('/dashboard/earnings')) {
        return NextResponse.redirect(new URL('/dashboard/client/payments', request.url));
      }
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
