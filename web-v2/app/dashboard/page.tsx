import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import DashboardClient from './DashboardClient';
import { normalizeBusiness, DEFAULT_BUSINESS } from '@/lib/business-settings';
import { publicBusiness } from '@/lib/business-types';

// Defense in depth: authorization is checked in the page, not just in Proxy.
// This protects the UI only. Future database operations must still use RLS.
export default function DashboardPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-zinc-950 text-white p-8">Ladataan hallintapaneelia...</main>}>
      <VerifiedDashboard />
    </Suspense>
  );
}

async function VerifiedDashboard() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) {
    redirect('/login');
  }

  const ownerId = process.env.CLIENTFLOW_OWNER_UID;
  if (!ownerId || data.claims.sub !== ownerId) {
    redirect('/login?error=unauthorized');
  }

  // Pyynnöt haetaan Supabase-tietokannasta omistajan käyttöoikeuksilla.
  const { data: businessRow, error: businessError } = await supabase.from('business_settings').select('*').eq('id', 'demo').maybeSingle();
  if (businessError) console.error('Dashboard settings read failed:', businessError.code);
  return <DashboardClient business={publicBusiness(businessRow ? normalizeBusiness(businessRow) : DEFAULT_BUSINESS)} />;
}
