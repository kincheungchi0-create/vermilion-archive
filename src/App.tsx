import { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Truck,
  Layers,
  Award,
  ArrowRight,
  Heart,
  Eye,
  ShoppingBag,
  Check,
  TrendingUp,
  ScanLine,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { ARCHIVE_LOTS } from './data/lots';
import { ArchiveCategory, BagItem, Grader, PokemonLot } from './types';
import { Header } from './components/Header';
import { SlabViewer } from './components/SlabViewer';
import { Sparkline } from './components/Sparkline';
import { LotInspectorModal } from './components/LotInspectorModal';
import { VaultBagDrawer } from './components/VaultBagDrawer';
import { CertVerifierModal } from './components/CertVerifierModal';
import { TradeInModal } from './components/TradeInModal';

const CATEGORIES: ArchiveCategory[] = [
  'All Lots',
  'Grail Slabs',
  'Vintage WOTC',
  'Modern Alt-Arts',
  'Japanese Exclusives',
  'Sealed Boxes',
];

type SortMode = 'featured' | 'price-desc' | 'price-asc' | 'gainers';

export function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ArchiveCategory>('All Lots');
  const [graderFilter, setGraderFilter] = useState<'ALL' | Grader>('ALL');
  const [languageFilter, setLanguageFilter] = useState<'ALL' | 'English' | 'Japanese'>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [watchlistOnly, setWatchlistOnly] = useState(false);

  const spotlightLots = useMemo(() => ARCHIVE_LOTS.filter((l) => l.spotlight), []);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const currentSpotlight = spotlightLots[spotlightIdx] || ARCHIVE_LOTS[0];

  const [inspectedLot, setInspectedLot] = useState<PokemonLot | null>(null);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>([
    'lot-01-charizard-1st',
    'lot-02-umbreon-moonbreon',
  ]);

  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isCertOpen, setIsCertOpen] = useState(false);
  const [isTradeOpen, setIsTradeOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [dropEmail, setDropEmail] = useState('');
  const [dropSubscribed, setDropSubscribed] = useState(false);

  const notify = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  const handleAddToBag = (lot: PokemonLot) => {
    setBag((prev) => {
      const existing = prev.find((i) => i.lot.id === lot.id);
      if (existing) {
        if (lot.isUniqueSlab || existing.quantity >= lot.stock) {
          notify(`${lot.name} (${lot.lotCode}) is already reserved in your Vault Bag`);
          return prev;
        }
        notify(`Added another ${lot.name} to Vault Bag`);
        return prev.map((i) =>
          i.lot.id === lot.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      notify(`Reserved ${lot.name} in Vault Bag`);
      return [...prev, { lot, quantity: 1 }];
    });
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) => {
          if (item.lot.id !== id) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          if (next > item.lot.stock) return item;
          return { ...item, quantity: next };
        })
        .filter(Boolean) as BagItem[]
    );
  };

  const handleRemoveFromBag = (id: string) => {
    setBag((prev) => prev.filter((item) => item.lot.id !== id));
  };

  const handleToggleWatch = (id: string) => {
    setWatchlist((prev) => {
      const exists = prev.includes(id);
      notify(exists ? 'Removed from Watchlist' : 'Saved to Watchlist');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const filteredLots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ARCHIVE_LOTS.filter((lot) => {
      if (watchlistOnly && !watchlist.includes(lot.id)) return false;
      if (activeCategory !== 'All Lots' && !lot.categories.includes(activeCategory)) return false;
      if (graderFilter !== 'ALL' && lot.grader !== graderFilter) return false;
      if (languageFilter !== 'ALL' && lot.language !== languageFilter) return false;

      if (q) {
        const hay = [
          lot.name,
          lot.variant,
          lot.setName,
          lot.setCode,
          lot.lotCode,
          lot.certNumber || '',
          lot.grader,
          lot.gradeText,
          lot.illustrator,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortMode === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (sortMode === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (sortMode === 'gainers') sorted.sort((a, b) => b.change30d - a.change30d);
    return sorted;
  }, [activeCategory, graderFilter, languageFilter, searchQuery, sortMode, watchlistOnly, watchlist]);

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#0B0D12]">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        bagCount={bagCount}
        watchlistCount={watchlist.length}
        watchlistOnly={watchlistOnly}
        onToggleWatchlistOnly={() => setWatchlistOnly((v) => !v)}
        onOpenBag={() => setIsBagOpen(true)}
        onOpenCert={() => setIsCertOpen(true)}
        onOpenTradeIn={() => setIsTradeOpen(true)}
      />

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full border border-white/15 bg-[#0B0D12] px-4 py-2.5 text-xs font-semibold text-white shadow-2xl">
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* High-Contrast Dark Obsidian Hero */}
      <section className="hero-grid-bg relative overflow-hidden border-b border-zinc-800 bg-[#0B0D12] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          {/* Hero Narrative */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-200">
              <span className="h-2 w-2 rounded-full bg-[#E11D48] animate-pulse" />
              Vault Drop 09 · Code <span className="font-bold text-amber-300">VERMILION10</span> (-10%)
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl">
              The collector exchange for{' '}
              <span className="bg-gradient-to-r from-[#FB7185] via-[#FBBF24] to-[#60A5FA] bg-clip-text text-transparent">
                investment-grade
              </span>{' '}
              Pokémon cards.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Acquire authenticated PSA, BGS Black Label, and CGC Pristine slabs alongside
              factory-sealed Japanese boxes. Every lot features dual-side inspection, 30-day
              comp telemetry, and insured armored delivery.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#exchange-floor"
                className="inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-950/50 hover:bg-rose-600 transition-colors"
              >
                Explore Active Lots
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                onClick={() => setIsCertOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ScanLine className="h-4 w-4 text-emerald-400" />
                Verify Cert #
              </button>
              <button
                onClick={() => setIsTradeOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-semibold text-zinc-200 hover:bg-white/10 transition-colors cursor-pointer"
              >
                92% Trade-In Desk
              </button>
            </div>

            {/* Exchange Metrics */}
            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <div className="font-mono text-xl font-extrabold text-white sm:text-2xl">
                  $14.8M+
                </div>
                <div className="text-xs text-zinc-400">Vault Volume Settled</div>
              </div>
              <div>
                <div className="font-mono text-xl font-extrabold text-emerald-400 sm:text-2xl">
                  100%
                </div>
                <div className="text-xs text-zinc-400">Ultrasonic Verified</div>
              </div>
              <div>
                <div className="font-mono text-xl font-extrabold text-amber-300 sm:text-2xl">
                  92%
                </div>
                <div className="text-xs text-zinc-400">Trade-In Credit Rate</div>
              </div>
            </div>
          </div>

          {/* Hero Interactive 3D Slab Stage */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl border border-white/12 bg-white/[0.04] p-6 backdrop-blur-md sm:p-8">
              <div className="mb-5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#E11D48] px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-white">
                    {currentSpotlight.tag || 'FEATURED LOT'}
                  </span>
                  <span className="font-mono text-xs text-zinc-400">
                    {currentSpotlight.lotCode} · #{currentSpotlight.certNumber}
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-mono text-lg font-extrabold text-white">
                    ${currentSpotlight.price.toLocaleString()}
                  </div>
                  <div className="font-mono text-[10.5px] font-semibold text-emerald-400">
                    +{currentSpotlight.change30d}% (30d)
                  </div>
                </div>
              </div>

              <div className="flex justify-center py-2">
                <SlabViewer lot={currentSpotlight} size="lg" allowFlip darkSurface />
              </div>

              {/* Switcher & Actions */}
              <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row">
                <div className="flex items-center gap-1.5">
                  {spotlightLots.map((lot, idx) => (
                    <button
                      key={lot.id}
                      onClick={() => setSpotlightIdx(idx)}
                      className={`rounded-full px-3 py-1.5 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                        idx === spotlightIdx
                          ? 'bg-white text-[#0B0D12]'
                          : 'bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white'
                      }`}
                    >
                      {lot.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setInspectedLot(currentSpotlight)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" /> Inspect 3D
                  </button>
                  <button
                    onClick={() => handleAddToBag(currentSpotlight)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0B0D12] hover:bg-zinc-200 cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Acquire
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Custody & Assurance Strip */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0B0D12]">
                20x Loupe & UV Audit
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500">
                Every slab weld, font kerning, and foil matrix verified before listing.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#E11D48]" />
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0B0D12]">
                Insured Armored Transit
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500">
                Free full-value courier coverage over $500; Overnight Express available.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Layers className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0B0D12]">
                Live Market Telemetry
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500">
                Transparent 7-month comp curves & subgrade bars on every graded lot.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Award className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0B0D12]">
                92% Vault Trade Credit
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500">
                Roll vintage binders or modern slabs directly into flagship grails.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Exchange Catalog */}
      <main id="exchange-floor" className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#E11D48]">
              Vermilion Exchange Floor
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0B0D12] sm:text-4xl">
              {watchlistOnly ? 'Saved Watchlist Specimens' : 'Authenticated Slabs, Singles & Sealed'}
            </h2>
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs shadow-2xs">
              <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
              <select
                aria-label="Filter by grader"
                value={graderFilter}
                onChange={(e) => setGraderFilter(e.target.value as 'ALL' | Grader)}
                className="bg-transparent font-semibold text-[#0B0D12] focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Graders</option>
                <option value="PSA">PSA</option>
                <option value="BGS">BGS / Black Label</option>
                <option value="CGC">CGC / Pristine</option>
                <option value="RAW">Raw NM+ & Sealed</option>
              </select>
            </div>

            <div className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs shadow-2xs">
              <select
                aria-label="Filter by language"
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value as 'ALL' | 'English' | 'Japanese')}
                className="bg-transparent font-semibold text-[#0B0D12] focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Languages</option>
                <option value="English">English</option>
                <option value="Japanese">Japanese</option>
              </select>
            </div>

            <div className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs shadow-2xs">
              <select
                aria-label="Sort lots"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="bg-transparent font-semibold text-[#0B0D12] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort: Curated</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="gainers">Top 30d Movers</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0B0D12] text-white shadow-xs'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-900 hover:text-black'
                }`}
              >
                {category}
              </button>
            );
          })}

          {(searchQuery ||
            watchlistOnly ||
            activeCategory !== 'All Lots' ||
            graderFilter !== 'ALL' ||
            languageFilter !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All Lots');
                setGraderFilter('ALL');
                setLanguageFilter('ALL');
                setWatchlistOnly(false);
              }}
              className="ml-auto font-mono text-xs font-bold text-[#E11D48] hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="mt-4 font-mono text-xs text-zinc-500">
          Displaying {filteredLots.length} of {ARCHIVE_LOTS.length} authenticated lots
        </div>

        {/* Product Grid */}
        {filteredLots.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-zinc-200 bg-white p-14 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-[#E11D48]" />
            <h3 className="mt-3 font-display text-lg font-bold text-[#0B0D12]">
              No matching lots in current view
            </h3>
            <p className="mt-1 text-sm text-zinc-500">
              Try broadening your grader, language, or search filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All Lots');
                setGraderFilter('ALL');
                setLanguageFilter('ALL');
                setWatchlistOnly(false);
              }}
              className="mt-5 rounded-full bg-[#0B0D12] px-6 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              Show All Active Lots
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredLots.map((lot) => {
              const watched = watchlist.includes(lot.id);

              return (
                <article
                  key={lot.id}
                  className="group flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-xl"
                >
                  <div>
                    {/* Top Row */}
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {lot.tag ? (
                          <span className="rounded-full bg-[#0B0D12] px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-white">
                            {lot.tag}
                          </span>
                        ) : (
                          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-zinc-600">
                            {lot.lotCode} · {lot.year}
                          </span>
                        )}
                        <span className="rounded-full border border-zinc-200 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-500">
                          {lot.language === 'Japanese' ? 'JP' : 'EN'}
                        </span>
                      </div>

                      <button
                        onClick={() => handleToggleWatch(lot.id)}
                        aria-label={`Save ${lot.name} to watchlist`}
                        className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-[#E11D48] transition-colors cursor-pointer"
                      >
                        <Heart className={`h-4 w-4 ${watched ? 'fill-[#E11D48] text-[#E11D48]' : ''}`} />
                      </button>
                    </div>

                    {/* Interactive Slab Stage */}
                    <div
                      onClick={() => setInspectedLot(lot)}
                      className="flex cursor-pointer items-center justify-center rounded-2xl bg-gradient-to-b from-zinc-100/90 to-zinc-200/60 p-4"
                    >
                      <SlabViewer lot={lot} size="md" />
                    </div>

                    {/* Metadata & Market Sparkline */}
                    <div className="mt-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          onClick={() => setInspectedLot(lot)}
                          className="cursor-pointer font-display text-lg font-bold tracking-tight text-[#0B0D12] group-hover:text-[#E11D48] transition-colors"
                        >
                          {lot.name}
                        </h3>
                        <span className="shrink-0 font-mono text-lg font-extrabold text-[#0B0D12]">
                          ${lot.price.toLocaleString()}
                        </span>
                      </div>

                      <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500">{lot.variant}</p>

                      <div className="mt-3 flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/90 px-3 py-2">
                        <div>
                          <div className="font-mono text-[10px] font-semibold text-zinc-500">
                            {lot.grader === 'RAW'
                              ? lot.gradeText
                              : `${lot.grader} ${lot.gradeScore} · #${lot.certNumber}`}
                          </div>
                          <div className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-emerald-700">
                            <TrendingUp className="h-3 w-3" /> +{lot.change30d}% 30d
                          </div>
                        </div>
                        <Sparkline data={lot.priceHistory} width={78} height={26} />
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-4 flex gap-2 border-t border-zinc-100 pt-4">
                    <button
                      onClick={() => setInspectedLot(lot)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-300 px-4 py-2.5 text-xs font-bold text-zinc-800 hover:border-[#0B0D12] hover:text-black transition-colors cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Inspect
                    </button>
                    <button
                      onClick={() => handleAddToBag(lot)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0B0D12] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#E11D48] transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Acquire Lot
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Private Trade-In & Drop Access Banner */}
      <section className="border-t border-zinc-800 bg-[#0B0D12] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-7">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#FB7185]">
              Vermilion Private Desk
            </span>
            <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
              Trade up your slabs at 92% market value—or liquidate via same-day wire.
            </h2>
            <p className="max-w-2xl text-sm text-zinc-400 sm:text-base">
              Build an instant trade-in manifest in seconds. We ship insured FedEx vault kits
              nationwide and credit your account the same day our grading team verifies custody.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => setIsTradeOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#E11D48] px-6 py-3 text-sm font-bold text-white hover:bg-rose-600 transition-colors cursor-pointer"
              >
                Open Trade-In Builder
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsCertOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                Verify Custody Registry
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-6 sm:p-8 lg:col-span-5">
            <h3 className="font-display text-base font-bold text-white">
              Early Vault Drop Access
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              Get private preview links 30 minutes before Friday drops of 1st Editions, Gold Stars,
              and Japanese promo grails.
            </p>
            {dropSubscribed ? (
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/15 p-3.5 text-xs text-emerald-300">
                <Check className="h-4 w-4 shrink-0" />
                <span>Confirmed. Watch your inbox Friday 10:00 EST for Drop 10 early access.</span>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (dropEmail.trim()) setDropSubscribed(true);
                }}
                className="mt-4 flex flex-col gap-2 sm:flex-row"
              >
                <input
                  required
                  type="email"
                  value={dropEmail}
                  onChange={(e) => setDropEmail(e.target.value)}
                  placeholder="collector@domain.com"
                  className="flex-1 rounded-full border border-white/20 bg-black/40 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#E11D48] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#0B0D12] hover:bg-zinc-200 cursor-pointer"
                >
                  Join Drops
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-[#06070A] px-4 py-8 text-xs text-zinc-500 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold tracking-wider text-white">
              VERMILION ARCHIVE
            </span>
            <span>·</span>
            <span>Tokyo · New York · Zurich</span>
          </div>
          <p className="text-center sm:text-right">
            Independent trading card exchange. Pokémon trademarks belong to their respective owners.
          </p>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <LotInspectorModal
        lot={inspectedLot}
        onClose={() => setInspectedLot(null)}
        onAddToBag={handleAddToBag}
        isWatched={inspectedLot ? watchlist.includes(inspectedLot.id) : false}
        onToggleWatch={handleToggleWatch}
      />

      <VaultBagDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        items={bag}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveFromBag}
        onClearBag={() => setBag([])}
      />

      <CertVerifierModal
        isOpen={isCertOpen}
        onClose={() => setIsCertOpen(false)}
        onSelectLot={(lot) => setInspectedLot(lot)}
      />

      <TradeInModal isOpen={isTradeOpen} onClose={() => setIsTradeOpen(false)} />
    </div>
  );
}

export default App;
