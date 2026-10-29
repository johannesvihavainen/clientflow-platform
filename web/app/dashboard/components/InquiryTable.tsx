'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Inquiry, InquiryStatus } from '@/lib/types';
import { INQUIRY_STATUSES } from '@/lib/types';

interface InquiryTableProps {
  inquiries: Inquiry[];
  onStatusChange: (id: string, status: InquiryStatus) => void;
}

const STATUS_COLORS: Record<InquiryStatus, string> = {
  New: '#93c5fd',
  Contacted: '#fde047',
  Quoted: '#c4b5fd',
  Won: '#86efac',
  Lost: '#fca5a5',
};

export default function InquiryTable({ inquiries, onStatusChange }: InquiryTableProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'name'>('newest');
  const selected = inquiries.find((inquiry) => inquiry.id === selectedId);
  const ordered = [...inquiries].sort((a, b) => {
    return sortBy === 'name'
      ? a.name.localeCompare(b.name)
      : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <section className="bg-zinc-950 border border-white/10 rounded-lg p-4 md:p-6">
      <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white">Customer Inquiries <span className="text-gray-400 text-sm font-normal">({inquiries.length})</span></h2>
        <label className="flex items-center gap-2 text-sm text-gray-300">
          Sort
          <select aria-label="Sort inquiries" value={sortBy} onChange={(event) => setSortBy(event.target.value as 'newest' | 'name')} className="bg-zinc-900 border border-zinc-700 rounded p-2 text-white">
            <option value="newest">Newest first</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>
      </div>
      {ordered.length === 0 ? (
        <div className="text-center py-12 text-gray-300">No inquiries match these filters.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="text-xs text-gray-300 uppercase border-b border-zinc-800">
              <th scope="col" className="py-3 px-3 text-left">Customer</th>
              <th scope="col" className="py-3 px-3 text-left">Contact</th>
              <th scope="col" className="py-3 px-3 text-left">Vehicle</th>
              <th scope="col" className="py-3 px-3 text-left">Service</th>
              <th scope="col" className="py-3 px-3 text-left">Status</th>
              <th scope="col" className="py-3 px-3 text-left">Details</th>
            </tr></thead>
            <tbody>
              {ordered.map((inquiry) => (
                <tr key={inquiry.id} className="border-b border-zinc-800 hover:bg-zinc-900/60">
                  <td className="py-4 px-3"><div className="font-medium text-white">{inquiry.name}</div><div className="text-xs text-gray-400">{new Date(inquiry.createdAt).toLocaleDateString()}</div></td>
                  <td className="py-4 px-3"><div className="text-gray-200">{inquiry.email}</div><div className="text-gray-400">{inquiry.phone}</div></td>
                  <td className="py-4 px-3 text-gray-200">{inquiry.vehicleMake} {inquiry.vehicleModel}</td>
                  <td className="py-4 px-3 text-gray-200">{inquiry.requestedService}</td>
                  <td className="py-4 px-3">
                    <label className="sr-only" htmlFor={`status-${inquiry.id}`}>Status for {inquiry.name}</label>
                    <select id={`status-${inquiry.id}`} value={inquiry.status} onChange={(event) => onStatusChange(inquiry.id, event.target.value as InquiryStatus)} className="bg-zinc-900 border border-zinc-700 rounded px-2 py-2" style={{ color: STATUS_COLORS[inquiry.status] }}>
                      {INQUIRY_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </td>
                  <td className="py-4 px-3"><button type="button" onClick={() => setSelectedId(inquiry.id)} className="text-blue-300 underline hover:text-white">View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-6 flex justify-center">
        <Link href="/home-page" className="text-sm text-blue-300 hover:text-white underline">Submit a fictional inquiry</Link>
      </div>
      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80" onClick={() => setSelectedId(null)} />
          <section role="dialog" aria-modal="true" aria-labelledby="inquiry-detail-title" className="relative w-full max-w-lg rounded-xl border border-zinc-700 bg-zinc-900 p-6 text-gray-100 shadow-xl space-y-4">
            <div className="flex justify-between gap-3 items-center"><h3 id="inquiry-detail-title" className="text-xl font-semibold">Inquiry details</h3><button type="button" aria-label="Close inquiry details" onClick={() => setSelectedId(null)} className="text-xl">×</button></div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-gray-400">Customer</dt><dd>{selected.name}</dd>
              <dt className="text-gray-400">Email</dt><dd className="break-all">{selected.email}</dd>
              <dt className="text-gray-400">Phone</dt><dd>{selected.phone}</dd>
              <dt className="text-gray-400">Vehicle</dt><dd>{selected.vehicleMake} {selected.vehicleModel}</dd>
              <dt className="text-gray-400">Service</dt><dd>{selected.requestedService}</dd>
              <dt className="text-gray-400">Received</dt><dd>{new Date(selected.createdAt).toLocaleString()}</dd>
              <dt className="text-gray-400">Notes</dt><dd className="whitespace-pre-wrap break-words">{selected.additionalInfo || 'No additional details.'}</dd>
            </dl>
            <div><label htmlFor="detail-status" className="block text-sm text-gray-300 mb-2">Update status</label><select id="detail-status" value={selected.status} onChange={(event) => onStatusChange(selected.id, event.target.value as InquiryStatus)} className="w-full rounded border border-zinc-700 bg-zinc-800 px-3 py-2">{INQUIRY_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></div>
            <button type="button" onClick={() => setSelectedId(null)} className="w-full rounded bg-[#546778] py-2 text-white">Done</button>
          </section>
        </div>
      )}
    </section>
  );
}
