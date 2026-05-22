import type { Product, SlotCategory } from '../lib/types';
import { PRODUCT_THUMBNAILS } from './thumbnails';

/**
 * Static product catalog. Items mirror real monis.rent products.
 * Photos served from strapi.monis.rent CDN.
 * Prices in USD per week.
 *
 * INTEGRATION NOTE: In production, replace this static data with a
 * call to monis.rent's product API. The hook `useProductCatalog()` is
 * where this swap should happen — the rest of the app already consumes
 * Product[] via the hook.
 */
export const CATALOG: Product[] = [
  // ── Chairs ──────────────────────────────────────────────────────────
  {
    id: 'chair-ergo',
    name: 'Ergonomic Office Chair',
    category: 'chair',
    pricePerWeek: 8,
    discountPercent: 20,
    thumbnail: PRODUCT_THUMBNAILS['chair-ergo'],
    slug: 'ergonomic-office-chair',
  },
  {
    id: 'chair-furradec',
    name: 'Furradec Haru Plus',
    category: 'chair',
    pricePerWeek: 13,
    thumbnail: PRODUCT_THUMBNAILS['chair-furradec'],
    slug: 'ergonomic-chair-furradec',
  },

  // ── Desks ───────────────────────────────────────────────────────────
  {
    id: 'desk-electric',
    name: 'Electrical Adjustable Desk',
    category: 'desk',
    pricePerWeek: 15,
    discountPercent: 30,
    thumbnail: PRODUCT_THUMBNAILS['desk-electric'],
    slug: 'electrical-adjustable-desk',
  },
  {
    id: 'desk-mechanical',
    name: 'Mechanical Adjustable Desk',
    category: 'desk',
    pricePerWeek: 9,
    thumbnail: PRODUCT_THUMBNAILS['desk-mechanical'],
    slug: 'adjustable-wooden-desk',
  },

  // ── Monitors ────────────────────────────────────────────────────────
  {
    id: 'monitor-24fhd',
    name: '24" Full HD A24i 2026',
    category: 'monitor',
    pricePerWeek: 6,
    thumbnail: PRODUCT_THUMBNAILS['monitor-24fhd'],
    slug: '24-full-hd-office-monitor-a24i-2026',
  },
  {
    id: 'monitor-27fhd',
    name: '27" Full HD A27i',
    category: 'monitor',
    pricePerWeek: 7,
    thumbnail: PRODUCT_THUMBNAILS['monitor-27fhd'],
    slug: '27-full-hd-office-monitor-a27i',
  },
  {
    id: 'monitor-27',
    name: '27" 4K Multimedia',
    category: 'monitor',
    pricePerWeek: 9,
    discountPercent: 25,
    thumbnail: PRODUCT_THUMBNAILS['monitor-27'],
    slug: '27-4-k-multimedia-monitor',
  },
  {
    id: 'monitor-32qhd',
    name: '32" QHD Ergonomic',
    category: 'monitor',
    pricePerWeek: 14,
    discountPercent: 20,
    thumbnail: PRODUCT_THUMBNAILS['monitor-32qhd'],
    slug: '32-4-k-ergonomic-monitor',
  },
  {
    id: 'monitor-34curved',
    name: '34" 4K Curved Gaming',
    category: 'monitor',
    pricePerWeek: 16,
    discountPercent: 20,
    thumbnail: PRODUCT_THUMBNAILS['monitor-34curved'],
    slug: '34-4-k-curved-monitor-180-hz',
  },
  {
    id: 'monitor-5k',
    name: '27" Apple Studio Display',
    category: 'monitor',
    pricePerWeek: 24,
    thumbnail: PRODUCT_THUMBNAILS['monitor-5k'],
    slug: 'apple-studio-display',
  },

  // ── Plants ──────────────────────────────────────────────────────────
  {
    id: 'plant-monstera',
    name: 'Monstera Desk Plant',
    category: 'plant',
    pricePerWeek: 3,
    thumbnail: PRODUCT_THUMBNAILS['plant'],
  },

  // ── Lamps ───────────────────────────────────────────────────────────
  {
    id: 'lamp-smart',
    name: 'Smart LED Desk Lamp 1S',
    category: 'lamp',
    pricePerWeek: 3,
    discountPercent: 20,
    thumbnail: PRODUCT_THUMBNAILS['lamp-smart'],
    slug: 'smart-led-desk-lamp-1-s',
  },
  {
    id: 'lamp-hue',
    name: 'Hue Signe Gradient Lamp',
    category: 'lamp',
    pricePerWeek: 5,
    thumbnail: PRODUCT_THUMBNAILS['lamp-hue'],
    slug: 'hue-signe-gradient-table-lamp',
  },

  // ── Keyboard ────────────────────────────────────────────────────────
  {
    id: 'keyboard-mx',
    name: 'Logitech MX Keyboard',
    category: 'keyboard',
    pricePerWeek: 4,
    discountPercent: 20,
    thumbnail: PRODUCT_THUMBNAILS['keyboard-mx'],
    slug: 'logitech-mx-keyboard',
  },

  // ── Mouse ────────────────────────────────────────────────────────────
  {
    id: 'mouse-mx',
    name: 'Logitech MX Master S3',
    category: 'mouse',
    pricePerWeek: 3,
    thumbnail: PRODUCT_THUMBNAILS['mouse-mx'],
    slug: 'logitech-mx-master-mouse-s3',
  },

  // ── Webcam ───────────────────────────────────────────────────────────
  {
    id: 'webcam-brio',
    name: 'Logitech 4K Brio Webcam',
    category: 'webcam',
    pricePerWeek: 5,
    thumbnail: PRODUCT_THUMBNAILS['webcam-brio'],
    slug: 'logitech-4-k-webcam',
  },

  // ── USB Hub ──────────────────────────────────────────────────────────
  {
    id: 'hub-6in1',
    name: '6-in-1 Converter Hub',
    category: 'hub',
    pricePerWeek: 2,
    thumbnail: PRODUCT_THUMBNAILS['hub-6in1'],
    slug: '6-in-1-converter-hub',
  },

  // ── Lifestyle: Coffee Station ─────────────────────────────────────────
  {
    id: 'coffee-machine',
    name: 'Nespresso Essenza Mini',
    category: 'coffee-machine',
    pricePerWeek: 8,
    discountPercent: 10,
    thumbnail: PRODUCT_THUMBNAILS['coffee-machine'],
    slug: 'nespresso-essenza-mini',
  },

  // ── Lifestyle: Outdoor Gear ───────────────────────────────────────────
  {
    id: 'surfboard-mal',
    name: "7'6\" Malibu Longboard",
    category: 'surfboard',
    pricePerWeek: 14,
    thumbnail: PRODUCT_THUMBNAILS['surfboard'],
  },
  {
    id: 'motorcycle-scooter',
    name: 'Honda PCX 150',
    category: 'motorcycle',
    pricePerWeek: 38,
    discountPercent: 15,
    thumbnail: PRODUCT_THUMBNAILS['motorcycle'],
  },

  // ── Lifestyle: Relax Zone ─────────────────────────────────────────────
  {
    id: 'bean-bag-xl',
    name: 'XL Bean Bag Chair',
    category: 'bean-bag',
    pricePerWeek: 7,
    thumbnail: PRODUCT_THUMBNAILS['bean-bag'],
  },

  // ── Lifestyle: Garage Space ───────────────────────────────────────────
  {
    id: 'tool-shelf-4tier',
    name: '4-Tier Storage Shelf',
    category: 'tool-shelf',
    pricePerWeek: 10,
    thumbnail: PRODUCT_THUMBNAILS['tool-shelf'],
  },
];

export function getProductsByCategory(category: SlotCategory): Product[] {
  return CATALOG.filter((p) => p.category === category);
}

export function findProductById(id: string): Product | undefined {
  return CATALOG.find((p) => p.id === id);
}
