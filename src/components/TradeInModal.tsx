import React, { useState } from 'react';
import { X, Plus, Trash2, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { TradeInEntry } from '../types';

interface TradeInModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TradeInModal: React.FC<TradeInModalProps> = ({ isOpen, onClose }) => {
  const [entries, setEntries] = useState<TradeInEntry[]>([
    { id: '1', cardName: '1999 Base Set Blastoise Holo', grade: 'PSA 9', estimatedValue: 1350 },
    { id: '2', cardName: 'Pikachu Van Gogh Grey Felt Hat', grade: 'PSA 10', estimatedValue: 320 },
  ]);
  const [cardInput, setCardInput] = useState('');
  const [gradeInput, setGradeInput] = useState('PSA 10');
  const [valueInput, setValueInput] = useState('500');
  const [payoutMode, setPayoutMode] = useState<'credit' | 'cash'>('credit');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const totalMarket = entries.reduce((sum, e) => sum + e.estimatedValue, 0);
  const rate = payoutMode === 'credit' ? 0.92 : 0.8;
  const payoutTotal = Math.round(totalMarket * rate);

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const numericVal = Math.max(25, Number(valueInput) || 0);
    if (!cardInput.trim()) return;
    setEntries((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        cardName: cardInput.trim(),
        grade: gradeInput,
        estimatedValue: numericVal,
      },
    ]);
    setCardInput('');
    setValueInput('500');
  };

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={handleClose} />
      <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl sm:p-8">
        <button
          onClick={handleClose}
          aria-label="Close trade-in desk"
          className="absolute right-4 top-4 rounded-full p-2 text-zinc-500 hover:bg-zinc-100 hover:text-black cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="py-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[#0B0D12]">
              Trade-In Manifest Locked
            </h3>
            <p className="mt-2 text-sm text-zinc-600">
              Your preliminary offer of{' '}
              <span className="font-mono font-bold text-emerald-700">
                ${payoutTotal.toLocaleString()}
              </span>{' '}
              ({payoutMode === 'credit' ? '92% Vault Credit' : '80% Cash Wire'}) and prepaid
              insured FedEx kit have been dispatched to{' '}
              <span className="font-semibold text-[#0B0D12]">{email}</span>.
            </p>
            <button
              onClick={handleClose}
              className="mt-6 rounded-full bg-[#0B0D12] px-8 py-3 text-xs font-semibold text-white cursor-pointer"
            >
              Return to Exchange
            </button>
          </div>
        ) : (
          <>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#E11D48]">
              Vermilion Acquisition Desk <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0B0D12] sm:text-3xl">
              Instant Trade-In & Buy-List Builder
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Build your manifest for instant 80% wire buyouts or 92% Vermilion Archive trade credit toward any grail slab.
            </p>

            {/* Payout Mode Switch */}
            <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-1">
              <button
                type="button"
                onClick={() => setPayoutMode('credit')}
                className={`rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
                  payoutMode === 'credit' ? 'bg-[#0B0D12] text-white' : 'text-zinc-600 hover:text-black'
                }`}
              >
                Vault Trade Credit (92%)
              </button>
              <button
                type="button"
                onClick={() => setPayoutMode('cash')}
                className={`rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
                  payoutMode === 'cash' ? 'bg-[#0B0D12] text-white' : 'text-zinc-600 hover:text-black'
                }`}
              >
                Instant Cash Wire (80%)
              </button>
            </div>

            {/* Add Card Row */}
            <form onSubmit={handleAddEntry} className="mt-4 grid grid-cols-12 gap-2">
              <input
                type="text"
                value={cardInput}
                onChange={(e) => setCardInput(e.target.value)}
                placeholder="Card / Sealed Box name"
                className="col-span-6 rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:border-[#0B0D12] focus:outline-none"
              />
              <select
                value={gradeInput}
                onChange={(e) => setGradeInput(e.target.value)}
                className="col-span-3 rounded-xl border border-zinc-300 px-2 py-2 font-mono text-xs focus:border-[#0B0D12] focus:outline-none"
              >
                <option>PSA 10</option>
                <option>PSA 9</option>
                <option>BGS 9.5</option>
                <option>CGC 10</option>
                <option>Raw NM</option>
                <option>Sealed</option>
              </select>
              <div className="col-span-3 flex gap-1">
                <input
                  type="number"
                  min={25}
                  value={valueInput}
                  onChange={(e) => setValueInput(e.target.value)}
                  placeholder="$500"
                  className="w-full rounded-xl border border-zinc-300 px-2 py-2 font-mono text-xs focus:border-[#0B0D12] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Add card to trade-in list"
                  className="shrink-0 rounded-xl bg-[#0B0D12] px-2.5 text-white hover:bg-zinc-800 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Manifest List */}
            <div className="mt-4 max-h-40 space-y-2 overflow-y-auto pr-1">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <span className="font-semibold text-[#0B0D12]">{entry.cardName}</span>
                    <span className="ml-2 rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-700">
                      {entry.grade}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-mono font-bold text-zinc-700">
                      ${entry.estimatedValue.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEntries((prev) => prev.filter((x) => x.id !== entry.id))}
                      className="text-zinc-400 hover:text-[#E11D48] cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Payout Box */}
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#0B0D12] p-4 text-white">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  Est. Market Value: ${totalMarket.toLocaleString()}
                </div>
                <div className="text-xs font-medium text-zinc-300">
                  Your {payoutMode === 'credit' ? '92% Trade Credit' : '80% Cash Payout'}
                </div>
              </div>
              <div className="font-mono text-2xl font-extrabold text-emerald-400">
                ${payoutTotal.toLocaleString()}
              </div>
            </div>

            {/* Submit Quote */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim() && entries.length > 0) setSubmitted(true);
              }}
              className="mt-4 flex flex-col gap-2 sm:flex-row"
            >
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email for prepaid insured label"
                className="flex-1 rounded-full border border-zinc-300 px-4 py-2.5 text-sm focus:border-[#0B0D12] focus:outline-none"
              />
              <button
                type="submit"
                disabled={entries.length === 0}
                className="rounded-full bg-[#E11D48] px-6 py-2.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-40 cursor-pointer"
              >
                Lock Quote
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
