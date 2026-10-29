'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import InquiryFormModal from './InquiryFormModal';
import { useState, useEffect } from 'react';

const INQUIRY_STATUS_COLORS = {
  New: '#4F46E5',
  InProgress: '#0891B2',
  Completed: '#22C55E',
  Cancelled: '#EF4444',
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

interface Inquiry {
  id: string;
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  inquiryType: string;
  status: string;
  submittedAt: number;
  createdAt: number;
  notes?: string;
}

const INITIAL_INQUIRIES: Inquiry[] = [
  {
    id: '1730249855',
    businessName: 'ABC Corp',
    contactName: 'John Smith',
    email: 'john@example.com',
    phone: '+1 (555) 123-4567',
    inquiryType: 'General Inquiry',
    status: 'New',
    submittedAt: Date.now(),
    createdAt: new Date().getTime() - 86400000,
  },
  {
    id: '1730249900',
    businessName: 'XYZ Company',
    contactName: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+1 (555) 987-6543',
    inquiryType: 'Web Development',
    status: 'In Progress',
    submittedAt: Date.now(),
    createdAt: new Date().getTime() - 1000,
  },
];

export default function InquiryTable({ inquiries }: { inquiries?: Inquiry[] }) {
  const [displayedInquiries, setDisplayedInquiries] = useState(
    inquiries || INITIAL_INQUIRIES
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    setDisplayedInquiries(inquiries ?? INITIAL_INQUIRIES);
  }, [inquiries]);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Recent Inquiries</h2>
        <Link
          href="/dashboard/new-inquiry"
          className="px-5 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-lg font-medium transition-colors duration-200"
        >
          New Inquiry
        </Link>
      </div>

      <InquiryFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={(data) => {
          const inquiry: Inquiry = {
            id: data.inquiryType?.toString() || Date.now().toString(),
            ...data,
          };

          const updatedInquiries = [...displayedInquiries, inquiry];
          localStorage.setItem('clientflow_inquiries', JSON.stringify(updatedInquiries));
        }}
      />

      <div className="mt-6">
        {displayedInquiries.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-white rounded-lg border-2 border-dashed border-gray-300">
            No inquiries yet. Start adding some!
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border-2 border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 bg-white">
              <thead className="bg-gray-50">
                <tr>
                  {['Business', 'Contact', 'Type', 'Status', 'Submit Date'].map((header) => (
                    <th
                      key={header}
                      className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {displayedInquiries.map((inquiry) => (
                  <tr key={inquiry.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {inquiry.businessName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        {inquiry.email && (
                          <a
                            href={`mailto:${inquiry.email}`}
                            className="text-sm text-purple-700 hover:text-purple-900 font-medium"
                          >
                            {inquiry.contactName} &lt;{inquiry.email}&gt;
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-full bg-purple-100 text-gray-800">
                        {inquiry.inquiryType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-full ${
                          INQUIRY_STATUS_COLORS[inquiry.status] ? `bg-${inquiry.status.toLowerCase()}-100 text-${inquiry.status === 'Cancelled' ? 'red' : inquiry.status.toLowerCase()}-800` : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {inquiry.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(inquiry.submittedAt.toString())}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
