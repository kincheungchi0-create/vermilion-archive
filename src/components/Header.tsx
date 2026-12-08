import React from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  ShieldCheck,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { ARCHIVE_LOTS } from '../data/lots';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  bagCount: number;
  watchlistCount: number;
  watchlistOnly: boolean;
  onToggleWatchlistOnly: () => void;
  onOpenBag: () => void;
  onOpenCert: () => void;
  onOpenTradeIn: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  bagCount,
  watchlistCount,
  watchlistOnly,
  onToggleWatchlistOnly,
  onOpenBag,
  onOpenCert,
  onOpenTradeIn,
}) => {
  const tickerItems = ARCHIVE_LOTS.slice(0, 7);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/90 bg-white/92 backdrop-blur-md">
      {/* Live Market Pulse Ticker */}
      <div className="overflow-hidden border-b border-zinc-800 bg-[#0B0D12] py-1.5 text-[11px] font-mono text-zinc-300">
        <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
          {[...tickerItems, ...tickerItems].map((lot, i) => (
            <span key={`${lot.id}-${i}`} className="inline-flex items-center gap-2">
              <span className="text-zinc-500">{lot.lotCode}</span>
              <span className="font-semibold text-white">{lot.name}</span>
              <span className="text-zinc-400">
                {lot.grader === 'RAW' ? lot.gradeText : `${lot.grader} ${lot.gradeScore}`}
              </span>
              <span className="font-bold text-white">${lot.price.toLocaleString()}</span>
              <span className="inline-flex items-center gap-0.5 text-emerald-400">
                <TrendingUp className="h-3 w-3" />+{lot.change30d}%
              </span>
              <span className="text-zinc-700">|</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <a href="#top" className="group flex shrink-0 items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B0D12] shadow-sm transition-transform group-hover:scale-105">
            <span className="absolute inset-0 rounded-xl bg-gradient-to-tr from-[#E11D48]/30 to-transparent" />
            <svg viewBox="0 0 28 28" className="relative h-6 w-6" fill="none">
              <path d="M5 7L14 23L23 7" stroke="#E11D48" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="14" cy="9" r="3" fill="#FFFFFF" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-[#0B0D12]">
                VERMILION ARCHIVE
              </span>
              <span className="hidden rounded bg-rose-50 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#E11D48] sm:inline-block">
                TCG EXCHANGE
              </span>
            </div>
            <p className="hidden text-[11px] text-zinc-500 sm:block">
              Authenticated Graded Slabs · Tokyo & New York Vaults
            </p>
          </div>
        </a>

        {/* Desktop Search */}
        <div className="relative hidden max-w-md flex-1 md:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Charizard, Umbreon, Black Label, cert #..."
            className="w-full rounded-full border border-zinc-200 bg-zinc-50/90 py-2 pl-10 pr-10 text-sm text-[#0B0D12] placeholder:text-zinc-400 focus:border-[#0B0D12] focus:bg-white focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] font-bold text-zinc-500 hover:text-black cursor-pointer"
            >
              CLEAR
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenCert}
            className="hidden items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:border-zinc-900 transition-colors lg:inline-flex cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Verify Cert
          </button>

          <button
            onClick={onOpenTradeIn}
            className="hidden items-center gap-1 rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:border-zinc-900 transition-colors sm:inline-flex cursor-pointer"
          >
            Trade-In Desk
            <ArrowUpRight className="h-3.5 w-3.5 text-[#E11D48]" />
          </button>

          <button
            onClick={onToggleWatchlistOnly}
            aria-label="Toggle saved watchlist"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              watchlistOnly
                ? 'border-[#E11D48] bg-rose-50 text-[#E11D48]'
                : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-900'
            }`}
          >
            <Heart className={`h-4 w-4 ${watchlistOnly ? 'fill-[#E11D48] text-[#E11D48]' : ''}`} />
            <span className="hidden sm:inline">Saved</span>
            {watchlistCount > 0 && (
              <span className="font-mono text-[11px] font-bold">{watchlistCount}</span>
            )}
          </button>

          <button
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 rounded-full bg-[#0B0D12] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Vault Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E11D48] px-1.5 font-mono text-[11px] font-bold text-white">
              {bagCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="border-t border-zinc-100 px-4 py-2 md:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Pokémon, set, grader, or cert #..."
            className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-1.5 pl-9 pr-4 text-sm focus:border-[#0B0D12] focus:bg-white focus:outline-none"
          />
        </div>
      </div>
    </header>
  );
};
