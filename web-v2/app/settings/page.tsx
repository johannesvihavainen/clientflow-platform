import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { normalizeBusiness } from '@/lib/business-settings';
import SettingsClient from './SettingsClient';

export default function SettingsPage() {
  return <Suspense fallback={<main className="min-h-screen bg-zinc-950 text-white p-8">Ladataan asetuksia...</main>}><SettingsContent /></Suspense>;
}

async function SettingsContent() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) redirect('/login');
  if (!process.env.CLIENTFLOW_OWNER_UID || data.claims.sub !== process.env.CLIENTFLOW_OWNER_UID) redirect('/login?error=unauthorized');
  const result = await supabase.from('business_settings').select('*').eq('id', 'demo').maybeSingle();
  if (result.error || !result.data) return <main className="min-h-screen bg-zinc-950 text-white p-8"><h1 className="text-2xl font-semibold">Yritysasetuksia ei löytynyt</h1><p className="mt-4">Suorita ensin Supabasessa SQL-tiedosto 02-asetukset-ja-rajoitukset.sql.</p></main>;
  return <SettingsClient initial={normalizeBusiness(result.data)} />;
}
