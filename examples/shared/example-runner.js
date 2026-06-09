import * as THREE from 'three';
import { SMNTCKernel } from '../../dist/index.mjs';

const canvas = document.querySelector('#scene');
const root = document.documentElement;

const config = {
  surface: root.dataset.surface || 'fluid',
  vibe: root.dataset.vibe || 'calm',
  palette: root.dataset.palette || 'arctic',
  reactivity: root.dataset.reactivity || 'magnetic',
  fidelity: root.dataset.fidelity || 'medium',
  wireframe: root.dataset.wireframe !== 'false',
  intensity: Number(root.dataset.intensity || 1),
  speed: Number(root.dataset.speed || 1),
  glow: Number(root.dataset.glow || 0.3),
  grain: Number(root.dataset.grain || 0.04),
  chromatic: Number(root.dataset.chromatic || 0),
};

const geometryKind = root.dataset.geometry || 'plane';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 0.25, 4.3);

const mesh = new THREE.Mesh(createGeometry(geometryKind, config.fidelity));
scene.add(mesh);

const kernel = new SMNTCKernel({
  ...config,
  pattern: {
    type: root.dataset.pattern || 'none',
    scale: Number(root.dataset.patternScale || 8),
    weight: 0.18,
    opacity: Number(root.dataset.patternOpacity || 0.24),
    blend: 'screen',
    animate: true,
  },
  camera,
  domElement: canvas,
});
kernel.apply(mesh, camera, canvas);
kernel.start();

const preview = document.querySelector('#config');
if (preview) {
  preview.textContent = JSON.stringify(config, null, 2);
}

document.querySelectorAll('[data-vibe]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-vibe]').forEach((node) => node.classList.remove('is-active'));
    button.classList.add('is-active');
    config.vibe = button.dataset.vibe;
    kernel.setVibe(config.vibe);
    if (preview) preview.textContent = JSON.stringify(config, null, 2);
  });
});

function createGeometry(kind, fidelity) {
  const segments = fidelity === 'high' ? 192 : fidelity === 'ultra' ? 256 : 128;
  if (kind === 'sphere') {
    return new THREE.IcosahedronGeometry(1.35, 96);
  }
  if (kind === 'torus') {
    return new THREE.TorusGeometry(1.18, 0.34, 96, segments);
  }
  return new THREE.PlaneGeometry(3.5, 3.5, segments, segments);
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function frame() {
  requestAnimationFrame(frame);
  mesh.rotation.z += 0.0014;
  mesh.rotation.x = geometryKind === 'plane' ? -0.22 : mesh.rotation.x + 0.0008;
  kernel.update();
  renderer.render(scene, camera);
}

window.addEventListener('resize', resize, { passive: true });
resize();
frame();
