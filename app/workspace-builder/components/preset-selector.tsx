'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { Plane, Code2, Video, RotateCcw } from 'lucide-react';
import { useBuilderStore } from '../hooks/use-builder-store';
import { PRESETS } from '../data/presets';

const PRESET_ICONS: Record<string, ReactNode> = {
  nomad: <Plane className="h-3 w-3" strokeWidth={1.5} />,
  dev: <Code2 className="h-3 w-3" strokeWidth={1.5} />,
  creator: <Video className="h-3 w-3" strokeWidth={1.5} />,
};

const chipVariants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 400, damping: 22 },
  },
};

export function PresetSelector() {
  const { applyPreset, clearAll } = useBuilderStore();
  const activePresetId = useBuilderStore((s) => s.activePresetId);

  return (
    <motion.div
      variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
      initial="hidden"
      animate="visible"
      className="flex flex-wrap items-center gap-1.5"
    >
      <span className="mr-0.5 self-center text-[11px] text-ink-light">
        Quick start:
      </span>
      {PRESETS.map((preset) => {
        const isActive = activePresetId === preset.id;
        return (
          <motion.button
            key={preset.id}
            variants={chipVariants}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            onClick={() => applyPreset(preset.id)}
            title={preset.description}
            className={clsx(
              'flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors',
              isActive
                ? 'border-accent bg-accent text-white'
                : 'border-neutral-200 bg-paper text-ink-muted hover:border-accent hover:bg-accent-soft hover:text-accent'
            )}
          >
            {PRESET_ICONS[preset.id]}
            {preset.name}
          </motion.button>
        );
      })}

      <motion.button
        variants={chipVariants}
        whileHover={{ scale: 1.05, y: -1 }}
        whileTap={{ scale: 0.95 }}
        transition={{ duration: 0.14, ease: 'easeOut' }}
        onClick={clearAll}
        className="flex cursor-pointer items-center gap-1 rounded-full border border-neutral-200 bg-paper px-2.5 py-1.5 text-[11px] text-ink-light transition-colors hover:border-neutral-300 hover:text-ink-muted"
      >
        <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
        Reset
      </motion.button>
    </motion.div>
  );
}
