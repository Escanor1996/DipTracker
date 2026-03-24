'use client';

import { useEffect, useState } from 'react';
import WatchlistItem from './WatchlistItem';

export default function WatchlistGrid({ duration }: { duration: string }) {
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {watchlist.map(item => (
        <WatchlistItem key={item.id} ticker={item.ticker} duration={duration} />
      ))}
    </div>
  );
}
