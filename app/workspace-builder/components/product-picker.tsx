'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, MousePointer2 } from 'lucide-react';
import clsx from 'clsx';
import { useBuilderStore } from '../hooks/use-builder-store';
import { getProductsByCategory } from '../data/catalog';
import { SLOTS, CATEGORY_LABELS } from '../lib/slot-config';
import { Thumbnail } from './thumbnail';
import type { SlotId } from '../lib/types';

/**
 * Right-side panel showing product options for the currently active slot.
 * When no slot is active, shows an animated empty state.
 *
 * Uses AnimatePresence keyed by activeSlotId so switching slots cross-fades
 * content rather than re-rendering in place.
 * Product grid staggers in with spring animations.
 */

const gridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 360, damping: 22 },
  },
};

interface PickerContentProps {
  activeSlotId: SlotId;
}

function PickerContent({ activeSlotId }: PickerContentProps) {
  const { slots, selectProduct, removeFromSlot, setActiveSlot } =
    useBuilderStore();

  const slotConfig = SLOTS.find((s) => s.id === activeSlotId);
  if (!slotConfig) return null;

  const options = getProductsByCategory(slotConfig.category);
  const currentSelection = slots[activeSlotId];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.22, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="p-3"
    >
      <div className="mb-3 flex items-center justify-between border-b border-neutral-100 pb-3">
        <span className="text-[13px] font-semibold text-ink">
          {CATEGORY_LABELS[slotConfig.category]}
        </span>
        <button
          onClick={() => setActiveSlot(null)}
          className="cursor-pointer rounded-full p-1.5 text-ink-light transition-colors hover:bg-neutral-100 hover:text-ink"
          aria-label="Close picker"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <motion.div
        variants={gridVariants}
        initial="hidden"
        animate="visible"
        className="scrollbar-thin grid max-h-[380px] grid-cols-2 gap-2 overflow-y-auto p-0.5"
      >
        {options.map((opt) => {
          const isSelected = currentSelection?.id === opt.id;
          return (
            <motion.button
              key={opt.id}
              variants={cardVariants}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14, ease: 'easeOut' }}
              onClick={() => selectProduct(activeSlotId, opt)}
              className={clsx(
                'relative flex cursor-pointer flex-col overflow-hidden rounded-xl border text-left transition-colors',
                isSelected
                  ? 'border-accent shadow-sm'
                  : 'border-neutral-100 bg-paper-soft hover:border-neutral-200 hover:shadow-sm'
              )}
            >
              {/* Image — hero, 72% of card */}
              <div
                className={clsx(
                  'relative flex w-full items-center justify-center',
                  isSelected ? 'bg-accent-soft' : 'bg-[#F5F3F0]'
                )}
                style={{ height: 100 }}
              >
                <Thumbnail
                  src={opt.thumbnail}
                  alt={opt.name}
                  className="h-[78%] w-[78%] object-contain"
                />
                {opt.discountPercent && (
                  <span className="absolute left-2 top-2 rounded-full bg-danger px-1.5 py-0.5 text-[9px] font-semibold text-white">
                    -{opt.discountPercent}%
                  </span>
                )}
                {isSelected && (
                  <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-white">
                    ✓
                  </span>
                )}
              </div>

              {/* Text — minimal */}
              <div className="px-2.5 py-2">
                <p className="text-[11px] font-semibold leading-tight text-ink">
                  {opt.name}
                </p>
                <div className="mt-0.5 flex items-baseline gap-1">
                  {opt.discountPercent ? (
                    <span className="text-[9px] text-ink-light line-through">
                      ${Math.round(opt.pricePerWeek / (1 - opt.discountPercent / 100))}
                    </span>
                  ) : null}
                  <p className="text-[10px] font-medium text-ink-muted">
                    ${opt.pricePerWeek}
                    <span className="font-normal">/week</span>
                  </p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </motion.div>

      <AnimatePresence>
        {currentSelection && (
          <motion.button
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => removeFromSlot(activeSlotId)}
            className="mt-2.5 w-full cursor-pointer rounded-xl border border-neutral-100 py-2 text-[11px] font-medium text-ink-light transition-colors hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
          >
            Remove from slot
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function ProductPicker() {
  const activeSlotId = useBuilderStore((s) => s.activeSlotId);

  return (
    <div className="min-h-[300px] overflow-hidden rounded-xl border border-neutral-200 bg-paper">
      <AnimatePresence mode="wait">
        {!activeSlotId ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="flex flex-col items-center justify-center px-5 py-16 text-center"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-50">
              <MousePointer2
                className="h-5 w-5 text-neutral-400"
                strokeWidth={1.5}
              />
            </div>
            <p className="text-[13px] font-semibold text-ink">
              Click a slot to browse
            </p>
            <p className="mt-1 text-xs text-ink-light">
              Select any item on the canvas
            </p>
          </motion.div>
        ) : (
          <PickerContent key={activeSlotId} activeSlotId={activeSlotId} />
        )}
      </AnimatePresence>
    </div>
  );
}
