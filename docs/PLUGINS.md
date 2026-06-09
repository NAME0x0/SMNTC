# SMNTC Plugins

SMNTC plugins register runtime extensions without forking the engine. A plugin can add semantic tokens, curated presets, shader-backed surface displacement, and output targets.

## Install A Plugin

```ts
import { definePlugin, usePlugin } from 'smntc';

const brandPlugin = definePlugin({
  name: 'brand-surfaces',
  palettes: {
    graphite: {
      primary: [0.78, 0.82, 0.9],
      accent: [0.14, 0.78, 0.92],
      background: [0.02, 0.025, 0.035],
    },
  },
});

usePlugin(brandPlugin);
```

`usePlugin()` is idempotent by plugin name. Calling it twice will not register duplicate tokens or output targets.

## Shader-Backed Surfaces

Surface plugins can provide a GLSL displacement chunk. The chunk is compiled into the vertex shader only when that surface is active.

```ts
import { definePlugin, usePlugin, SMNTCKernel } from 'smntc';

usePlugin(definePlugin({
  name: 'ripple-surfaces',
  surfaces: {
    ripple: {
      mode: 40,
      noiseScale: 1.4,
      uniforms: {
        uRippleGain: 0.85,
      },
      shaderChunk: `
        float rings = sin(length(pos.xy) * 10.0 - t * 2.0);
        return rings * uAmplitude * uIntensity * uRippleGain;
      `,
    },
  },
}));

const kernel = new SMNTCKernel({ surface: 'ripple' as any });
```

Shader chunks receive:

| Name | Type | Meaning |
|---|---|---|
| `pos` | `vec3` | Rotated local vertex position |
| `t` | `float` | Time multiplied by semantic speed |
| `uAmplitude` | `float` | Resolved vibe amplitude |
| `uIntensity` | `float` | User intensity multiplier |
| `uNoiseScale` | `float` | Surface noise scale |

Chunks can either be an expression, a block containing `return`, or a complete `float smntcCustomSurfaceDisplacement(vec3 pos, float t)` function.

## Uniform Rules

Custom uniforms are numeric floats only. Names must be valid GLSL identifiers:

```ts
uniforms: {
  uRippleGain: 0.85,
  uFoldSharpness: 2.0,
}
```

Invalid names, empty shader chunks, and non-finite numeric values fail at registration time.

## Presets

Plugins can bundle presets for higher-level workflows:

```ts
usePlugin(definePlugin({
  name: 'product-presets',
  presets: [{
    name: 'launch-hero',
    defaults: {
      surface: 'fluid',
      vibe: 'cinematic',
      palette: 'aurora',
      glow: 0.8,
      pattern: { type: 'waves', scale: 7, opacity: 0.22 },
    },
    allowedSurfaces: ['fluid', 'wave', 'plasma'],
  }],
}));
```

Use `applyPreset(preset, overrides)` to merge a preset with caller-provided config while enforcing allow-lists.

## Output Targets

Output targets compile SMNTC config into artifacts such as CSS, JSON, design tokens, or renderer-specific snippets.

```ts
import { defineOutputTarget, compileOutputTarget } from 'smntc';

defineOutputTarget({
  name: 'tokens-json',
  description: 'Serialize config for design handoff.',
  compile(config) {
    return {
      target: 'tokens-json',
      mimeType: 'application/json',
      code: JSON.stringify(config, null, 2),
    };
  },
});

const artifact = await compileOutputTarget('tokens-json', {
  surface: 'topographic',
  vibe: 'stable',
});
```

Built-in targets include `css`, `static-png`, and `video`.

## Packaging Guidance

For npm packages:

- Declare `smntc` as a peer dependency.
- Keep plugin setup side-effect free until `usePlugin()` is called.
- Export a ready-made plugin object and a named `install()` helper for consumers who prefer explicit setup.
- Use unique token names or a namespace prefix to avoid collisions.

```ts
export const myPlugin = definePlugin({ name: 'acme-smntc', palettes: {} });
export function installSMNTCPlugin() {
  usePlugin(myPlugin);
}
```
