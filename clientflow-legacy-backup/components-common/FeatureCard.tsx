import React from 'react';

export default function FeatureCard({ title, description, icon }) {
  return (
    <div className="flex items-center gap-4 bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
      {icon && <div className="flex-shrink-0">{icon}</div>}
      <div>
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  );
}
