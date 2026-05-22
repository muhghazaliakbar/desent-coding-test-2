'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Share2, ShoppingCart, MapPin } from 'lucide-react';
import { useBuilderStore } from '../hooks/use-builder-store';
import { REQUIRED_SLOT_IDS, SLOTS } from '../lib/slot-config';
import type { SlotId } from '../lib/types';

/**
 * Summary panel showing:
 *   - Animated progress bar for essential slots
 *   - Total weekly price (spring animation on change)
 *   - Savings if any items have discounts
 *   - "Add to cart" CTA — disabled until required slots are filled
 *   - "Share my setup" CTA — viral marketing hook
 *
 * INTEGRATION NOTE: onCheckout should call monis.rent's existing addToCart
 * action with the items mapped from this builder's state.
 */

interface SetupSummaryProps {
  onCheckout?: () => void;
  onShare?: () => void;
}

export function SetupSummary({ onCheckout, onShare }: SetupSummaryProps) {
  const slots = useBuilderStore((s) => s.slots);
  const setActiveSlot = useBuilderStore((s) => s.setActiveSlot);
  const getTotalPrice = useBuilderStore((s) => s.getTotalPrice);
  const getSavings = useBuilderStore((s) => s.getSavings);
  const getItemCount = useBuilderStore((s) => s.getItemCount);
  const getRequiredFilledCount = useBuilderStore(
    (s) => s.getRequiredFilledCount
  );
  const isReady = useBuilderStore((s) => s.isReadyForCheckout);

  const total = getTotalPrice();
  const savings = getSavings();
  const count = getItemCount();
  const filledRequired = getRequiredFilledCount();
  const ready = isReady();
  const progressPct = (filledRequired / REQUIRED_SLOT_IDS.length) * 100;

  const firstUnfilled = REQUIRED_SLOT_IDS.find((id) => !slots[id]) as SlotId | undefined;

  const handleCtaClick = () => {
    if (ready) {
      onCheckout?.();
    } else if (firstUnfilled) {
      setActiveSlot(firstUnfilled);
      // Scroll canvas into view on mobile where it may be above the fold
      document.getElementById(`slot-${firstUnfilled}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Build ordered line-item list from filled slots
  const lineItems = SLOTS
    .filter((s) => slots[s.id])
    .map((s) => ({ label: s.label, product: slots[s.id]! }));

  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-neutral-200 bg-paper p-5">
      {/* Essentials progress */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between">
          <span
            className="text-[11px] font-medium uppercase tracking-wider text-ink-light"
            title="Chair, desk, and monitor are required before you can rent the setup."
          >
            Essentials
          </span>
          <span className="text-[11px] text-ink-muted">
            <span className="font-semibold text-ink">{filledRequired}</span>
            /{REQUIRED_SLOT_IDS.length}
          </span>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-neutral-100">
          <motion.div
            className="h-full rounded-full bg-accent"
            animate={{ width: `${progressPct}%` }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          />
        </div>
        <p className="mt-1.5 text-[10px] text-ink-light">
          Chair, desk, and monitor are required to start.
        </p>
      </div>

      {/* Price — the hero element */}
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs text-ink-muted">Total per week</span>
        <span className="text-[11px] text-ink-light">
          {count} {count === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="flex items-baseline gap-1.5" aria-live="polite" aria-atomic="true">
        <motion.span
          key={total}
          initial={{ opacity: 0.4, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 460, damping: 24 }}
          className="text-[38px] font-bold leading-none tracking-tight text-ink"
        >
          ${total}
        </motion.span>
        <span className="text-sm text-ink-muted">/week</span>
        <span className="sr-only">Total cost ${total} per week for {count} {count === 1 ? 'item' : 'items'}.</span>
      </div>

      <AnimatePresence>
        {savings > 0 && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-1 overflow-hidden text-[12px] font-medium text-success"
          >
            You save ${savings}/week
          </motion.p>
        )}
      </AnimatePresence>

      {/* Line-item breakdown — scrollable so the summary card never exceeds canvas height */}
      <AnimatePresence>
        {lineItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-neutral-100"
          >
            <div className="scrollbar-thin min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto">
              {lineItems.map(({ label, product }) => (
                <div key={label} className="flex items-center justify-between px-2.5 py-1.5">
                  <span className="text-[10px] text-ink-light w-16 shrink-0">{label}</span>
                  <span className="flex-1 truncate px-2 text-[10px] font-medium text-ink">
                    {product.name}
                  </span>
                  <span className="text-[10px] tabular-nums text-ink-muted shrink-0">
                    ${product.pricePerWeek}/wk
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delivery badge */}
      <div className="mt-3 flex items-center gap-2 rounded-lg bg-neutral-50 px-3 py-2.5">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={2} />
        <p className="text-[11px] text-ink-muted">
          <span className="font-semibold text-ink">Free delivery</span> · Canggu, Seminyak &amp; more
        </p>
      </div>

      {/* Primary CTA */}
      <motion.button
        onClick={handleCtaClick}
        aria-disabled={!ready}
        whileHover={{ scale: 1.012 }}
        whileTap={{ scale: 0.978 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-ink py-4 text-[13px] font-semibold text-paper shadow-sm transition-opacity aria-disabled:opacity-50"
      >
        <ShoppingCart className="h-4 w-4" strokeWidth={1.5} />
        {ready
          ? 'Rent this setup'
          : `Choose ${REQUIRED_SLOT_IDS.length - filledRequired} more essential${REQUIRED_SLOT_IDS.length - filledRequired !== 1 ? 's' : ''} →`}
      </motion.button>

      {/* Secondary — low visual weight */}
      <button
        onClick={onShare}
        className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 py-1.5 text-xs text-ink-light transition-colors hover:text-ink"
      >
        <Share2 className="h-3.5 w-3.5" strokeWidth={1.5} />
        Share my setup
      </button>
    </div>
  );
}
