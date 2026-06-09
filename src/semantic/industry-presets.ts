import type { SMNTCConfigV2 } from './tokens';
import { getPatternPreset } from '../pattern/presets';

export interface IndustryPresetMeta {
  name: string;
  label: string;
  intent: string;
}

export const INDUSTRY_PRESET_META = [
  {
    name: 'saas-professional',
    label: 'SaaS Console',
    intent: 'Quiet technical grid with stable motion for dashboards and B2B product pages.',
  },
  {
    name: 'gaming-immersive',
    label: 'Game Launch',
    intent: 'High-energy plasma, neon color separation, and fast motion for entertainment campaigns.',
  },
  {
    name: 'luxury-elegant',
    label: 'Luxury Object',
    intent: 'Faceted gold surface with restrained glow for premium fashion and product films.',
  },
  {
    name: 'wellness-organic',
    label: 'Wellness Flow',
    intent: 'Soft organic motion, arctic light, and cellular overlays for care and wellness brands.',
  },
  {
    name: 'fintech-secure',
    label: 'Fintech Signal',
    intent: 'Controlled wave motion and sonar rings for trust, monitoring, and financial products.',
  },
  {
    name: 'creative-dynamic',
    label: 'Creative Studio',
    intent: 'Animated organic displacement with vapor color for expressive agency work.',
  },
  {
    name: 'climate-terrain',
    label: 'Climate Terrain',
    intent: 'Ridged topography with infrared accents for geospatial and simulation demos.',
  },
  {
    name: 'ai-dataflow',
    label: 'AI Dataflow',
    intent: 'Aurora plasma and animated scan patterns for AI infrastructure narratives.',
  },
] as const satisfies readonly IndustryPresetMeta[];

export type IndustryPresetName = (typeof INDUSTRY_PRESET_META)[number]['name'];

export const INDUSTRY_PRESETS = {
  'saas-professional': {
    surface: 'topographic',
    vibe: 'stable',
    reactivity: 'magnetic',
    fidelity: 'medium',
    palette: 'monochrome',
    wireframe: true,
    intensity: 0.55,
    speed: 0.55,
    contourLines: 22,
    pattern: getPatternPreset('blueprint-grid'),
    glow: 0.18,
    vignette: 0.18,
  },

  'gaming-immersive': {
    surface: 'plasma',
    vibe: 'storm',
    reactivity: 'shockwave',
    fidelity: 'high',
    palette: 'neon',
    wireframe: false,
    intensity: 1.35,
    speed: 1.65,
    pattern: getPatternPreset('digital-noise'),
    glow: 1.35,
    chromatic: 0.34,
    grain: 0.08,
    layers: [
      {
        opacity: 0.42,
        blend: 'screen',
        animation: {
          palette: 'infrared',
          pattern: getPatternPreset('dot-matrix'),
        },
      },
    ],
  },

  'luxury-elegant': {
    surface: 'crystalline',
    vibe: 'breathing',
    reactivity: 'static',
    fidelity: 'high',
    palette: 'gold',
    wireframe: false,
    intensity: 0.72,
    speed: 0.34,
    angle: 18,
    pattern: getPatternPreset('honeycomb'),
    glow: 0.48,
    vignette: 0.42,
    blur: 0.12,
  },

  'wellness-organic': {
    surface: 'organic',
    vibe: 'calm',
    reactivity: 'magnetic',
    fidelity: 'medium',
    palette: 'arctic',
    wireframe: false,
    intensity: 0.68,
    speed: 0.48,
    pattern: getPatternPreset('organic-cells'),
    glow: 0.24,
    blur: 0.18,
    vignette: 0.22,
  },

  'fintech-secure': {
    surface: 'wave',
    vibe: 'cinematic',
    reactivity: 'repel',
    fidelity: 'medium',
    palette: 'midnight',
    wireframe: true,
    intensity: 0.84,
    speed: 0.42,
    contourLines: 28,
    pattern: getPatternPreset('sonar'),
    glow: 0.42,
    vignette: 0.34,
  },

  'creative-dynamic': {
    surface: 'fluid',
    vibe: 'agitated',
    reactivity: 'shockwave',
    fidelity: 'high',
    palette: 'vapor',
    wireframe: false,
    intensity: 1.05,
    speed: 1.18,
    angle: 28,
    pattern: getPatternPreset('scan-lines'),
    chromatic: 0.18,
    glow: 0.74,
    grain: 0.06,
  },

  'climate-terrain': {
    surface: 'terrain',
    vibe: 'drift',
    reactivity: 'static',
    fidelity: 'high',
    palette: 'infrared',
    wireframe: true,
    intensity: 0.95,
    speed: 0.38,
    contourLines: 34,
    pattern: getPatternPreset('tech-wireframe'),
    glow: 0.36,
    vignette: 0.3,
  },

  'ai-dataflow': {
    surface: 'plasma',
    vibe: 'pulse',
    reactivity: 'magnetic',
    fidelity: 'medium',
    palette: 'aurora',
    wireframe: false,
    intensity: 1.0,
    speed: 0.92,
    angle: 42,
    pattern: getPatternPreset('scan-lines'),
    glow: 0.86,
    chromatic: 0.16,
    grain: 0.04,
    layers: [
      {
        opacity: 0.28,
        blend: 'screen',
        animation: {
          surface: 'wave',
          palette: 'ocean',
          pattern: getPatternPreset('blueprint-grid'),
        },
      },
    ],
  },
} satisfies Record<IndustryPresetName, SMNTCConfigV2>;

export function getIndustryPreset(name: IndustryPresetName): SMNTCConfigV2 {
  return { ...(INDUSTRY_PRESETS[name] ?? INDUSTRY_PRESETS['saas-professional']) };
}

export function getIndustryPresetMeta(name: IndustryPresetName): IndustryPresetMeta {
  return INDUSTRY_PRESET_META.find((preset) => preset.name === name) ?? INDUSTRY_PRESET_META[0];
}
