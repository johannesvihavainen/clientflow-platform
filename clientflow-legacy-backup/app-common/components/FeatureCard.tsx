'use client';

import Link from 'next/link';

interface FeatureCardProps {
  id: string;
  name: string;
  description: string;
  price: number;
}

export default function FeatureCard({ name, description, price }: FeatureCardProps) {
  return (
    <div className="bg-[#1e2b36] rounded-lg p-8 space-y-4 hover:bg-[#2a3d50] transition-colors">
      <h3 className="text-lg font-semibold text-white">{name}</h3>
      <p className="text-sm text-gray-400">{description}</p>
      <div className="pt-4 border-t border-gray-700 mt-6 flex justify-between items-center">
        <span className="text-xl font-medium text-white">${price}</span>
        <Link 
          href="/"
          className="px-4 py-2 text-sm bg-[#546778] text-white rounded hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          Book Now
        </Link>
      </div>
    </div>
  );
}
