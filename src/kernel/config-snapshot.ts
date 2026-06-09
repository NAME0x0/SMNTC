import type { AnySourceConfig } from '../source/types';
import type { PatternConfig, SMNTCConfig } from '../semantic/tokens';

type ResolvedSMNTCConfig = Required<SMNTCConfig>;

export function clonePatternConfig(pattern: PatternConfig): PatternConfig {
  return {
    ...pattern,
    repeat: Array.isArray(pattern.repeat)
      ? ([pattern.repeat[0], pattern.repeat[1]] as [number, number])
      : pattern.repeat,
  };
}

export function cloneConfigSnapshot(config: ResolvedSMNTCConfig): ResolvedSMNTCConfig {
  return {
    ...config,
    pattern: clonePatternConfig(config.pattern),
  };
}

export function cloneSourceConfig(source: AnySourceConfig | null): AnySourceConfig | null {
  if (!source) {
    return null;
  }

  return { ...source };
}
