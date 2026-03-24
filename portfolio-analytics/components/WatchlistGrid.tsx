'use client';

import { useEffect, useState } from 'react';
import WatchlistItem from './WatchlistItem';

export default function WatchlistGrid({ 
  duration, 
  sortOrder = 'none' 
}: { 
  duration: string, 
  sortOrder?: 'none' | 'asc' | 'desc' 
}) {
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [results, setResults] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState<Record<string, boolean>>({});

  // 1. Fetch the base watchlist
  useEffect(() => {
    fetch('/api/watchlist')
      .then(res => res.json())
      .then(data => {
        setWatchlist(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // 2. Fetch full data for each item when watchlist or duration changes
  useEffect(() => {
    if (watchlist.length === 0) return;

    const fetchAllData = async () => {
      const newItemsLoading: Record<string, boolean> = {};
      watchlist.forEach(item => {
        newItemsLoading[item.ticker] = true;
      });
      setItemsLoading(newItemsLoading);

      const promises = watchlist.map(async (item) => {
        try {
          const res = await fetch(`/api/asset/${item.ticker}?window=${duration}`);
          const data = await res.json();
          setResults(prev => ({ ...prev, [item.ticker]: data }));
        } catch (err) {
          console.error(`Failed to fetch ${item.ticker}:`, err);
        } finally {
          setItemsLoading(prev => ({ ...prev, [item.ticker]: false }));
        }
      });

      await Promise.all(promises);
    };

    fetchAllData();
  }, [watchlist, duration]);

  if (loading) {
    return <div className="text-gray-500 text-center py-10">Loading watchlist...</div>;
  }

  if (watchlist.length === 0) {
    return (
      <div className="text-center py-16 px-4 border border-dashed border-gray-800 rounded-3xl bg-gray-900/50">
        <h3 className="text-xl font-medium text-gray-300 mb-2">Your Watchlist is Empty</h3>
        <p className="text-gray-500">Search for an asset above and add it to monitor its dip score.</p>
      </div>
    );
  }

  // 3. Apply sorting
  const sortedWatchlist = [...watchlist].sort((a, b) => {
    if (sortOrder === 'none') return 0;
    
    const scoreA = results[a.ticker]?.dipScore ?? (sortOrder === 'asc' ? Infinity : -Infinity);
    const scoreB = results[b.ticker]?.dipScore ?? (sortOrder === 'asc' ? Infinity : -Infinity);

    return sortOrder === 'asc' ? scoreA - scoreB : scoreB - scoreA;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {sortedWatchlist.map(item => (
        <WatchlistItem 
          key={item.id} 
          ticker={item.ticker} 
          data={results[item.ticker]}
          loading={itemsLoading[item.ticker]}
        />
      ))}
    </div>
  );
}
