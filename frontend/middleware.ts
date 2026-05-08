import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedRoutes = ['/dashboard', '/upload-center', '/mappings', '/validation-reports', '/nad-upload-status', '/audit-logs', '/analytics', '/settings', '/user-management'];

export function middleware(request: NextRequest) {
  const token = request.cookies.get('accessToken');
  const isProtected = protectedRoutes.some((route) => request.nextUrl.pathname.startsWith(route));

  if (isProtected && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (request.nextUrl.pathname === '/login' && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/upload-center/:path*', '/mappings/:path*', '/validation-reports/:path*', '/nad-upload-status/:path*', '/audit-logs/:path*', '/analytics/:path*', '/settings/:path*', '/user-management/:path*', '/login'],
};
