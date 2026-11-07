'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import type { FilterType, Inquiry, InquiryStatus } from '@/lib/types';
import { INQUIRY_STATUSES, STATUS_LABELS } from '@/lib/types';
import type { PublicBusiness } from '@/lib/business-types';
import InquiryTable from './components/InquiryTable';
import { logout } from '@/app/login/actions';

async function fetchInquiries(): Promise<Inquiry[]> {
  const response = await fetch('/api/inquiries', { cache: 'no-store' });
  if (!response.ok) {
    const json: { error?: string } = await response.json().catch(() => ({}));
    throw new Error(json.error || 'Tietojen lataaminen epäonnistui.');
  }
  const result: { inquiries: Inquiry[] } = await response.json();
  return result.inquiries;
}

export default function DashboardClient({ business }: { business: PublicBusiness }) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<FilterType>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    fetchInquiries()
      .then((result) => { if (active) { setInquiries(result); setError(''); } })
      .catch((problem: unknown) => { if (active) setError(problem instanceof Error ? problem.message : 'Yhteysvirhe.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function refreshInquiries() {
    setRefreshing(true);
    try {
      const result = await fetchInquiries();
      setInquiries(result);
      setError('');
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Yhteysvirhe.');
    } finally {
      setRefreshing(false);
    }
  }

  const filteredInquiries = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase('fi-FI');
    return inquiries.filter((inquiry) => {
      const matchesStatus = filter === 'All' || inquiry.status === filter;
      const matchesText = [inquiry.name, inquiry.email, inquiry.phone, inquiry.vehicleMake, inquiry.vehicleModel, inquiry.requestedService]
        .some((field) => field.toLocaleLowerCase('fi-FI').includes(query));
      return matchesStatus && matchesText;
    });
  }, [inquiries, filter, searchQuery]);

  const stats = useMemo(() => ({
    total: inquiries.length,
    won: inquiries.filter((inquiry) => inquiry.status === 'Won').length,
    pending: inquiries.filter((inquiry) => inquiry.status === 'Contacted' || inquiry.status === 'Quoted').length,
  }), [inquiries]);

  async function handleStatusChange(id: string, status: InquiryStatus) {
    setError('');
    try {
      const response = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const body: { error?: string } = await response.json().catch(() => ({}));
        throw new Error(body.error || 'Tilan päivitys epäonnistui.');
      }
      setInquiries((current) => current.map((inquiry) => inquiry.id === id ? { ...inquiry, status } : inquiry));
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Yhteysvirhe tilaa päivitettäessä.');
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="sticky top-0 z-40 backdrop-blur-xl border-b border-white/10 bg-black/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span aria-hidden="true" className="flex w-9 h-9 items-center justify-center rounded bg-[#546778] font-bold">P</span>
            <span className="text-sm font-medium text-white tracking-widest">{business.name}</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="px-3 py-2 rounded text-sm bg-zinc-800 hover:bg-zinc-700">Etusivu</Link>
            <Link href="/settings" className="px-3 py-2 rounded text-sm bg-zinc-800 hover:bg-zinc-700">Asetukset</Link>
            <form action={logout}><button type="submit" className="px-3 py-2 rounded text-sm border border-white/20 hover:bg-zinc-800">Kirjaudu ulos</button></form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <section className="mb-8 bg-gradient-to-r from-[#1e3a5f] to-[#0d1a2e] rounded-lg p-8">
          <p className="text-xs font-medium tracking-wider uppercase text-blue-200 mb-2">ClientFlow · Suomenkielinen esittelyversio</p>
          <h1 className="text-3xl font-bold text-white">Tarjouspyyntöjen hallinta</h1>
          <p className="mt-2 text-zinc-300">Hallitse Supabaseen tallennettuja kuvitteellisia tarjouspyyntöjä. Vain testikäyttöön.</p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-zinc-950 border border-white/10 rounded-lg p-6"><span className="text-sm text-zinc-300">Tarjouspyyntöjä yhteensä</span><div className="mt-2 text-3xl font-semibold">{stats.total}</div></div>
          <div className="bg-zinc-950 border border-white/10 rounded-lg p-6"><span className="text-sm text-zinc-300">Voitetut tarjoukset</span><div className="mt-2 text-3xl font-semibold text-green-300">{stats.won}</div></div>
          <div className="bg-zinc-950 border border-white/10 rounded-lg p-6"><span className="text-sm text-zinc-300">Yhteydenotot ja tarjoukset</span><div className="mt-2 text-3xl font-semibold text-blue-200">{stats.pending}</div></div>
        </div>

        <section aria-label="Tarjouspyyntöjen haku ja suodatus" className="bg-zinc-950 border border-white/10 rounded-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-end">
            <div className="flex-1"><label htmlFor="search-inquiries" className="block text-sm text-zinc-300 mb-2">Hae tarjouspyyntöjä</label><input id="search-inquiries" type="search" placeholder="Nimi, sähköposti, auto, palvelu..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded text-white placeholder-zinc-400 focus:outline-none focus:border-[#829eb7]" /></div>
            <div><label htmlFor="filter-status" className="block text-sm text-zinc-300 mb-2">Tila</label><select id="filter-status" value={filter} onChange={(event) => setFilter(event.target.value as FilterType)} className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded text-white focus:outline-none focus:border-[#829eb7]"><option value="All">Kaikki tilat</option>{INQUIRY_STATUSES.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}</select></div>
            <button type="button" disabled={refreshing} onClick={() => void refreshInquiries()} className="px-4 py-3 rounded bg-[#546778] disabled:opacity-50 text-sm font-medium">{refreshing ? 'Päivitetään...' : 'Päivitä tiedot'}</button>
          </div>
        </section>

        {error && <p role="alert" className="mb-4 text-red-300">{error}</p>}
        {loading ? <p role="status" className="text-gray-300">Ladataan tarjouspyyntöjä...</p> : <InquiryTable inquiries={filteredInquiries} onStatusChange={handleStatusChange} />}
      </main>
    </div>
  );
}
