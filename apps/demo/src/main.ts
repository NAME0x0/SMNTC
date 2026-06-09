import { inject } from '@vercel/analytics';
import * as THREE from 'three';
import {
  INDUSTRY_PRESET_META,
  PALETTES,
  SURFACES,
  VIBES,
  SMNTCKernel,
  defineOutputTarget,
  getIndustryPreset,
  listOutputTargets,
  type Fidelity,
  type IndustryPresetName,
  type Palette,
  type PatternConfig,
  type SMNTCConfig,
  type Surface,
  type Vibe,
} from 'smntc';
import './styles.css';

// Initialize Vercel Web Analytics
inject();

type GeometryKind = 'plane' | 'sphere' | 'torus';

type DemoState = Required<Pick<
  SMNTCConfig,
  | 'surface'
  | 'vibe'
  | 'palette'
  | 'fidelity'
  | 'wireframe'
  | 'reactivity'
  | 'intensity'
  | 'speed'
  | 'glow'
  | 'grain'
  | 'chromatic'
  | 'vignette'
>> & {
  geometry: GeometryKind;
  preset: IndustryPresetName;
  pattern?: PatternConfig;
};

const paletteHex: Record<Palette, [string, string]> = {
  monochrome: ['#e0e0e0', '#ffffff'],
  ember: ['#ff6b35', '#ffaa00'],
  arctic: ['#88ccff', '#ffffff'],
  neon: ['#00ff88', '#ff00ff'],
  phantom: ['#a0a0b0', '#6060a0'],
  ocean: ['#0077b6', '#00b4d8'],
  sunset: ['#f77f00', '#d62828'],
  matrix: ['#00ff41', '#008f11'],
  vapor: ['#ff71ce', '#01cdfe'],
  gold: ['#ffd700', '#daa520'],
  infrared: ['#ff0055', '#ff6600'],
  aurora: ['#43b581', '#7289da'],
  midnight: ['#c0c0c8', '#4a6fa5'],
};

const presetGeometry: Record<IndustryPresetName, GeometryKind> = {
  'saas-professional': 'plane',
  'gaming-immersive': 'torus',
  'luxury-elegant': 'sphere',
  'wellness-organic': 'sphere',
  'fintech-secure': 'plane',
  'creative-dynamic': 'torus',
  'climate-terrain': 'plane',
  'ai-dataflow': 'torus',
};

const defaultPreset: IndustryPresetName = 'ai-dataflow';
const state: DemoState = {
  ...stateFromPreset(defaultPreset),
  geometry: presetGeometry[defaultPreset],
};

defineOutputTarget({
  name: 'demo-json',
  description: 'Serialize the current demo config as JSON.',
  compile(config) {
    return {
      target: 'demo-json',
      code: JSON.stringify(config, null, 2),
      mimeType: 'application/json',
    };
  },
});

const canvas = document.querySelector<HTMLCanvasElement>('#scene');
if (!canvas) {
  throw new Error('Missing #scene canvas.');
}

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 0.35, 4.4);

const group = new THREE.Group();
scene.add(group);

let mesh = new THREE.Mesh(createGeometry(state.geometry, state.fidelity));
group.add(mesh);

const kernel = new SMNTCKernel({
  ...kernelConfigFromState(),
  camera,
  domElement: canvas,
});
kernel.apply(mesh, camera, canvas);
kernel.start();

const fpsOutput = document.querySelector<HTMLOutputElement>('#fps');
const configPreview = document.querySelector<HTMLPreElement>('#configPreview');

mountPresetControls();
mountButtons('surfaceControls', [...SURFACES] as Surface[], state.surface, (value) => {
  state.surface = value;
  kernel.setSurface(value);
  renderConfig();
});
mountButtons('vibeControls', [...VIBES] as Vibe[], state.vibe, (value) => {
  state.vibe = value;
  kernel.setVibe(value);
  renderConfig();
});
mountPaletteControls();
mountGeometryControls();
mountRange('intensity', (value) => {
  state.intensity = value;
  kernel.setIntensity(value);
});
mountRange('speed', (value) => {
  state.speed = value;
  kernel.setSpeed(value);
});
mountRange('glow', (value) => {
  state.glow = value;
  kernel.setGlow(value);
});
mountRange('grain', (value) => {
  state.grain = value;
  kernel.setGrain(value);
});
mountRange('chromatic', (value) => {
  state.chromatic = value;
  kernel.setChromatic(value);
});
mountRange('vignette', (value) => {
  state.vignette = value;
  kernel.setVignette(value);
});

syncControls();
renderConfig();
resize();

let lastFrame = performance.now();
let fpsAccumulator = 0;
let fpsFrames = 0;

function animate(now: number): void {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;

  group.rotation.z += dt * 0.08;
  group.rotation.x = -0.18 + Math.sin(now * 0.00018) * 0.06;
  kernel.update();
  renderer.render(scene, camera);

  fpsAccumulator += dt;
  fpsFrames += 1;
  if (fpsAccumulator >= 0.5 && fpsOutput) {
    fpsOutput.value = `${Math.round(fpsFrames / fpsAccumulator)} fps`;
    fpsAccumulator = 0;
    fpsFrames = 0;
  }
}

requestAnimationFrame(animate);
window.addEventListener('resize', resize, { passive: true });

function stateFromPreset(presetName: IndustryPresetName): Omit<DemoState, 'geometry'> {
  const preset = getIndustryPreset(presetName);
  return {
    preset: presetName,
    surface: preset.surface ?? 'topographic',
    vibe: preset.vibe ?? 'calm',
    palette: preset.palette ?? 'monochrome',
    fidelity: preset.fidelity ?? 'medium',
    wireframe: preset.wireframe ?? true,
    reactivity: preset.reactivity ?? 'static',
    intensity: preset.intensity ?? 1,
    speed: preset.speed ?? 1,
    glow: preset.glow ?? 0,
    grain: preset.grain ?? 0,
    chromatic: preset.chromatic ?? 0,
    vignette: preset.vignette ?? 0,
    pattern: preset.pattern,
  };
}

function kernelConfigFromState(): SMNTCConfig {
  return {
    surface: state.surface,
    vibe: state.vibe,
    palette: state.palette,
    fidelity: state.fidelity,
    wireframe: state.wireframe,
    reactivity: state.reactivity,
    intensity: state.intensity,
    speed: state.speed,
    glow: state.glow,
    grain: state.grain,
    chromatic: state.chromatic,
    vignette: state.vignette,
    pattern: state.pattern,
  };
}

function applyPreset(presetName: IndustryPresetName): void {
  Object.assign(state, stateFromPreset(presetName));
  replaceGeometry(presetGeometry[presetName], false);
  kernel.configure(kernelConfigFromState());
  syncControls();
  renderConfig();
}

function createGeometry(kind: GeometryKind, fidelity: Fidelity): THREE.BufferGeometry {
  const segments = fidelity === 'ultra' ? 256 : fidelity === 'high' ? 192 : fidelity === 'medium' ? 128 : 64;
  if (kind === 'sphere') {
    return new THREE.IcosahedronGeometry(1.35, 96);
  }
  if (kind === 'torus') {
    return new THREE.TorusGeometry(1.25, 0.34, 96, segments);
  }
  return new THREE.PlaneGeometry(3.4, 3.4, segments, segments);
}

function replaceGeometry(kind: GeometryKind, shouldRenderConfig = true): void {
  state.geometry = kind;
  const nextGeometry = createGeometry(kind, state.fidelity);
  const oldGeometry = mesh.geometry;
  mesh.geometry = nextGeometry;
  oldGeometry.dispose();
  kernel.refreshGeometry(nextGeometry);
  if (shouldRenderConfig) {
    renderConfig();
  }
}

function resize(): void {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function mountPresetControls(): void {
  const root = document.getElementById('presetControls');
  if (!root) return;

  root.replaceChildren(...INDUSTRY_PRESET_META.map((preset) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = preset.label;
    button.dataset.value = preset.name;
    button.title = preset.intent;
    button.addEventListener('click', () => applyPreset(preset.name));
    return button;
  }));
}

function mountButtons<T extends string>(
  id: string,
  values: T[],
  selected: T,
  onChange: (value: T) => void,
): void {
  const root = document.getElementById(id);
  if (!root) return;

  root.replaceChildren(...values.map((value) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = value;
    button.dataset.value = value;
    button.className = value === selected ? 'is-active' : '';
    button.addEventListener('click', () => {
      setActiveButton(root, value);
      onChange(value);
    });
    return button;
  }));
}

function mountPaletteControls(): void {
  const root = document.getElementById('paletteControls');
  if (!root) return;

  root.replaceChildren(...([...PALETTES] as Palette[]).map((palette) => {
    const button = document.createElement('button');
    const [primary, accent] = paletteHex[palette];
    button.type = 'button';
    button.className = palette === state.palette ? 'swatch is-active' : 'swatch';
    button.dataset.value = palette;
    button.style.setProperty('--swatch-a', primary);
    button.style.setProperty('--swatch-b', accent);
    button.setAttribute('aria-label', palette);
    button.title = palette;
    button.addEventListener('click', () => {
      setActiveButton(root, palette);
      state.palette = palette;
      kernel.setPalette(palette);
      renderConfig();
    });
    return button;
  }));
}

function mountGeometryControls(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-geometry]').forEach((button) => {
    button.addEventListener('click', () => {
      setActiveGeometry(button.dataset.geometry as GeometryKind);
      replaceGeometry(button.dataset.geometry as GeometryKind);
    });
  });
}

function mountRange(id: keyof DemoState & string, onChange: (value: number) => void): void {
  const input = document.getElementById(id) as HTMLInputElement | null;
  input?.addEventListener('input', () => {
    const value = Number(input.value);
    if (Number.isFinite(value)) {
      onChange(value);
      renderConfig();
    }
  });
}

function syncControls(): void {
  setActiveButton(document.getElementById('presetControls'), state.preset);
  setActiveButton(document.getElementById('surfaceControls'), state.surface);
  setActiveButton(document.getElementById('vibeControls'), state.vibe);
  setActiveButton(document.getElementById('paletteControls'), state.palette);
  setActiveGeometry(state.geometry);
  syncRange('intensity', state.intensity);
  syncRange('speed', state.speed);
  syncRange('glow', state.glow);
  syncRange('grain', state.grain);
  syncRange('chromatic', state.chromatic);
  syncRange('vignette', state.vignette);
}

function setActiveButton(root: Element | null, value: string): void {
  root?.querySelectorAll<HTMLButtonElement>('button').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.value === value);
  });
}

function setActiveGeometry(value: GeometryKind): void {
  document.querySelectorAll<HTMLButtonElement>('[data-geometry]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.geometry === value);
  });
}

function syncRange(id: string, value: number): void {
  const input = document.getElementById(id) as HTMLInputElement | null;
  if (input) {
    input.value = String(value);
  }
}

function renderConfig(): void {
  renderer.setClearColor(kernel.getBackgroundColor(), 1);
  if (!configPreview) return;

  const meta = INDUSTRY_PRESET_META.find((preset) => preset.name === state.preset);
  configPreview.textContent = JSON.stringify({
    preset: meta?.label ?? state.preset,
    intent: meta?.intent,
    outputTargets: listOutputTargets(),
    config: {
      ...kernelConfigFromState(),
      geometry: state.geometry,
    },
  }, null, 2);
}
