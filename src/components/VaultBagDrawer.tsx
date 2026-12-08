import React, { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShieldCheck,
  Lock,
  ArrowRight,
  CheckCircle2,
  Tag,
  Truck,
} from 'lucide-react';
import { BagItem } from '../types';

interface VaultBagDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: BagItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearBag: () => void;
}

export const VaultBagDrawer: React.FC<VaultBagDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [shippingTier, setShippingTier] = useState<'insured' | 'armored'>('insured');
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');

  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [orderId, setOrderId] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((s, item) => s + item.lot.price * item.quantity, 0);
  const discount = appliedPromo === 'VERMILION10' ? Math.round(subtotal * 0.1) : 0;
  const shippingCost =
    subtotal === 0
      ? 0
      : shippingTier === 'armored'
      ? 45
      : subtotal >= 500
      ? 0
      : 19;
  const total = Math.max(0, subtotal - discount + shippingCost);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'VERMILION10') {
      setAppliedPromo('VERMILION10');
      setPromoError('');
    } else {
      setPromoError('Code not recognized. Try VERMILION10 for 10% off.');
    }
  };

  const handleCompleteOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderId(`VA-${Math.floor(100000 + Math.random() * 900000)}`);
    setStep('confirmed');
    onClearBag();
  };

  const handleClose = () => {
    if (step === 'confirmed') setStep('bag');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={handleClose} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#0B0D12]">
              {step === 'bag' && 'Vault Acquisition Bag'}
              {step === 'checkout' && 'Armored Dispatch Checkout'}
              {step === 'confirmed' && 'Vault Allocation Confirmed'}
            </h2>
            <p className="text-xs text-zinc-500">
              {step === 'bag' && `${items.reduce((s, i) => s + i.quantity, 0)} specimen(s) held`}
              {step === 'checkout' && '100% declared-value insured courier'}
              {step === 'confirmed' && `Order Reference ${orderId}`}
            </p>
          </div>
          <button
            onClick={handleClose}
            aria-label="Close vault bag"
            className="rounded-full p-2 text-zinc-500 hover:bg-zinc-100 hover:text-black cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' ? (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <span className="rounded-full bg-[#0B0D12] px-3 py-1 font-mono text-xs font-bold text-white">
                {orderId}
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#0B0D12]">
                Specimens allocated for dispatch.
              </h3>
              <p className="mt-2 max-w-xs text-sm text-zinc-600">
                High-resolution pre-seal slab photos and tracking will be sent to{' '}
                <span className="font-semibold text-[#0B0D12]">{buyerEmail}</span>.
              </p>
              <div className="mt-6 w-full space-y-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-left text-xs text-zinc-600">
                <div className="flex justify-between">
                  <span>Collector</span>
                  <span className="font-semibold text-[#0B0D12]">{buyerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Destination</span>
                  <span className="font-semibold text-[#0B0D12]">{buyerAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span>Courier Tier</span>
                  <span className="font-semibold text-emerald-700">
                    {shippingTier === 'armored' ? 'Overnight Armored Express' : 'Insured Signature'}
                  </span>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="mt-7 w-full rounded-full bg-[#0B0D12] py-3 text-sm font-semibold text-white hover:bg-zinc-800 cursor-pointer"
              >
                Return to Vermilion Archive
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 text-zinc-400">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="font-display text-base font-bold text-[#0B0D12]">
                Your vault bag is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-zinc-500">
                Browse authenticated PSA, BGS Black Label, and CGC slabs or factory-sealed Japanese boxes.
              </p>
              <button
                onClick={handleClose}
                className="mt-6 rounded-full bg-[#0B0D12] px-6 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 cursor-pointer"
              >
                Explore Active Lots
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-4">
              {items.map(({ lot, quantity }) => (
                <div
                  key={lot.id}
                  className="flex gap-3.5 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-3.5"
                >
                  <img
                    src={lot.image}
                    alt={lot.name}
                    className="h-20 w-20 shrink-0 rounded-xl border border-zinc-200 bg-zinc-900 object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="truncate text-sm font-bold text-[#0B0D12]">{lot.name}</h4>
                        <button
                          onClick={() => onRemoveItem(lot.id)}
                          aria-label={`Remove ${lot.name}`}
                          className="text-zinc-400 hover:text-[#E11D48] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="truncate text-xs text-zinc-500">
                        {lot.setName} ·{' '}
                        <span className="font-mono font-semibold text-zinc-900">
                          {lot.grader === 'RAW' ? lot.gradeText : `${lot.grader} ${lot.gradeScore}`}
                        </span>
                      </p>
                      {lot.certNumber && (
                        <p className="mt-0.5 font-mono text-[10px] text-zinc-400">
                          CERT #{lot.certNumber}
                        </p>
                      )}
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      {lot.isUniqueSlab ? (
                        <span className="rounded bg-zinc-200/80 px-2 py-0.5 font-mono text-[10px] font-bold text-zinc-700">
                          1 OF 1 SLAB
                        </span>
                      ) : (
                        <div className="inline-flex items-center rounded-full border border-zinc-300 bg-white">
                          <button
                            onClick={() => onUpdateQty(lot.id, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-zinc-700 hover:text-[#E11D48] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2 font-mono text-xs font-bold">{quantity}</span>
                          <button
                            onClick={() => onUpdateQty(lot.id, 1)}
                            disabled={quantity >= lot.stock}
                            aria-label="Increase quantity"
                            className="p-1.5 text-zinc-700 hover:text-emerald-700 disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                      <span className="font-mono text-sm font-extrabold text-[#0B0D12]">
                        ${(lot.price * quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Shipping Method Selector */}
              <div className="pt-2">
                <span className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#0B0D12]">
                  <Truck className="h-3.5 w-3.5 text-[#E11D48]" /> Insured Courier Method
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShippingTier('insured')}
                    className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                      shippingTier === 'insured'
                        ? 'border-[#0B0D12] bg-zinc-900 text-white'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    <div className="text-xs font-bold">Insured Priority</div>
                    <div className="font-mono text-[10px] opacity-75">
                      {subtotal >= 500 ? 'FREE (2-Day)' : '$19 (2-Day)'}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShippingTier('armored')}
                    className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                      shippingTier === 'armored'
                        ? 'border-[#0B0D12] bg-zinc-900 text-white'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    <div className="text-xs font-bold">Armored Overnight</div>
                    <div className="font-mono text-[10px] opacity-75">$45 (Next-Day AM)</div>
                  </button>
                </div>
              </div>

              {/* Promo Code */}
              <form onSubmit={handlePromoSubmit} className="pt-1">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0B0D12]">
                  <Tag className="h-3.5 w-3.5 text-amber-500" /> Collector Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter VERMILION10"
                    className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 font-mono text-xs uppercase focus:border-[#0B0D12] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl border border-[#0B0D12] px-4 py-2 text-xs font-bold text-[#0B0D12] hover:bg-[#0B0D12] hover:text-white transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoError && <p className="mt-1 text-xs text-[#E11D48]">{promoError}</p>}
                {appliedPromo && (
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    Code {appliedPromo} active (-10% collector discount)
                  </p>
                )}
              </form>
            </div>
          ) : (
            <form id="vermilion-checkout" onSubmit={handleCompleteOrder} className="space-y-4">
              <div className="space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  Collector Delivery Details
                </h3>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0B0D12]">Full Name</label>
                  <input
                    required
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Satoshi Tajiri"
                    className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-[#0B0D12] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0B0D12]">
                    Email for Cert & Tracking
                  </label>
                  <input
                    required
                    type="email"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="collector@vermilionarchive.com"
                    className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-[#0B0D12] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0B0D12]">
                    Insured Delivery Address
                  </label>
                  <input
                    required
                    type="text"
                    value={buyerAddress}
                    onChange={(e) => setBuyerAddress(e.target.value)}
                    placeholder="1-2-3 Shibuya, Tokyo / New York, NY"
                    className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-[#0B0D12] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-bold">100% Insured Custody Until Signature</p>
                  <p className="mt-0.5 text-emerald-800">
                    Slabs are heat-sealed in foam-molded vault cartons with full third-party transit coverage.
                  </p>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="space-y-3 border-t border-zinc-200 bg-zinc-50 px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span className="font-mono font-semibold text-[#0B0D12]">
                  ${subtotal.toLocaleString()}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo ({appliedPromo})</span>
                  <span className="font-mono font-semibold">-${discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-600">
                <span>Insured Shipping</span>
                <span className="font-mono font-semibold text-[#0B0D12]">
                  {shippingCost === 0 ? 'FREE' : `$${shippingCost}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-extrabold text-[#0B0D12]">
                <span>Total</span>
                <span className="font-mono">${total.toLocaleString()}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                onClick={() => setStep('checkout')}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0B0D12] py-3.5 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Proceed to Insured Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="rounded-full border border-zinc-300 bg-white px-4 py-3 text-xs font-bold text-zinc-800 hover:bg-zinc-100 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="vermilion-checkout"
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#E11D48] py-3 text-sm font-semibold text-white hover:bg-rose-700 cursor-pointer"
                >
                  Confirm Allocation (${total.toLocaleString()})
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
