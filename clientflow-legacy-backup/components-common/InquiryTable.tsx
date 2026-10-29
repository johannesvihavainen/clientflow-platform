'use client';

import React from 'react';
import Link from 'next/link';
import FeatureCard from './FeatureCard';
import StatusBadge from '../../../../../components/inquiry-form/StatusBadge';

interface Inquiry {
  _id: string;
  customerName: string;
  contactNumber: string;
  serviceArea: string;
}

export default function InquiryTable({ inquiries, serviceArea }: { inquiries: Inquiry[], serviceArea?: string }) {
  const filteredInquiries = serviceArea ? 
    inquiries.filter(i => i.serviceArea === serviceArea) : inquiries;

  if (filteredInquiries.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No inquiries found
      </div>
    );
  }

  const featured = filteredInquiries.slice(0, 2);
  const additional = filteredInquiries.slice(2, 4);

  return (
    <div className="space-y-4">
      {featured.map((inquiry, index) => (
        <FeatureCard key={index} inquiry={inquiry} />
      ))}

      {additional.map((inquiry, index) => (
        <FeatureCard key={inquiry._id + index} inquiry={inquiry} />
      ))}
    </div>
  );
}

