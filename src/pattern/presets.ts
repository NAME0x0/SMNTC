import type { PatternConfig } from '../semantic/tokens';

/**
 * Curated pattern presets that map directly to the shader-backed
 * `PatternConfig` contract.
 */
export const PATTERN_PRESETS = {
  /** Technical blueprint grid for product and SaaS surfaces. */
  'blueprint-grid': {
    type: 'grid',
    scale: 11,
    weight: 0.16,
    opacity: 0.24,
    blend: 'screen',
  },

  /** High-tech hexagonal honeycomb with visible cell boundaries. */
  honeycomb: {
    type: 'hexagon',
    scale: 5.5,
    weight: 0.42,
    opacity: 0.34,
    blend: 'add',
  },

  /** Retro dot matrix for display, logo, and gaming effects. */
  'dot-matrix': {
    type: 'dots',
    scale: 22,
    weight: 0.34,
    opacity: 0.42,
    blend: 'screen',
  },

  /** Biological cell topology for wellness and organic scenes. */
  'organic-cells': {
    type: 'voronoi',
    scale: 4.2,
    weight: 0.36,
    opacity: 0.22,
    blend: 'screen',
  },

  /** Animated scanning waves for cinematic and editorial scenes. */
  'scan-lines': {
    type: 'waves',
    scale: 28,
    weight: 0.18,
    animate: true,
    opacity: 0.18,
    blend: 'normal',
  },

  /** Radar or sonar style concentric rings. */
  sonar: {
    type: 'concentric',
    scale: 12,
    weight: 0.22,
    animate: true,
    opacity: 0.32,
    blend: 'screen',
  },

  /** Fine digital grain for glitch, plasma, and heat-map surfaces. */
  'digital-noise': {
    type: 'noise',
    scale: 42,
    weight: 0.62,
    opacity: 0.14,
    blend: 'screen',
  },

  /** Heavy viewport grid for technical wireframes. */
  'tech-wireframe': {
    type: 'grid',
    scale: 3.2,
    weight: 0.72,
    opacity: 0.58,
    blend: 'add',
  },
} satisfies Record<string, PatternConfig>;

export type PatternPresetName = keyof typeof PATTERN_PRESETS;

/**
 * Returns a copy of a pattern configuration by preset name.
 */
export function getPatternPreset(name: PatternPresetName): PatternConfig {
  return { ...(PATTERN_PRESETS[name] ?? PATTERN_PRESETS['blueprint-grid']) };
}
