import * as THREE from 'three';
import {
  PALETTES,
  SURFACES,
  VIBES,
  SMNTCKernel,
  getPreset,
  defineOutputTarget,
  listOutputTargets,
  type Fidelity,
  type Palette,
  type SMNTCConfig,
  type Surface,
  type Vibe,
} from 'smntc';
import './styles.css';

type GeometryKind = 'plane' | 'sphere' | 'torus';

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

const state: Required<Pick<
  SMNTCConfig,
  'surface' | 'vibe' | 'palette' | 'fidelity' | 'wireframe' | 'reactivity' | 'intensity' | 'speed' | 'glow' | 'grain'
>> & { geometry: GeometryKind } = {
  surface: 'fluid',
  vibe: 'calm',
  palette: 'arctic',
  fidelity: 'medium',
  wireframe: true,
  reactivity: 'magnetic',
  intensity: 1,
  speed: 1,
  glow: 0.4,
  grain: 0.08,
  geometry: 'plane',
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
  ...state,
  pattern: {
    type: 'hexagon',
    scale: 8,
    weight: 0.16,
    opacity: 0.24,
    blend: 'screen',
    animate: true,
  },
  camera,
  domElement: canvas,
});
kernel.apply(mesh, camera, canvas);
kernel.start();

const fpsOutput = document.querySelector<HTMLOutputElement>('#fps');
const configPreview = document.querySelector<HTMLPreElement>('#configPreview');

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

function replaceGeometry(kind: GeometryKind): void {
  state.geometry = kind;
  const nextGeometry = createGeometry(kind, state.fidelity);
  const oldGeometry = mesh.geometry;
  mesh.geometry = nextGeometry;
  oldGeometry.dispose();
  kernel.refreshGeometry(nextGeometry);
  renderConfig();
}

function resize(): void {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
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
      root.querySelectorAll('button').forEach((node) => node.classList.remove('is-active'));
      button.classList.add('is-active');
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
    button.style.setProperty('--swatch-a', primary);
    button.style.setProperty('--swatch-b', accent);
    button.setAttribute('aria-label', palette);
    button.title = palette;
    button.addEventListener('click', () => {
      root.querySelectorAll('button').forEach((node) => node.classList.remove('is-active'));
      button.classList.add('is-active');
      state.palette = palette;
      kernel.setPalette(palette);
      renderConfig();
    });
    return button;
  }));
}

function mountGeometryControls(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-geometry]').forEach((button) => {
    if (button.dataset.geometry === state.geometry) {
      button.classList.add('is-active');
    }
    button.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-geometry]').forEach((node) => node.classList.remove('is-active'));
      button.classList.add('is-active');
      replaceGeometry(button.dataset.geometry as GeometryKind);
    });
  });
}

function mountRange(id: string, onChange: (value: number) => void): void {
  const input = document.getElementById(id) as HTMLInputElement | null;
  input?.addEventListener('input', () => {
    const value = Number(input.value);
    if (Number.isFinite(value)) {
      onChange(value);
      renderConfig();
    }
  });
}

function renderConfig(): void {
  if (!configPreview) return;
  const preset = getPreset('saas');
  const outputTargets = listOutputTargets().join(', ');
  configPreview.textContent = JSON.stringify({
    preset: preset?.name ?? 'custom',
    outputTargets,
    config: {
      surface: state.surface,
      vibe: state.vibe,
      palette: state.palette,
      reactivity: state.reactivity,
      geometry: state.geometry,
      intensity: state.intensity,
      speed: state.speed,
      glow: state.glow,
      grain: state.grain,
    },
  }, null, 2);
}
