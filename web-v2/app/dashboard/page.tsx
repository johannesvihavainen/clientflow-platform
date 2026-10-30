import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import DashboardClient from './DashboardClient';

// Defense in depth: authorization is checked in the page, not just in Proxy.
// This protects the UI only. Future database operations must still use RLS.
export default function DashboardPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-zinc-950 text-white p-8">Loading dashboard…</main>}>
      <VerifiedDashboard />
    </Suspense>
  );
}

async function VerifiedDashboard() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) {
    redirect('/login');
  }

  const ownerId = process.env.CLIENTFLOW_OWNER_UID;
  if (!ownerId || data.claims.sub !== ownerId) {
    redirect('/login?error=unauthorized');
  }

  // The existing interface still uses fictional localStorage records.
  return <DashboardClient />;
}
