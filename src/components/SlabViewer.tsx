import React, { useRef, useState } from 'react';
import { ShieldCheck, Lock, Sparkles, RotateCw } from 'lucide-react';
import { PokemonLot } from '../types';

interface SlabViewerProps {
  lot: PokemonLot;
  size?: 'md' | 'lg';
  allowFlip?: boolean;
  darkSurface?: boolean;
}

const elementFrameStyle: Record<PokemonLot['element'], { frame: string; inner: string }> = {
  Fire: {
    frame: 'from-amber-400 via-orange-500 to-rose-600',
    inner: 'bg-gradient-to-br from-rose-950 via-zinc-900 to-orange-950',
  },
  Water: {
    frame: 'from-cyan-300 via-sky-500 to-blue-700',
    inner: 'bg-gradient-to-br from-sky-950 via-slate-900 to-blue-950',
  },
  Grass: {
    frame: 'from-lime-300 via-emerald-500 to-teal-700',
    inner: 'bg-gradient-to-br from-emerald-950 via-zinc-900 to-teal-950',
  },
  Lightning: {
    frame: 'from-yellow-200 via-amber-400 to-yellow-600',
    inner: 'bg-gradient-to-br from-amber-950 via-zinc-900 to-yellow-950',
  },
  Psychic: {
    frame: 'from-fuchsia-300 via-purple-500 to-rose-600',
    inner: 'bg-gradient-to-br from-purple-950 via-zinc-900 to-fuchsia-950',
  },
  Darkness: {
    frame: 'from-slate-300 via-indigo-500 to-purple-700',
    inner: 'bg-gradient-to-br from-slate-950 via-indigo-950 to-zinc-950',
  },
  Dragon: {
    frame: 'from-emerald-300 via-amber-400 to-rose-500',
    inner: 'bg-gradient-to-br from-emerald-950 via-zinc-900 to-amber-950',
  },
  Colorless: {
    frame: 'from-zinc-200 via-slate-300 to-zinc-500',
    inner: 'bg-gradient-to-br from-zinc-800 via-slate-900 to-zinc-950',
  },
};

export const SlabViewer: React.FC<SlabViewerProps> = ({
  lot,
  size = 'md',
  allowFlip = false,
  darkSurface = false,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });
  const [flipped, setFlipped] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const maxAngle = size === 'lg' ? 13 : 9;
    setTilt({
      rx: (0.5 - py) * maxAngle * 2,
      ry: (px - 0.5) * maxAngle * 2,
      gx: px * 100,
      gy: py * 100,
      hover: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });
  };

  const isGraded = lot.grader !== 'RAW';
  const isSealed = lot.categories.includes('Sealed Boxes');
  const isBlackLabel = lot.grader === 'BGS' && lot.gradeText === 'BLACK LABEL';
  const style = elementFrameStyle[lot.element];

  if (isSealed) {
    return (
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className="slab-scene relative flex w-full flex-col items-center justify-center select-none"
      >
        <div
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: tilt.hover ? 'transform 70ms ease-out' : 'transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1)',
          }}
          className={`w-full ${
            size === 'lg' ? 'max-w-[320px]' : 'max-w-[248px]'
          } rounded-2xl border p-2.5 shadow-xl ${
            darkSurface
              ? 'border-white/20 bg-white/10 backdrop-blur-md'
              : 'border-zinc-200 bg-white'
          }`}
        >
          <div className="mb-2 flex items-center justify-between rounded-lg bg-[#0B0D12] px-2.5 py-1.5 font-mono text-[10px] text-white">
            <span className="flex items-center gap-1 text-amber-400 font-semibold">
              <Lock className="h-3 w-3" /> FACTORY SEALED
            </span>
            <span className="text-zinc-400">{lot.setCode}</span>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
            <img src={lot.image} alt={lot.name} className="h-full w-full object-cover" />
            <div
              className="prism-foil pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{
                opacity: tilt.hover ? 0.6 : 0.22,
                backgroundPosition: `${tilt.gx}% ${tilt.gy}%`,
              }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between px-1 font-mono text-[10px] text-zinc-500">
            <span>6MM UV ACRYLIC INCL.</span>
            <span className="font-semibold text-emerald-600">SEAM VERIFIED</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center">
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className="slab-scene relative flex w-full items-center justify-center select-none"
      >
        <div
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: tilt.hover ? 'transform 70ms ease-out' : 'transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1)',
          }}
          className={`w-full ${size === 'lg' ? 'max-w-[330px]' : 'max-w-[248px]'}`}
        >
          <div className={`slab-card-3d relative w-full ${flipped ? 'is-flipped' : ''}`}>
            {/* FRONT FACE */}
            <div
              className={`slab-face rounded-2xl p-2.5 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.42)] ring-1 ${
                isBlackLabel
                  ? 'bg-gradient-to-b from-zinc-900 via-zinc-950 to-black ring-amber-400/50'
                  : isGraded
                  ? 'bg-gradient-to-b from-white via-zinc-100 to-zinc-200/95 ring-zinc-300/90'
                  : 'bg-gradient-to-b from-zinc-900 to-zinc-950 ring-zinc-700'
              }`}
            >
              {/* Grader Header Label */}
              {isGraded ? (
                <div
                  className={`mb-2 rounded-lg border px-2.5 py-1.5 ${
                    isBlackLabel
                      ? 'border-amber-400/50 bg-black text-amber-200'
                      : 'border-zinc-300 bg-white text-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider ${
                            lot.grader === 'PSA'
                              ? 'bg-[#E11D48] text-white'
                              : isBlackLabel
                              ? 'bg-amber-400 text-black'
                              : lot.grader === 'BGS'
                              ? 'bg-zinc-900 text-amber-300'
                              : 'bg-blue-600 text-white'
                          }`}
                        >
                          {lot.grader}
                        </span>
                        <span
                          className={`truncate font-mono text-[9.5px] font-semibold ${
                            isBlackLabel ? 'text-zinc-300' : 'text-zinc-700'
                          }`}
                        >
                          {lot.year} {lot.setCode}
                        </span>
                      </div>
                      <p
                        className={`mt-0.5 truncate text-[10px] font-bold ${
                          isBlackLabel ? 'text-white' : 'text-zinc-950'
                        }`}
                      >
                        {lot.name} #{lot.cardNumber}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <div
                        className={`font-mono text-[7.5px] uppercase tracking-wider ${
                          isBlackLabel ? 'text-amber-400' : 'text-zinc-500'
                        }`}
                      >
                        {lot.gradeText}
                      </div>
                      <div
                        className={`font-mono text-sm font-extrabold leading-none ${
                          isBlackLabel ? 'text-amber-300' : 'text-zinc-950'
                        }`}
                      >
                        {lot.gradeScore}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`mt-1.5 flex items-center justify-between border-t pt-1 font-mono text-[8.5px] ${
                      isBlackLabel
                        ? 'border-amber-500/30 text-zinc-400'
                        : 'border-zinc-200 text-zinc-500'
                    }`}
                  >
                    <span>#{lot.certNumber}</span>
                    <span className="flex items-center gap-0.5 font-semibold text-emerald-500">
                      <ShieldCheck className="h-2.5 w-2.5" /> VERIFIED
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mb-2 flex items-center justify-between rounded-md border border-zinc-700 bg-zinc-800/90 px-2.5 py-1 font-mono text-[9.5px] text-zinc-200">
                  <span className="flex items-center gap-1 text-amber-400">
                    <Sparkles className="h-2.5 w-2.5" /> ONE-TOUCH UV
                  </span>
                  <span className="font-bold text-emerald-400">{lot.gradeText}</span>
                </div>
              )}

              {/* Trading Card Frame */}
              <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br p-[5px] ${style.frame}`}>
                <div className={`relative overflow-hidden rounded-[9px] p-2 text-white ${style.inner}`}>
                  <div className="mb-1.5 flex items-center justify-between px-0.5 text-[10px]">
                    <span className="truncate font-bold tracking-tight">{lot.name}</span>
                    {lot.hp && (
                      <span className="shrink-0 font-mono text-[9.5px] font-bold text-amber-200">
                        HP {lot.hp}
                      </span>
                    )}
                  </div>

                  {/* Artwork Window */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border border-white/25 bg-black">
                    <img src={lot.image} alt={`${lot.name} ${lot.setName}`} className="h-full w-full object-cover" />
                    <div
                      className="prism-foil pointer-events-none absolute inset-0 transition-opacity duration-200"
                      style={{
                        opacity: tilt.hover ? 0.78 : 0.3,
                        backgroundPosition: `${tilt.gx}% ${tilt.gy}%`,
                      }}
                    />
                    <div
                      className="cosmos-glint pointer-events-none absolute inset-0 transition-opacity duration-200"
                      style={{ opacity: tilt.hover ? 0.9 : 0.32 }}
                    />
                  </div>

                  <div className="mt-1.5 flex items-center justify-between rounded border border-white/10 bg-black/40 px-1.5 py-0.5 font-mono text-[8.5px] text-zinc-200">
                    <span className="truncate">{lot.setName}</span>
                    <span className="ml-1 shrink-0 text-amber-300">#{lot.cardNumber}</span>
                  </div>

                  <div className="mt-1.5 flex items-center justify-between px-0.5 text-[8px] text-zinc-300">
                    <span className="truncate">Illus. {lot.illustrator}</span>
                    <span className="font-mono uppercase text-white/90">
                      {lot.language === 'Japanese' ? 'JP' : 'EN'} ★
                    </span>
                  </div>
                </div>

                {/* Specular Glass Glare */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-xl transition-opacity duration-200"
                  style={{
                    opacity: tilt.hover ? 0.42 : 0.12,
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0) 60%)`,
                  }}
                />
              </div>
            </div>

            {/* BACK FACE (Collector Reverse & Ultrasonic Seal Inspection) */}
            {allowFlip && (
              <div className="slab-face slab-face-back absolute inset-0 flex flex-col justify-between rounded-2xl border border-zinc-300 bg-gradient-to-b from-zinc-100 to-zinc-200 p-3 shadow-2xl">
                <div className="flex items-center justify-between rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 font-mono text-[9px] text-zinc-700">
                  <span className="font-bold text-zinc-900">VERMILION CUSTODY SEAL</span>
                  <span className="text-emerald-700 font-semibold">ULTRASONIC OK</span>
                </div>

                {/* Classic Deep Cobalt Card Reverse Design */}
                <div className="relative my-2 flex flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border-[5px] border-[#1E3A8A] bg-gradient-to-br from-[#0F172A] via-[#1D4ED8] to-[#1E3A8A] p-4 text-center shadow-inner">
                  <div className="absolute inset-0 opacity-20 cosmos-glint" />
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/90 bg-gradient-to-b from-[#E11D48] via-[#E11D48] to-white shadow-lg overflow-hidden">
                    <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 bg-[#0B0D12]" />
                    <div className="relative z-10 h-7 w-7 rounded-full border-4 border-[#0B0D12] bg-white" />
                  </div>
                  <div className="mt-4 font-mono text-[10px] tracking-[0.2em] text-sky-200 uppercase">
                    Reverse Surface Inspected
                  </div>
                  <div className="mt-1 font-mono text-[9px] text-sky-100/80">
                    Centering {lot.subgrades?.centering ?? 9.5} · Edges {lot.subgrades?.edges ?? 9.5}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 font-mono text-[8.5px] text-zinc-500">
                  <span>LOT {lot.lotCode}</span>
                  <span>CERT #{lot.certNumber ?? 'RAW-NM'}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {allowFlip && (
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 font-mono text-[11px] font-semibold text-zinc-800 shadow-2xs hover:border-zinc-900 hover:text-black transition-colors cursor-pointer"
        >
          <RotateCw className="h-3.5 w-3.5" />
          {flipped ? 'Flip to Front' : 'Inspect Card Back'}
        </button>
      )}
    </div>
  );
};
