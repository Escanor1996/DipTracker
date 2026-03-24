'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export default function SearchBar() {
  const [ticker, setTicker] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (ticker.trim()) {
      router.push(`/asset/${ticker.trim().toUpperCase()}`);
    }
  };

  return (
    <form onSubmit={handleSearch} className="relative w-full max-w-xl mx-auto mb-8 group">
      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <Search className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
      </div>
      <input
        type="text"
        className="block w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-900 border border-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-xl"
        placeholder="Search e.g. RELIANCE, NIFTY_50, AAPL:NASDAQ..."
        value={ticker}
        onChange={(e) => setTicker(e.target.value)}
      />
      <p className="mt-2 text-xs text-center text-gray-500">
        Tip: Use <code className="text-blue-400">SYMBOL:EXCHANGE</code> for specific markets (default: NSE)
      </p>
      <button 
        type="submit" 
        className="absolute top-2 right-2 bottom-2 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-colors"
        style={{ top: '8px', bottom: 'auto', height: '48px' }}
      >
        Analyze
      </button>
    </form>
  );
}
