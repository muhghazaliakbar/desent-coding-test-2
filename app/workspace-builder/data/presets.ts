import type { Preset } from '../lib/types';

/**
 * Pre-configured workspace presets. One click fills all slots with curated picks.
 *
 * Presets are designed around real personas monis.rent targets:
 *   - Digital Nomad: minimal, budget-friendly, just-arrived essentials
 *   - Developer: dual monitor productivity setup
 *   - Content Creator: high-end displays + camera + lighting
 */
export const PRESETS: Preset[] = [
  {
    id: 'nomad',
    name: 'Digital Nomad',
    description: 'Just landed in Bali? Start here.',
    selections: {
      chair: 'chair-ergo',
      desk: 'desk-mechanical',
      'monitor-1': 'monitor-24fhd',
      keyboard: 'keyboard-mx',
      mouse: 'mouse-mx',
      hub: 'hub-6in1',
    },
  },
  {
    id: 'dev',
    name: 'Developer',
    description: 'Dual-monitor coding setup.',
    selections: {
      chair: 'chair-ergo',
      desk: 'desk-electric',
      'monitor-1': 'monitor-27',
      'monitor-2': 'monitor-27',
      keyboard: 'keyboard-mx',
      mouse: 'mouse-mx',
      lamp: 'lamp-smart',
    },
  },
  {
    id: 'creator',
    name: 'Content Creator',
    description: 'For streaming, video, and design.',
    selections: {
      chair: 'chair-ergo',
      desk: 'desk-electric',
      'monitor-1': 'monitor-5k',
      'monitor-2': 'monitor-27',
      keyboard: 'keyboard-mx',
      mouse: 'mouse-mx',
      webcam: 'webcam-brio',
      lamp: 'lamp-smart',
      hub: 'hub-6in1',
    },
  },
];
