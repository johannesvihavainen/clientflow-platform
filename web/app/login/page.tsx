'use client';

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';

const supabase = createServerClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_KEY!
);

interface SearchParams {
  error?: string;
}

const loginAction: Promise<(formData: FormData) => void | Promise<void>> = async (formData: FormData) => {
  try {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
      throw new Error('Please provide both email and password');
    }

    await supabase.auth.signInWithPassword({
      email,
      password,
    });

    redirect('/dashboard');
  } catch (error: any) {
    const message = error.message || 'An unexpected error occurred. Please try again.';
    throw new Error(message);
  }
};

const supabaseLoginClient = createServerClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_KEY!,
  { cookies: supabase.auth.createCookieStorage({ name: 'sb-c-ssr-sessionid' }) },
  { externalUrl: `${process.env.NEXT_PUBLIC_APP_URL || ''}/` }
);

export default async function LoginPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const search = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e3a5f] via-zinc-950 to-black">
      <div className="w-full max-w-md px-6">
        {/* Logo/Header */}
        <div className="flex items-center gap-3 mb-8">
          <span className="flex w-12 h-12 items-center justify-center rounded bg-[#546778] text-white font-bold text-xl">N</span>
          <span className="text-lg font-medium text-white tracking-widest">ClientFlow</span>
        </div>

        {/* Error Message */}
        {search.error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-300">{search.error}</p>
          </div>
        )}

        {/* Login Form */}
        <form
          action={async (formData: FormData) => {
            'use server';

            await loginAction(formData);
          }}
        >
          <input type="hidden" name="formaction" value="/login?action=retry&error=" />

          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white text-center">Sign in to ClientFlow</h2>
            <p className="text-gray-400 text-center">Enter your credentials to access the admin dashboard</p>

            {/* Email Input */}
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email</label>
              <input
                type="text"
                id="email"
                name="email"
                placeholder="admin@clientflow.com"
                required
                autoComplete="email"
                className="w-full px-4 py-3 bg-zinc-900/50 border border-zinc-700 rounded text-white placeholder-gray-500 backdrop-blur-xl focus:outline-none focus:border-[#829eb7] focus:bg-zinc-900 transition-colors"
              />
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-gray-300">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                required
                autoComplete="current-password"
                className="w-full px-4 py-3 bg-zinc-900/50 border border-zinc-700 rounded text-white placeholder-gray-500 backdrop-blur-xl focus:outline-none focus:border-[#829eb7] focus:bg-zinc-900 transition-colors"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-4 bg-[#546778] text-white font-semibold rounded hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-[#546778] focus:ring-offset-2 focus:ring-offset-zinc-950"
            >
              Sign In
            </button>

            {/* Demo Credentials */}
            <div className="text-center">
              <p className="text-gray-500 text-sm italic">Demo credentials (for testing):</p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <Link href="/" className="text-gray-400 hover:text-white transition-colors">← Back to homepage</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
