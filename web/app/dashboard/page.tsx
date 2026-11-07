'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { FilterType, InquiryStatus } from '@/lib/types';
import { INQUIRY_STATUSES } from '@/lib/types';
import { BUSINESS_INFO } from '@/lib/config';
import { changeInquiryStatus } from '@/lib/storage';
import { useInquiries } from '@/lib/use-inquiries';
import InquiryTable from './components/InquiryTable';

export default function Dashboard() {
  if (!process.env.CLIENTFLOW_OWNER_UID) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        <p className="text-xl">Please set the CLIENTFLOW_OWNER_UID environment variable.</p>
      </div>
    );
  }

  const inquiries = useInquiries();
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<FilterType>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredInquiries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return inquiries.filter((inquiry) => {
      const matchesStatus = filter === 'All' || inquiry.status === filter;
      const matchesText = [inquiry.name, inquiry.email, inquiry.phone, inquiry.vehicleMake, inquiry.vehicleModel, inquiry.requestedService]
        .some((field) => field.toLowerCase().includes(query));
      return matchesStatus && matchesText;
    });
  }, [inquiries, filter, searchQuery]);

  const stats = useMemo(() => {
    const total = inquiries.length;
    const won = inquiries.filter((inquiry) => inquiry.status === 'Won').length;
    const pending = inquiries.filter((inquiry) => inquiry.status === 'Contacted' || inquiry.status === 'Quoted').length;
    return { total, won, pending };
  }, [inquiries]);

  function handleStatusChange(id: string, status: InquiryStatus) {
    try {
      setError('');
      changeInquiryStatus(id, status);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Could not save status change.');
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="sticky top-0 z-40 backdrop-blur-xl border-b border-white/10 bg-black/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center gap-4">
          <Link href="/home-page" className="flex items-center gap-3">
            <span aria-hidden="true" className="flex w-9 h-9 items-center justify-center rounded bg-[#546778] font-bold">N</span>
            <span className="text-sm font-medium text-white tracking-widest">{BUSINESS_INFO.name}</span>
          </Link>
          <Link href="/home-page" className="px-3 py-2 rounded text-sm bg-zinc-800 hover:bg-zinc-700">Customer Homepage</Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <section className="mb-8 bg-gradient-to-r from-[#1e3a5f] to-[#0d1a2e] rounded-lg p-8">
          <p className="text-xs font-medium tracking-wider uppercase text-blue-200 mb-2">ClientFlow · Local Demonstration</p>
          <h1 className="text-3xl font-bold text-white">Inquiry Dashboard</h1>
          <p className="mt-2 text-zinc-300">Manage fictional inquiries stored in this browser. Not a secure production inbox.</p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-zinc-950 border border-white/10 rounded-lg p-6"><span className="text-sm text-zinc-300">Total Inquiries</span><div className="mt-2 text-3xl font-semibold">{stats.total}</div></div>
          <div className="bg-zinc-950 border border-white/10 rounded-lg p-6"><span className="text-sm text-zinc-300">Won Quotes</span><div className="mt-2 text-3xl font-semibold text-green-300">{stats.won}</div></div>
          <div className="bg-zinc-950 border border-white/10 rounded-lg p-6"><span className="text-sm text-zinc-300">Contacted & Quoted</span><div className="mt-2 text-3xl font-semibold text-blue-200">{stats.pending}</div></div>
        </div>

        <section aria-label="Search and filter inquiries" className="bg-zinc-950 border border-white/10 rounded-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-end">
            <div className="flex-1"><label htmlFor="search-inquiries" className="block text-sm text-zinc-300 mb-2">Search inquiries</label><input id="search-inquiries" type="search" placeholder="Name, email, vehicle, service..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded text-white placeholder-zinc-400 focus:outline-none focus:border-[#829eb7]" /></div>
            <div><label htmlFor="filter-status" className="block text-sm text-zinc-300 mb-2">Status</label><select id="filter-status" value={filter} onChange={(event) => setFilter(event.target.value as FilterType)} className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded text-white focus:outline-none focus:border-[#829eb7]"><option value="All">All Statuses</option>{INQUIRY_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></div>
          </div>
        </section>

        {error && <p role="alert" className="mb-4 text-red-300">{error}</p>}
        <InquiryTable inquiries={filteredInquiries} onStatusChange={handleStatusChange} />
      </main>
    </div>
  );
}
