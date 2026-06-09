import {
  definePreset,
  registerFidelity,
  registerPalette,
  registerReactivity,
  registerSurface,
  registerVibe,
  type FidelityDefinition,
  type PaletteDefinition,
  type PresetDefinition,
  type ReactivityDefinition,
  type SurfaceDefinition,
  type VibeDefinition,
} from './semantic/registry';
import { defineOutputTarget, type OutputTargetDefinition } from './export/targets';

export interface SMNTCPlugin {
  name: string;
  surfaces?: Record<string, SurfaceDefinition>;
  vibes?: Record<string, VibeDefinition>;
  reactivities?: Record<string, ReactivityDefinition>;
  fidelities?: Record<string, FidelityDefinition>;
  palettes?: Record<string, PaletteDefinition>;
  presets?: PresetDefinition[];
  outputTargets?: OutputTargetDefinition[];
  setup?: () => void;
}

const installedPlugins = new Set<string>();

export function definePlugin(plugin: SMNTCPlugin): Readonly<SMNTCPlugin> {
  if (!plugin.name.trim()) {
    throw new TypeError('[SMNTC] Plugin requires a non-empty name.');
  }
  return Object.freeze({ ...plugin });
}

export function usePlugin(plugin: SMNTCPlugin): void {
  if (installedPlugins.has(plugin.name)) {
    return;
  }

  for (const [name, def] of Object.entries(plugin.surfaces ?? {})) {
    registerSurface(name, def);
  }
  for (const [name, def] of Object.entries(plugin.vibes ?? {})) {
    registerVibe(name, def);
  }
  for (const [name, def] of Object.entries(plugin.reactivities ?? {})) {
    registerReactivity(name, def);
  }
  for (const [name, def] of Object.entries(plugin.fidelities ?? {})) {
    registerFidelity(name, def);
  }
  for (const [name, def] of Object.entries(plugin.palettes ?? {})) {
    registerPalette(name, def);
  }
  for (const preset of plugin.presets ?? []) {
    definePreset(preset);
  }
  for (const target of plugin.outputTargets ?? []) {
    defineOutputTarget(target);
  }

  plugin.setup?.();
  installedPlugins.add(plugin.name);
}

export function listPlugins(): string[] {
  return Array.from(installedPlugins).sort();
}
