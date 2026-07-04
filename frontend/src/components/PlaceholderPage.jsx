import React from 'react';
import { Construction } from 'lucide-react';

const PlaceholderPage = ({ title, description }) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-12 flex flex-col items-center justify-center text-center shadow-xs min-h-[400px]">
        <div className="p-4 rounded-full bg-green-50 text-primary mb-4">
          <Construction size={40} />
        </div>
        <h2 className="text-lg font-bold text-gray-800">Feature Coming Soon</h2>
        <p className="text-sm text-gray-500 max-w-sm mt-2">
          We are currently implementing the database logic and component layouts for {title.toLowerCase()}. Stay tuned for updates!
        </p>
      </div>
    </div>
  );
};

export default PlaceholderPage;
