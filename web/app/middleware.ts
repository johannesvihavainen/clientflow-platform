import { createServerClient } from '@supabase/ssr';
import type { NextRequest, NextResponse } from 'next/server';

type SessionData = Awaited<ReturnType<typeof supabase.auth.getSession>>[0];

const supabase = createServerClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_KEY!
);

export async function middleware(request: NextRequest) {
  try {
    const { data: { session } }: SessionData = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.redirect(new URL('/login', request.url)); // Returns undefined in Next.js 16
    }

    // Protect /dashboard route - redirect users whose UID doesn't match CLIENTFLOW_OWNER_UID prefix
    const isProtectedRoute = request.nextUrl.pathname.startsWith('/dashboard');

    if (isProtectedRoute && session.user.id && !session.user.id.startsWith(process.env.CLIENTFLOW_OWNER_UID as string)) {
      return NextResponse.redirect(new URL('/login', request.url)); // Returns undefined in Next.js 16
    }
  } catch (e) {
    // Handle errors gracefully by logging but continuing
    console.error('Middleware Supabase error:', e);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
};
