import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication
const protectedRoutes = ['/dashboard', '/perfil', '/minhas-inscricoes', '/questionario'];
const adminOnlyRoutes = ['/dashboard/utilizadores', '/dashboard/definicoes', '/dashboard/analiticas'];
const managerRoutes = ['/dashboard'];
const authRoutes = ['/login', '/registar'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;
  const role = request.cookies.get('role')?.value;

  // Redirect authenticated users away from auth pages
  if (authRoutes.some((route) => pathname === route) && token) {
    if (role === 'user') {
      return NextResponse.redirect(new URL('/perfil', request.url));
    }
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Check if route is protected
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));
  if (isProtected && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Check admin-only routes
  if (adminOnlyRoutes.some((route) => pathname.startsWith(route)) && role !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Check that users can't access dashboard
  if (pathname.startsWith('/dashboard') && role === 'user') {
    return NextResponse.redirect(new URL('/perfil', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/perfil',
    '/minhas-inscricoes',
    '/questionario/:path*',
    '/login',
    '/registar',
  ],
};
