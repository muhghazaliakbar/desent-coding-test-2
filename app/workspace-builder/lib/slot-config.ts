import type { SlotConfig } from './types';

/**
 * Slot configuration. Defines which slots exist on the workspace canvas,
 * their category mapping, and whether they're required to complete the setup.
 *
 * The "required" slots determine the "X/3 essentials" progress indicator.
 */
export const SLOTS: SlotConfig[] = [
  { id: 'chair', category: 'chair', required: true, label: 'Chair' },
  { id: 'desk', category: 'desk', required: true, label: 'Desk' },
  { id: 'monitor-1', category: 'monitor', required: true, label: 'Monitor' },
  { id: 'monitor-2', category: 'monitor', required: false, label: '+ Add' },
  { id: 'monitor-3', category: 'monitor', required: false, label: '+ Add' },
  { id: 'lamp', category: 'lamp', required: false, label: 'Lamp' },
  { id: 'keyboard', category: 'keyboard', required: false, label: 'Keyboard' },
  { id: 'mouse', category: 'mouse', required: false, label: 'Mouse' },
  { id: 'webcam', category: 'webcam', required: false, label: 'Webcam' },
  { id: 'hub', category: 'hub', required: false, label: 'USB Hub' },
  { id: 'plant', category: 'plant', required: false, label: 'Plant' },
  // Lifestyle zones
  { id: 'coffee-machine', category: 'coffee-machine', required: false, label: 'Coffee Machine' },
  { id: 'surfboard', category: 'surfboard', required: false, label: 'Surfboard' },
  { id: 'motorcycle', category: 'motorcycle', required: false, label: 'Motorcycle' },
  { id: 'bean-bag', category: 'bean-bag', required: false, label: 'Bean Bag' },
  { id: 'tool-shelf', category: 'tool-shelf', required: false, label: 'Tool Shelf' },
];

export const REQUIRED_SLOT_IDS = SLOTS.filter((s) => s.required).map(
  (s) => s.id
);

export const CATEGORY_LABELS: Record<string, string> = {
  chair: 'Chair',
  desk: 'Desk',
  monitor: 'Monitor',
  lamp: 'Desk Lamp',
  keyboard: 'Keyboard',
  mouse: 'Mouse',
  webcam: 'Webcam',
  hub: 'USB Hub',
  plant: 'Plant',
  'coffee-machine': 'Coffee Machine',
  surfboard: 'Surfboard',
  motorcycle: 'Motorcycle',
  'bean-bag': 'Bean Bag',
  'tool-shelf': 'Tool Shelf',
};
