'use client';

import { motion } from 'framer-motion';
import { useBuilderStore } from './hooks/use-builder-store';
import { WorkspaceStage } from './components/workspace-stage';
import { ProductPicker } from './components/product-picker';
import { SetupSummary } from './components/setup-summary';
import { PresetSelector } from './components/preset-selector';
import { REQUIRED_SLOT_IDS } from './lib/slot-config';
import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

/**
 * Main workspace builder page.
 *
 * Layout:
 *   - Top: animated header + segmented progress dots
 *   - Left: workspace canvas with slots (dominant column)
 *   - Right: product picker (top) + summary with CTAs (bottom)
 *
 * INTEGRATION NOTE: When mounting inside monis.rent, this page should
 * sit at /workspace-builder or /design-your-setup. The header and footer
 * from monis.rent's existing layout will wrap this content automatically
 * via their App Router layout.
 */
export default function WorkspaceBuilderPage() {
  const slots = useBuilderStore((s) => s.slots);
  const getTotalPrice = useBuilderStore((s) => s.getTotalPrice);
  const getRequiredFilledCount = useBuilderStore((s) => s.getRequiredFilledCount);
  const filledRequired = getRequiredFilledCount();
  const itemCount = Object.values(slots).filter(Boolean).length;

  // First-run onboarding — show once when canvas is completely empty.
  const [showOnboarding, setShowOnboarding] = useState(false);
  useEffect(() => {
    if (itemCount === 0 && !localStorage.getItem('monis-onboarded')) {
      setShowOnboarding(true);
    }
  }, [itemCount]);
  const dismissOnboarding = () => {
    localStorage.setItem('monis-onboarded', '1');
    setShowOnboarding(false);
  };

  const handleCheckout = () => {
    // INTEGRATION POINT: replace with monis.rent's cart action
    console.log('Add to cart:', slots);
    alert('Setup ditambahkan ke cart! (placeholder)');
  };

  const handleShare = async () => {
    const total = getTotalPrice();
    const itemNames = Object.values(slots)
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => p.name)
      .join(', ');

    const text = itemNames
      ? `My Bali workspace setup: ${itemNames}. Total: $${total}/week on monis.rent`
      : 'Build your ideal Bali workspace on monis.rent';

    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({ title: 'My monis.rent setup', text, url: window.location.href });
        return;
      } catch {
        // user dismissed — fall through to clipboard
      }
    }

    // Fallback: copy link to clipboard
    try {
      await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
      alert('Link copied to clipboard!');
    } catch {
      alert('Could not share. Copy the URL from your browser.');
    }
  };

  return (
    <main className="min-h-screen px-4 py-8 md:px-10" style={{ background: '#F2E9DC' }}>
      <div className="mx-auto max-w-7xl">
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mb-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight text-ink">
                Design your workspace
              </h1>
              <p className="mt-2 text-sm text-ink-muted">
                Pick your gear. Delivered to Canggu, Seminyak, or anywhere in Bali.
              </p>
            </div>

            {/* Progress tracker */}
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                {REQUIRED_SLOT_IDS.map((_, i) => (
                  <div
                    key={i}
                    className="h-1.5 w-10 overflow-hidden rounded-full bg-black/10"
                  >
                    <motion.div
                      className="h-full w-full origin-left rounded-full bg-accent"
                      animate={{ scaleX: i < filledRequired ? 1 : 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 280,
                        damping: 26,
                        delay: i * 0.06,
                      }}
                    />
                  </div>
                ))}
              </div>
              <span className="text-xs text-ink-muted">
                <span className="font-semibold text-ink">{filledRequired}</span>/
                {REQUIRED_SLOT_IDS.length} essentials
              </span>
            </div>
          </div>
        </motion.header>

        {showOnboarding && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/30 bg-accent-soft px-5 py-3"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-accent" strokeWidth={2} />
              <p className="text-[13px] text-ink">
                <span className="font-semibold">New here?</span> Pick a Quick Start preset on the right of the canvas — or click any slot to fill it yourself.
              </p>
            </div>
            <button
              onClick={dismissOnboarding}
              className="cursor-pointer text-[11px] font-medium text-accent hover:underline"
            >
              Got it
            </button>
          </motion.div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
          {/* Left: Stage */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.08,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            className="overflow-hidden rounded-2xl bg-paper shadow-[0_4px_32px_rgba(0,0,0,0.10)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 px-6 py-4">
              <h2 className="text-sm font-semibold text-ink">Your setup</h2>
              <PresetSelector />
            </div>
            <WorkspaceStage />
          </motion.section>

          {/* Right: Picker + Summary */}
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.14,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            className="flex flex-col gap-3 lg:h-0 lg:min-h-full lg:overflow-hidden"
          >
            <ProductPicker />
            <SetupSummary onCheckout={handleCheckout} onShare={handleShare} />
          </motion.aside>
        </div>
      </div>
    </main>
  );
}
