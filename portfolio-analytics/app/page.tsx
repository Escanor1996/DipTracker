'use client';

import { useState } from 'react';
import SearchBar from '@/components/SearchBar';
import WatchlistGrid from '@/components/WatchlistGrid';
import { Activity, Clock, ArrowUpDown } from 'lucide-react';

export default function Home() {
  const [duration, setDuration] = useState('5Y');
  const [sortOrder, setSortOrder] = useState<'none' | 'asc' | 'desc'>('none');

  const toggleSort = () => {
    if (sortOrder === 'none') setSortOrder('desc');
    else if (sortOrder === 'desc') setSortOrder('asc');
    else setSortOrder('none');
  };

  return (
    <main className="min-h-screen bg-black text-white selection:bg-blue-500/30">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-gray-900 pb-16 pt-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black -z-10"></div>
        
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center p-2 bg-blue-500/10 rounded-2xl mb-6 text-blue-400 border border-blue-500/20 shadow-[0_0_30px_rgba(59,130,246,0.15)]">
            <Activity className="w-6 h-6 mr-2 animate-pulse" />
            <span className="font-semibold tracking-wide uppercase text-sm">DipTip Analytics Engine</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-br from-white to-gray-500">
            Buy the right dip. <br />
            <span className="text-blue-500">Ignore the noise.</span>
          </h1>
          
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 font-light">
            Evaluate whether an asset has dipped enough to justify deploying capital. We score dips from 0-100 based on historical recovery, valuation, and market breadth.
          </p>

          <SearchBar />
        </div>
      </div>

      {/* Dashboard Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-10 gap-6">
          <div className="flex items-center">
            <h2 className="text-3xl font-bold tracking-tight">Your Watchlist</h2>
            <div className="h-px bg-gradient-to-r from-gray-800 to-transparent w-24 ml-6 hidden md:block"></div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Sort Toggle */}
            <button
              onClick={toggleSort}
              className={`flex items-center px-4 py-2 rounded-xl border transition-all duration-300 ${
                sortOrder !== 'none' 
                  ? 'bg-blue-600/10 border-blue-500/50 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.1)]' 
                  : 'bg-gray-900/50 border-gray-800 text-gray-400 hover:border-gray-700'
              }`}
            >
              <ArrowUpDown className={`w-4 h-4 mr-2 transition-transform duration-500 ${sortOrder === 'asc' ? 'rotate-180' : ''}`} />
              <span className="text-sm font-bold uppercase tracking-wider">
                {sortOrder === 'none' ? 'Sort by Score' : sortOrder === 'desc' ? 'High to Low' : 'Low to High'}
              </span>
            </button>

            {/* Horizon Toggle */}
            <div className="flex items-center bg-gray-900/50 p-1 rounded-xl border border-gray-800">
              <div className="flex items-center px-3 py-1 mr-2 text-gray-500">
                <Clock className="w-4 h-4 mr-2" />
                <span className="text-xs font-bold uppercase tracking-wider">Horizon</span>
              </div>
              {['1Y', '3Y', '5Y'].map((d) => (
                <button
                  key={d}
                  onClick={() => setDuration(d)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                    duration === d 
                      ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' 
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <WatchlistGrid duration={duration} sortOrder={sortOrder} />
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-900 py-10 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>Portfolio Analytics Platform &copy; {new Date().getFullYear()}</p>
          <p className="mt-2 text-xs">Data provided by Yahoo Finance. Not financial advice.</p>
        </div>
      </footer>
    </main>
  );
}
