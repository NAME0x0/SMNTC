import type { SMNTCConfig } from '../semantic/tokens';
import { compileCssTarget, type CssTargetOptions, type CssTargetResult } from './css-target';
import { exportCanvasPng, type PngExportOptions } from './static-target';
import { exportCanvasVideo, type VideoExportOptions, type VideoExportResult } from './video-target';

export interface OutputTargetResult {
  target: string;
  code?: string;
  blob?: Blob;
  mimeType?: string;
  metadata?: Record<string, unknown>;
}

export interface OutputTargetDefinition<Options = unknown, Result = OutputTargetResult> {
  name: string;
  description?: string;
  compile: (config: Partial<SMNTCConfig>, options?: Options) => Result | Promise<Result>;
}

const outputTargetRegistry = new Map<string, OutputTargetDefinition<any, any>>();

export function defineOutputTarget<Options = unknown, Result = OutputTargetResult>(
  target: OutputTargetDefinition<Options, Result>,
): Readonly<OutputTargetDefinition<Options, Result>> {
  if (!target.name.trim()) {
    throw new TypeError('[SMNTC] Output target requires a non-empty name.');
  }
  if (typeof target.compile !== 'function') {
    throw new TypeError(`[SMNTC] Output target "${target.name}" requires a compile function.`);
  }

  const frozen = Object.freeze({ ...target });
  outputTargetRegistry.set(target.name, frozen);
  return frozen;
}

export function getOutputTarget(name: string): OutputTargetDefinition | undefined {
  return outputTargetRegistry.get(name);
}

export function listOutputTargets(): string[] {
  return Array.from(outputTargetRegistry.keys()).sort();
}

export async function compileOutputTarget<Options = unknown, Result = OutputTargetResult>(
  name: string,
  config: Partial<SMNTCConfig> = {},
  options?: Options,
): Promise<Result> {
  const target = outputTargetRegistry.get(name) as OutputTargetDefinition<Options, Result> | undefined;
  if (!target) {
    throw new TypeError(`[SMNTC] Unknown output target: "${name}". Expected: ${listOutputTargets().join(', ')}`);
  }
  return target.compile(config, options);
}

defineOutputTarget<CssTargetOptions, CssTargetResult>({
  name: 'css',
  description: 'Compile semantic tokens to CSS and optional SVG filter defs.',
  compile: (config, options) => compileCssTarget(config, options),
});

defineOutputTarget<PngExportOptions & { canvas: HTMLCanvasElement | OffscreenCanvas }, OutputTargetResult>({
  name: 'static-png',
  description: 'Export an existing canvas to a PNG blob.',
  async compile(_config, options) {
    if (!options?.canvas) {
      throw new TypeError('[SMNTC] static-png output target requires a canvas option.');
    }
    const { canvas, ...pngOptions } = options;
    const blob = await exportCanvasPng(canvas, pngOptions);
    return {
      target: 'static-png',
      blob,
      mimeType: blob.type || 'image/png',
    };
  },
});

defineOutputTarget<VideoExportOptions & { canvas: HTMLCanvasElement | OffscreenCanvas }, VideoExportResult>({
  name: 'video',
  description: 'Export an existing canvas through WebCodecs or MediaRecorder.',
  async compile(_config, options) {
    if (!options?.canvas) {
      throw new TypeError('[SMNTC] video output target requires a canvas option.');
    }
    const { canvas, ...videoOptions } = options;
    return exportCanvasVideo(canvas, videoOptions);
  },
});
