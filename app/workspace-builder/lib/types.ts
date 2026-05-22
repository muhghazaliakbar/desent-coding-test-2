/**
 * Type definitions for the workspace builder.
 *
 * When integrating to monis.rent, the `Product` type should be replaced
 * with their existing product type (likely imported from a shared types
 * package). Map their product schema to SlotItem via an adapter.
 */

export type SlotCategory =
  | 'chair'
  | 'desk'
  | 'monitor'
  | 'lamp'
  | 'keyboard'
  | 'mouse'
  | 'webcam'
  | 'hub'
  | 'plant'
  // Lifestyle zones
  | 'coffee-machine'
  | 'surfboard'
  | 'motorcycle'
  | 'bean-bag'
  | 'tool-shelf';

export type SlotId =
  | 'chair'
  | 'desk'
  | 'monitor-1'
  | 'monitor-2'
  | 'monitor-3'
  | 'lamp'
  | 'keyboard'
  | 'mouse'
  | 'webcam'
  | 'hub'
  | 'plant'
  // Lifestyle zones
  | 'coffee-machine'
  | 'surfboard'
  | 'motorcycle'
  | 'bean-bag'
  | 'tool-shelf';

export interface Product {
  id: string;
  name: string;
  category: SlotCategory;
  pricePerWeek: number; // USD
  discountPercent?: number; // 0-100
  thumbnail: string; // SVG or image URL
  slug?: string; // for linking to monis.rent product page
}

export interface SlotConfig {
  id: SlotId;
  category: SlotCategory;
  required: boolean;
  label: string;
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  selections: Partial<Record<SlotId, string>>; // slot id -> product id
}

export type BuilderState = Partial<Record<SlotId, Product>>;
