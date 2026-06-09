import type { IUniform } from 'three';
import type { LayerConfig, SMNTCConfig } from '../semantic/tokens';
import { getSurfaceRegistry } from '../semantic/registry';
import { UBER_VERTEX_SHADER } from './shaders/uber.vert';

const CUSTOM_UNIFORMS_MARKER = '// __SMNTC_CUSTOM_SURFACE_UNIFORMS__';
const CUSTOM_CHUNK_MARKER = '// __SMNTC_CUSTOM_SURFACE_CHUNK__';
const CUSTOM_BRANCH_MARKER = '// __SMNTC_CUSTOM_SURFACE_BRANCH__';

export interface CustomSurfaceShaderBinding {
  key: string;
  vertexShader: string;
  uniforms: Record<string, IUniform<number>>;
}

export function buildCustomSurfaceShaderBinding(
  config: Partial<SMNTCConfig>,
  layers: readonly LayerConfig[] = [],
): CustomSurfaceShaderBinding {
  const surfaceName = resolveActiveSurfaceName(config, layers);
  const definition = surfaceName ? getSurfaceRegistry().get(surfaceName) : undefined;

  if (!definition?.shaderChunk) {
    return {
      key: 'builtin',
      vertexShader: UBER_VERTEX_SHADER,
      uniforms: {},
    };
  }

  const uniformDeclarations = Object.keys(definition.uniforms ?? {})
    .map((name) => `uniform float ${name};`)
    .join('\n');
  const customFunction = normalizeShaderChunk(definition.shaderChunk);
  const customBranch = `if (abs(uSurfaceMode - ${formatGlslNumber(definition.mode)}) < 0.5) return smntcCustomSurfaceDisplacement(rotPos, t);`;

  return {
    key: `surface:${surfaceName}:${definition.mode}:${hashString(definition.shaderChunk)}:${Object.keys(definition.uniforms ?? {}).join(',')}`,
    vertexShader: UBER_VERTEX_SHADER
      .replace(CUSTOM_UNIFORMS_MARKER, uniformDeclarations)
      .replace(CUSTOM_CHUNK_MARKER, customFunction)
      .replace(CUSTOM_BRANCH_MARKER, customBranch),
    uniforms: Object.fromEntries(
      Object.entries(definition.uniforms ?? {}).map(([name, value]) => [name, { value }]),
    ),
  };
}

function resolveActiveSurfaceName(
  config: Partial<SMNTCConfig>,
  layers: readonly LayerConfig[],
): string | undefined {
  let surface = config.surface as string | undefined;

  for (const layer of layers) {
    if (!layer || layer.enabled === false) {
      continue;
    }

    if ((layer.opacity ?? 1) < 0.5) {
      continue;
    }

    if (layer.animation?.surface) {
      surface = layer.animation.surface as string;
    }
  }

  return surface;
}

function normalizeShaderChunk(chunk: string): string {
  const trimmed = chunk.trim();
  if (/float\s+smntcCustomSurfaceDisplacement\s*\(/.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.includes('return ')) {
    return `float smntcCustomSurfaceDisplacement(vec3 pos, float t) {\n${trimmed}\n}`;
  }

  return `float smntcCustomSurfaceDisplacement(vec3 pos, float t) {\n  return ${trimmed};\n}`;
}

function formatGlslNumber(value: number): string {
  return Number.isInteger(value) ? `${value}.0` : String(value);
}

function hashString(value: string): string {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}
