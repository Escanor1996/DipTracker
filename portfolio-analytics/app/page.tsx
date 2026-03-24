import SearchBar from '@/components/SearchBar';
import WatchlistGrid from '@/components/WatchlistGrid';
import { Activity } from 'lucide-react';

export default function Home() {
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
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold tracking-tight">Your Watchlist</h2>
          <div className="h-px bg-gradient-to-r from-gray-800 to-transparent flex-1 ml-6"></div>
        </div>
        
        <WatchlistGrid />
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
