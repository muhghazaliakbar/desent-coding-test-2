"use client";

import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import { Plus, X } from "lucide-react";
import type { Product, SlotId } from "../lib/types";
import { Thumbnail } from "./thumbnail";
import { useBuilderStore } from "../hooks/use-builder-store";

interface SlotProps {
  slotId: SlotId;
  product: Product | undefined;
  isActive: boolean;
  isRequired: boolean;
  emptyLabel?: string;
  onClick: () => void;
  className?: string;
  variant?: "default" | "desk";
  /** Hides the product name label. Use for small slots where 17px label
   *  would consume too much of the available image area. */
  compact?: boolean;
  id?: string;
}

/**
 * A slot on the workspace canvas.
 *
 * Filled layout (two absolute layers inside the button):
 *   ┌─────────────────────────┐
 *   │  image  (inset-0 minus  │
 *   │  label height)          │
 *   ├─────────────────────────┤ ← LABEL_H px
 *   │  product name (8px)     │
 *   └─────────────────────────┘
 *
 * compact=true collapses the label strip so the image fills the whole slot.
 * overflow-hidden on the wrapper clips the pop-in animation cleanly.
 */

const LABEL_H = 17; // px — label strip height

export function Slot({
  slotId,
  product,
  isActive,
  isRequired,
  emptyLabel,
  onClick,
  className,
  variant = "default",
  compact = false,
  id,
}: SlotProps) {
  const removeFromSlot = useBuilderStore((s) => s.removeFromSlot);
  const isFilled = Boolean(product);

  // ── Desk variant: wide flat bar representing the physical desk edge ──
  if (variant === "desk") {
    return (
      <motion.button
        id={id}
        onClick={onClick}
        whileHover={{ y: -1, boxShadow: "0 4px 16px rgba(0,0,0,0.10)" }}
        whileTap={{ scale: 0.985 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        className={clsx(
          "group relative h-7 w-[500px] rounded transition-colors",
          isFilled ? "bg-[#8B6F47]" : "bg-ink",
          isActive && "outline outline-2 outline-accent outline-offset-2",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2",
          className,
        )}
        aria-label={
          isFilled
            ? `Desk: ${product?.name}. Click to change.`
            : "Desk slot — click to choose."
        }
      >
        <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium text-paper">
          {isFilled ? product?.name : (emptyLabel ?? "+ Add desk")}
        </span>
        {/* decorative desk legs */}
        <span
          className={clsx(
            "pointer-events-none absolute left-[22%] right-[22%] top-full h-[72px] opacity-[0.09]",
            isFilled ? "bg-[#8B6F47]" : "bg-ink",
          )}
        />
      </motion.button>
    );
  }

  // ── Default slot ─────────────────────────────────────────────────────
  return (
    <motion.button
      id={id}
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className={clsx(
        // position:relative so absolute children are anchored here
        "group relative flex flex-col items-center justify-center rounded-lg",
        isFilled
          ? "border border-black/8 bg-[#F5F0E8] shadow-sm"
          : isRequired
            ? "border-[1.5px] border-dashed border-accent bg-white/60"
            : "border-[1.5px] border-dashed border-neutral-400/50 bg-white/40",
        isActive &&
          "border-solid border-accent bg-[#F5F0E8] outline outline-2 outline-accent",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2",
        className,
      )}
      aria-label={
        isFilled
          ? `${product?.name}. Click to change.`
          : `Empty slot${emptyLabel ? `, ${emptyLabel}` : ""}. Click to select.`
      }
    >
      <AnimatePresence mode="wait" initial={false}>
        {isFilled ? (
          <motion.div
            key={product!.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            // overflow-hidden clips the pop-in so it never bleeds outside the button
            className="absolute inset-0 overflow-hidden rounded-lg"
          >
            {/* Image layer — occupies everything above the label strip */}
            <Thumbnail
              src={product!.thumbnail}
              alt={product!.name}
              className="size-full object-contain object-center p-1"
            />

            {/* Label strip — fixed height at the bottom of the slot */}
            {!compact && (
              <div
                className="absolute inset-x-0 bottom-0 flex items-center justify-center px-1"
                style={{ height: LABEL_H }}
              >
                <span className="w-full truncate text-center text-[8px] font-medium leading-none text-ink-muted">
                  {product!.name}
                </span>
              </div>
            )}

            {/* Tooltip — name + price above slot on hover */}
            <div
              className="pointer-events-none absolute -top-8 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[10px] font-medium text-paper opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100"
            >
              {product!.name} · ${product!.pricePerWeek}/wk
            </div>

            {/* Hover overlay — "Change" hint + quick-remove */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 rounded-lg bg-ink/0 opacity-0 transition-[opacity,background-color] duration-150 group-hover:bg-ink/50 group-hover:opacity-100">
              <span className="text-[9px] font-semibold leading-none text-white">Change</span>

              {/* × remove — span with role=button to avoid nested <button> */}
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => { e.stopPropagation(); removeFromSlot(slotId); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    removeFromSlot(slotId);
                  }
                }}
                className="pointer-events-auto absolute right-1 top-1 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white transition-colors hover:bg-danger hover:text-white"
                aria-label={`Remove ${product?.name}`}
              >
                <X className="h-2.5 w-2.5" strokeWidth={2.5} />
              </span>
            </div>
          </motion.div>
        ) : (
          /* Empty state — centered inside the button via parent flex */
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.65 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
            className="flex flex-col items-center justify-center gap-1"
          >
            <Plus
              className={clsx(
                "h-5 w-5",
                isRequired ? "text-accent" : "text-neutral-400",
              )}
              strokeWidth={1.5}
            />
            {emptyLabel && !compact && (
              <span
                className={clsx(
                  "text-center text-[9px] leading-tight",
                  isRequired ? "font-medium text-accent" : "text-neutral-500",
                )}
              >
                {emptyLabel}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
