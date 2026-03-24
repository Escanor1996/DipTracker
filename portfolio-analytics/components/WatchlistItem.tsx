'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TrendingDown, TrendingUp, AlertTriangle } from 'lucide-react';

export default function WatchlistItem({ ticker, duration }: { ticker: string, duration: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/asset/${ticker}?window=${duration}`)
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [ticker, duration]);

  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-gray-900 border border-gray-800 animate-pulse h-48 flex flex-col justify-between">
        <div className="h-6 bg-gray-800 rounded w-1/3"></div>
        <div className="h-10 bg-gray-800 rounded w-1/2"></div>
        <div className="h-4 bg-gray-800 rounded w-1/4"></div>
      </div>
    );
  }

  if (!data || data.error) {
    return (
      <div className="p-6 rounded-2xl bg-gray-900 border border-red-900/50 flex items-center mb-4">
        <AlertTriangle className="text-red-500 mr-3" />
        <span className="text-red-400">Failed to load {ticker}</span>
      </div>
    );
  }

  const isPositive = data.changePercent >= 0;
  const scoreColor = data.dipScore > 75 ? 'text-green-400' : data.dipScore > 50 ? 'text-yellow-400' : 'text-red-400';

  return (
    <Link href={`/asset/${ticker}`}>
      <div className="group p-6 rounded-2xl bg-gray-900 border border-gray-800 hover:border-blue-500 transition-all cursor-pointer relative overflow-hidden h-full flex flex-col">
        {/* Background glow effect */}
        <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-2xl opacity-0 group-hover:opacity-10 transition duration-500"></div>
        
        <div className="relative z-10 flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">{data.ticker}</h3>
            <p className="text-sm text-gray-400 truncate w-32 md:w-48">{data.name}</p>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-lg font-semibold text-white">₹{data.currentPrice.toFixed(2)}</span>
            <span className={`text-sm flex items-center font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
              {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
              {Math.abs(data.changePercent).toFixed(2)}%
            </span>
          </div>
        </div>
        
        <div className="mt-auto relative z-10">
          <div className="flex justify-between items-end mb-2">
            <span className="text-sm text-gray-400 font-medium tracking-wide uppercase">Dip Score</span>
            <span className={`text-3xl font-black tracking-tight ${scoreColor}`}>{data.dipScore}</span>
          </div>
          {/* Progress bar */}
          <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
            <div 
              className={`h-full opacity-80 rounded-full transition-all duration-1000 ${data.dipScore > 75 ? 'bg-green-500' : data.dipScore > 50 ? 'bg-yellow-500' : 'bg-red-500'}`} 
              style={{ width: `${data.dipScore}%` }}
            />
          </div>
        </div>
      </div>
    </Link>
  );
}
