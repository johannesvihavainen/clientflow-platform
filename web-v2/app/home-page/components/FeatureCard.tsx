'use client';

interface FeatureCardProps {
  id: string;
  name: string;
  description: string;
  price: number;
  onSelect: (service: string) => void;
}

export default function FeatureCard({ name, description, price, onSelect }: FeatureCardProps) {
  return (
    <article className="bg-[#1e2b36] rounded-lg p-8 space-y-4 hover:bg-[#2a3d50] transition-colors">
      <h3 className="text-lg font-semibold text-white">{name}</h3>
      <p className="text-sm text-gray-300">{description}</p>
      <div className="pt-4 border-t border-gray-700 mt-6 flex justify-between items-center gap-4">
        <span className="text-xl font-medium text-white">Alkaen {price.toLocaleString('fi-FI')} €</span>
        <button type="button" onClick={() => onSelect(name)} className="px-4 py-2 text-sm bg-[#546778] text-white rounded hover:opacity-90 transition-opacity whitespace-nowrap">Pyydä tarjous</button>
      </div>
    </article>
  );
}
