// apps/web/proxy.ts
import { NextRequest, NextResponse } from 'next/server';

// Public routes that don't need authentication
const publicRoutes = [
  '/',
  '/auth/signin',
  '/auth/signup',
  '/restaurants',
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if current path is public
  const isPublicRoute = publicRoutes.some(route => 
    pathname === route || pathname.startsWith('/restaurants/')
  );

  // Check for session cookie
  const hasSession = request.cookies.has('better-auth.session_token');
  
  console.log(`[Proxy] ${pathname} - Auth: ${hasSession}, Public: ${isPublicRoute}`);

  // Allow public routes
  if (isPublicRoute) {
    return NextResponse.next();
  }
  
  // Protect other routes - redirect to signin
  if (!hasSession) {
    const signInUrl = new URL('/auth/signin', request.url);
    signInUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(signInUrl);
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};