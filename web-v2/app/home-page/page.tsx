import { Suspense } from 'react';
import { connection } from 'next/server';
import HomeClient from './HomeClient';
import { loadDemoBusiness } from '@/lib/business-server';
import { publicBusiness } from '@/lib/business-types';

export default function HomePage() {
  return <Suspense fallback={<main className="min-h-screen bg-zinc-950 text-white p-8">Ladataan yrityksen sivua...</main>}><DynamicHome /></Suspense>;
}

async function DynamicHome() {
  await connection();
  const settings = await loadDemoBusiness();
  return <HomeClient business={publicBusiness(settings)} />;
}
