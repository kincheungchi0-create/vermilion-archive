import React, { useState } from 'react';
import { X, ShieldCheck, Search, AlertCircle } from 'lucide-react';
import { ARCHIVE_LOTS } from '../data/lots';
import { PokemonLot } from '../types';

interface CertVerifierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLot: (lot: PokemonLot) => void;
}

export const CertVerifierModal: React.FC<CertVerifierModalProps> = ({
  isOpen,
  onClose,
  onSelectLot,
}) => {
  const [certQuery, setCertQuery] = useState('0016482910');
  const [submittedCert, setSubmittedCert] = useState('0016482910');

  if (!isOpen) return null;

  const matched = ARCHIVE_LOTS.find(
    (l) => l.certNumber && l.certNumber.toLowerCase() === submittedCert.trim().toLowerCase()
  );
  const sampleCerts = ARCHIVE_LOTS.filter((l) => l.certNumber).slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedCert(certQuery);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl sm:p-8">
        <button
          onClick={onClose}
          aria-label="Close cert verifier"
          className="absolute right-4 top-4 rounded-full p-2 text-zinc-500 hover:bg-zinc-100 hover:text-black cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B0D12]">
              Custody & Cert Verifier
            </h2>
            <p className="text-xs text-zinc-500">
              Instant lookup across PSA, BGS & CGC slabs held inside Vermilion vaults
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={certQuery}
              onChange={(e) => setCertQuery(e.target.value)}
              placeholder="Enter cert # (e.g., 92418055)"
              className="w-full rounded-xl border border-zinc-300 py-2.5 pl-9 pr-3 font-mono text-sm text-[#0B0D12] focus:border-[#0B0D12] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#0B0D12] px-5 py-2.5 text-xs font-bold text-white hover:bg-zinc-800 cursor-pointer"
          >
            Verify
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-zinc-500">Active vault certs:</span>
          {sampleCerts.map((lot) => (
            <button
              key={lot.id}
              type="button"
              onClick={() => {
                setCertQuery(lot.certNumber || '');
                setSubmittedCert(lot.certNumber || '');
              }}
              className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-800 hover:border-[#0B0D12] cursor-pointer"
            >
              #{lot.certNumber}
            </button>
          ))}
        </div>

        <div className="mt-5">
          {matched ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5" /> VERIFIED IN CUSTODY
                </span>
                <span className="font-mono text-xs text-zinc-500">LOT {matched.lotCode}</span>
              </div>
              <div className="mt-3 flex items-center gap-3.5">
                <img
                  src={matched.image}
                  alt={matched.name}
                  className="h-16 w-16 rounded-xl border border-zinc-200 bg-zinc-900 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-bold text-[#0B0D12]">{matched.name}</h3>
                  <p className="truncate text-xs text-zinc-600">
                    {matched.year} {matched.setName} · {matched.grader} {matched.gradeScore}{' '}
                    {matched.gradeText}
                  </p>
                  <p className="mt-1 font-mono text-xs font-bold text-[#0B0D12]">
                    Pop {matched.popTotal?.toLocaleString()} ({matched.popHigher} higher)
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  onSelectLot(matched);
                  onClose();
                }}
                className="mt-4 w-full rounded-full bg-[#0B0D12] py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 cursor-pointer"
              >
                Open 3D Slab Inspector (${matched.price.toLocaleString()})
              </button>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold">Cert #{submittedCert} is not in active Vermilion custody.</p>
                <p className="mt-1 text-amber-800">
                  Only UV-authenticated slabs currently stored in our Tokyo or New York vaults appear here.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
