import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BuilderState, Product, SlotId } from '../lib/types';
import { REQUIRED_SLOT_IDS } from '../lib/slot-config';
import { findProductById } from '../data/catalog';
import { PRESETS } from '../data/presets';

interface BuilderStore {
  // State
  slots: BuilderState;
  activeSlotId: SlotId | null;
  activePresetId: string | null;

  // Selection actions
  selectProduct: (slotId: SlotId, product: Product) => void;
  removeFromSlot: (slotId: SlotId) => void;
  clearAll: () => void;
  applyPreset: (presetId: string) => void;

  // UI actions
  setActiveSlot: (slotId: SlotId | null) => void;

  // Derived getters (computed on the fly to stay simple)
  getTotalPrice: () => number;
  getOriginalPrice: () => number;
  getSavings: () => number;
  getItemCount: () => number;
  getRequiredFilledCount: () => number;
  isReadyForCheckout: () => boolean;
}

export const useBuilderStore = create<BuilderStore>()(
  persist(
    (set, get) => ({
      slots: {},
      activeSlotId: null,
      activePresetId: null,

      selectProduct: (slotId, product) =>
        set((state) => ({
          slots: { ...state.slots, [slotId]: product },
          activePresetId: null, // manual edit invalidates any active preset
        })),

      removeFromSlot: (slotId) =>
        set((state) => {
          const next = { ...state.slots };
          delete next[slotId];
          return { slots: next, activePresetId: null };
        }),

      clearAll: () => set({ slots: {}, activeSlotId: null, activePresetId: null }),

      applyPreset: (presetId) => {
        const preset = PRESETS.find((p) => p.id === presetId);
        if (!preset) return;
        const nextSlots: BuilderState = {};
        for (const [slotId, productId] of Object.entries(preset.selections)) {
          if (!productId) continue;
          const product = findProductById(productId);
          if (product) nextSlots[slotId as SlotId] = product;
        }
        set({ slots: nextSlots, activeSlotId: null, activePresetId: presetId });
      },

      setActiveSlot: (slotId) => set({ activeSlotId: slotId }),

      getTotalPrice: () => {
        const items = Object.values(get().slots).filter(
          (p): p is Product => Boolean(p)
        );
        return items.reduce((sum, p) => sum + p.pricePerWeek, 0);
      },

      getOriginalPrice: () => {
        const items = Object.values(get().slots).filter(
          (p): p is Product => Boolean(p)
        );
        return items.reduce((sum, p) => {
          if (p.discountPercent) {
            return sum + p.pricePerWeek / (1 - p.discountPercent / 100);
          }
          return sum + p.pricePerWeek;
        }, 0);
      },

      getSavings: () => {
        return Math.round(get().getOriginalPrice() - get().getTotalPrice());
      },

      getItemCount: () => {
        return Object.values(get().slots).filter(Boolean).length;
      },

      getRequiredFilledCount: () => {
        return REQUIRED_SLOT_IDS.filter((id) => get().slots[id]).length;
      },

      isReadyForCheckout: () => {
        return get().getRequiredFilledCount() === REQUIRED_SLOT_IDS.length;
      },
    }),
    {
      name: 'monis-workspace-builder',
      partialize: (state) => ({ slots: state.slots }),
    }
  )
);
