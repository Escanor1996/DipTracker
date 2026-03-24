'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash2, Check, AlertCircle, Activity } from 'lucide-react';
import Chart from '@/components/Chart';
import Link from 'next/link';

export default function AssetPage() {
  const { ticker: rawTicker } = useParams();
  const ticker = typeof rawTicker === 'string' ? decodeURIComponent(rawTicker).toUpperCase() : '';
  const router = useRouter();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [window, setWindow] = useState('5Y');
  const [inWatchlist, setInWatchlist] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!ticker) return;

    setLoading(true);
    // Fetch Asset Data with duration
    fetch(`/api/asset/${ticker}?window=${window}`)
      .then(res => res.json())
      .then(d => {
        if (d.error) setError(d.error);
        else setData(d);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch data');
        setLoading(false);
      });

    // Check Watchlist
    fetch('/api/watchlist')
      .then(res => res.json())
      .then((list: any[]) => {
        if (list.some(item => item.ticker === ticker)) {
          setInWatchlist(true);
        }
      });
  }, [ticker, window]);

  const toggleWatchlist = async () => {
    setActionLoading(true);
    try {
      if (inWatchlist) {
        await fetch(`/api/watchlist?ticker=${ticker}`, { method: 'DELETE' });
        setInWatchlist(false);
      } else {
        await fetch('/api/watchlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticker })
        });
        setInWatchlist(true);
      }
    } catch (e) {
      console.error(e);
    }
    setActionLoading(false);
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center">
        <Activity className="w-12 h-12 text-blue-500 animate-pulse mb-4" />
        <p className="text-xl font-medium text-gray-400">Analyzing {ticker}...</p>
      </div>
    );
  }

  if (error || (!data && !loading)) {
    return (
      <div className="min-h-screen bg-black text-white p-8 max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center text-gray-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </Link>
        <div className="border border-red-900/50 bg-red-900/10 rounded-3xl p-12 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">Asset Not Found</h1>
          <p className="text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  const scoreColor = data.dipScore > 75 ? 'text-green-500' : data.dipScore > 50 ? 'text-yellow-500' : 'text-red-500';

  return (
    <main className="min-h-screen bg-black text-white selection:bg-blue-500/30 pb-20">
      {/* Header */}
      <div className="border-b border-gray-900 px-4 py-6 sticky top-0 bg-black/80 backdrop-blur-xl z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/" className="p-2 hover:bg-gray-800 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold">{data.ticker}</h1>
              <p className="text-sm rounded-full bg-gray-800 px-3 py-0.5 inline-block text-gray-300 mt-1">{data.name}</p>
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-right">
              <div className="text-2xl font-bold">₹{data.currentPrice.toFixed(2)}</div>
              <div className={`text-sm font-medium ${data.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {data.changePercent >= 0 ? '+' : ''}{data.changePercent.toFixed(2)}% Today
              </div>
            </div>
            <button
              onClick={toggleWatchlist}
              disabled={actionLoading}
              className={`flex items-center px-5 py-2.5 rounded-xl font-medium transition-all ${
                inWatchlist 
                ? 'bg-gray-800 text-white hover:bg-red-900/30 hover:text-red-400 hover:border-red-900 border border-transparent' 
                : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20'
              }`}
            >
              {actionLoading ? (
                <Activity className="w-4 h-4 animate-spin" />
              ) : inWatchlist ? (
                <>
                  <Trash2 className="w-4 h-4 mr-2" /> Remove
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" /> Add to Watchlist
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content: Chart */}
        <div className="lg:col-span-2 space-y-8">
          <div className="p-6 rounded-3xl bg-gray-900 border border-gray-800 shadow-2xl relative">
            {loading && (
              <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] z-10 rounded-3xl flex items-center justify-center">
                <Activity className="w-8 h-8 text-blue-500 animate-spin" />
              </div>
            )}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 space-y-4 md:space-y-0">
              <div>
                <h2 className="text-xl font-bold">Price Action ({window})</h2>
                <div className="text-sm text-gray-400 mt-1">
                  52W High: <span className="text-white">₹{data.high52wk?.toFixed(2)}</span>
                  <span className="mx-2">|</span>
                  Drop from High: <span className="text-red-400">{data.dropPercent?.toFixed(2)}%</span>
                </div>
              </div>
              
              <div className="flex bg-black p-1 rounded-xl border border-gray-800">
                {['1Y', '3Y', '5Y'].map((w) => (
                  <button
                    key={w}
                    onClick={() => setWindow(w)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                      window === w 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                      : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
            {data.chartData && <Chart data={data.chartData} currentPrice={data.currentPrice} />}
          </div>
        </div>

        {/* Sidebar: Dip Score Breakdown */}
        <div className="space-y-6">
          <div className="p-8 rounded-3xl bg-gradient-to-br border from-gray-900 to-black border-gray-800 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Activity className="w-64 h-64" />
            </div>
            <div className="relative z-10">
              <h2 className="text-gray-400 uppercase tracking-widest text-xs font-bold mb-2">DipTip Score</h2>
              <div className={`text-7xl font-black tracking-tighter mb-4 ${scoreColor}`}>
                {data.dipScore}
              </div>
              <div className="h-2 w-full bg-gray-800 rounded-full mb-8 overflow-hidden">
                <div 
                  className={`h-full opacity-80 rounded-full transition-all duration-1000 ${data.dipScore > 75 ? 'bg-green-500' : data.dipScore > 50 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                  style={{ width: `${data.dipScore}%` }}
                />
              </div>

              <div className="space-y-4">
                <ScoreBar label="Recovery History (30)" value={data.scoreBreakdown.recoveryHistory} max={30} />
                <ScoreBar label="Valuation PE (25)" value={data.scoreBreakdown.valuation} max={25} />
                <ScoreBar label="Selloff Breadth (20)" value={data.scoreBreakdown.selloffBreadth} max={20} />
                <ScoreBar label="Drop Sweet Spot (10)" value={data.scoreBreakdown.sweetSpot} max={10} />
                <ScoreBar label="Asset Quality (10)" value={data.scoreBreakdown.assetQuality} max={10} />
                <ScoreBar label="Falling Knife Guard (5)" value={data.scoreBreakdown.fallingKnife} max={5} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function ScoreBar({ label, value, max }: { label: string, value: number, max: number }) {
  const percent = (value / max) * 100;
  return (
    <div>
      <div className="flex justify-between items-end mb-1">
        <span className="text-sm font-medium text-gray-300">{label}</span>
        <span className="text-sm font-bold">{value}<span className="text-gray-600 text-xs">/{max}</span></span>
      </div>
      <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
        <div className="h-full bg-blue-500 rounded-full opacity-80" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
