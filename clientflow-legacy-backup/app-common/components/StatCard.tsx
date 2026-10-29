'use client';

interface StatProps {
  icon: string;
  title: string;
  value: string;
}

export default function StatCard({ icon, title, value }: StatProps) {
  return (
    <div className="bg-[#1e2b36] rounded-lg p-8">
      <div className="text-sm text-gray-400 font-medium">{title}</div>
      <div className="mt-2 text-3xl font-semibold text-white">{value}</div>
    </div>
  );
}
