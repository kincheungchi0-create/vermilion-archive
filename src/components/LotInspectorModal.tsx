import React from 'react';
import {
  X,
  ShieldCheck,
  Heart,
  ShoppingBag,
  TrendingUp,
  Check,
  Award,
  Sparkles,
} from 'lucide-react';
import { PokemonLot } from '../types';
import { SlabViewer } from './SlabViewer';
import { Sparkline } from './Sparkline';

interface LotInspectorModalProps {
  lot: PokemonLot | null;
  onClose: () => void;
  onAddToBag: (lot: PokemonLot) => void;
  isWatched: boolean;
  onToggleWatch: (id: string) => void;
}

export const LotInspectorModal: React.FC<LotInspectorModalProps> = ({
  lot,
  onClose,
  onAddToBag,
  isWatched,
  onToggleWatch,
}) => {
  if (!lot) return null;

  const belowMarket = lot.marketAvg - lot.price;
  const belowPct = Math.round((belowMarket / lot.marketAvg) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-zinc-200 bg-white shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close slab inspector"
          className="absolute right-4 top-4 z-20 rounded-full border border-zinc-200 bg-white p-2 text-zinc-700 shadow-xs hover:bg-zinc-100 hover:text-black cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Interactive 3D Stage */}
          <div className="flex flex-col items-center justify-center border-b border-zinc-200 bg-gradient-to-br from-zinc-100 via-zinc-50 to-zinc-200/70 p-8 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="mb-4 flex w-full items-center justify-between font-mono text-[11px] text-zinc-500">
              <span>LOT {lot.lotCode}</span>
              <span className="inline-flex items-center gap-1 text-zinc-700 font-semibold">
                <Sparkles className="h-3 w-3 text-[#E11D48]" /> 3D HOLO INSPECT
              </span>
            </div>

            <SlabViewer lot={lot} size="lg" allowFlip={!lot.categories.includes('Sealed Boxes')} />

            <p className="mt-4 text-center font-mono text-[11px] text-zinc-500">
              Hover to tilt holofoil sheen · Flip to inspect reverse edges
            </p>
          </div>

          {/* Right Archival Dossier */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 pr-10">
                <span className="rounded-full bg-[#0B0D12] px-3 py-1 font-mono text-[11px] font-bold text-white">
                  {lot.grader === 'RAW'
                    ? lot.gradeText
                    : `${lot.grader} ${lot.gradeScore} · ${lot.gradeText}`}
                </span>
                <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 font-mono text-[11px] font-medium text-zinc-700">
                  {lot.language} · {lot.year}
                </span>
                {lot.certNumber && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    CERT #{lot.certNumber}
                  </span>
                )}
              </div>

              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#0B0D12] sm:text-4xl">
                {lot.name}
              </h2>
              <p className="mt-1 text-sm font-medium text-zinc-500">{lot.variant}</p>

              {/* Pricing + 7-Month Trend Chart */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Archive Acquisition Price
                  </span>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-3xl font-extrabold text-[#0B0D12]">
                      ${lot.price.toLocaleString()}
                    </span>
                    <span className="font-mono text-sm text-zinc-400 line-through">
                      ${lot.marketAvg.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    {belowMarket > 0 && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10.5px] font-bold text-emerald-800">
                        {belowPct}% BELOW 30D COMP
                      </span>
                    )}
                    <span className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold text-emerald-700">
                      <TrendingUp className="h-3 w-3" /> +{lot.change30d}% (30d)
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end">
                  <span className="mb-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    7-Month Comp Curve
                  </span>
                  <Sparkline data={lot.priceHistory} positive={lot.change30d >= 0} width={132} height={42} />
                </div>
              </div>

              {/* Curator Note */}
              <p className="mt-4 text-sm leading-relaxed text-zinc-700">{lot.curatorNote}</p>

              {/* Subgrade Telemetry Bars (for graded slabs) */}
              {lot.subgrades && (
                <div className="mt-5 rounded-2xl border border-zinc-200 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-900">
                      Grading Telemetry & Subgrades
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">
                      Pop {lot.popTotal?.toLocaleString()} · {lot.popHigher} Higher
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {(
                      [
                        ['Centering', lot.subgrades.centering],
                        ['Corners', lot.subgrades.corners],
                        ['Edges', lot.subgrades.edges],
                        ['Surface', lot.subgrades.surface],
                      ] as const
                    ).map(([label, score]) => (
                      <div key={label} className="rounded-xl bg-zinc-50 p-2.5 border border-zinc-100">
                        <div className="flex items-center justify-between font-mono text-[10px]">
                          <span className="text-zinc-500">{label}</span>
                          <span className="font-bold text-[#0B0D12]">{score.toFixed(1)}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
                          <div
                            className={`h-full rounded-full ${
                              score === 10 ? 'bg-amber-500' : 'bg-[#0B0D12]'
                            }`}
                            style={{ width: `${(score / 10) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Provenance Checklist */}
              <ul className="mt-4 space-y-2">
                {lot.provenancePoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2 text-xs text-zinc-700">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer Action Buttons */}
            <div className="mt-6 flex flex-col gap-3 border-t border-zinc-200 pt-5 sm:flex-row">
              <button
                onClick={() => {
                  onAddToBag(lot);
                  onClose();
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0B0D12] px-6 py-3.5 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Vault Bag · ${lot.price.toLocaleString()}
              </button>
              <button
                onClick={() => onToggleWatch(lot.id)}
                className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3.5 text-sm font-semibold transition-colors cursor-pointer ${
                  isWatched
                    ? 'border-[#E11D48] bg-rose-50 text-[#E11D48]'
                    : 'border-zinc-300 bg-white text-zinc-900 hover:border-zinc-900'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWatched ? 'fill-[#E11D48] text-[#E11D48]' : ''}`} />
                {isWatched ? 'Saved' : 'Watchlist'}
              </button>
            </div>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 sm:justify-start">
              <Award className="h-3.5 w-3.5 text-[#E11D48]" />
              Vermilion Archive Lifetime Authenticity Guarantee · 14-Day Insured Return Window
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
