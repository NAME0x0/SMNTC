import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AdditiveBlending,
  BufferGeometry,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  Texture,
} from 'three';

const inputProxyMock = vi.hoisted(() => {
  const instances: Array<{ dispose: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> }> = [];
  const ctor = vi.fn();

  class InputProxyMock {
    dispose = vi.fn();
    update = vi.fn();

    constructor(...args: unknown[]) {
      ctor(...args);
      instances.push(this);
    }
  }

  return { ctor, instances, InputProxyMock };
});

vi.mock('../reactivity/input-proxy', () => ({
  InputProxy: inputProxyMock.InputProxyMock,
}));

import { SMNTCKernel } from './SMNTCKernel';
import { UBER_VERTEX_SHADER } from './shaders/uber.vert';
import { SMNTCMaterial } from '../material/SMNTCMaterial';

describe('Runtime correctness regressions', () => {
  beforeEach(() => {
    inputProxyMock.instances.length = 0;
    inputProxyMock.ctor.mockClear();
  });

  it('starts the kernel clock when update() is called in manual mode', () => {
    const kernel = new SMNTCKernel();
    const clock = (kernel as any).clock;
    clock.stop();
    expect(clock.running).toBe(false);

    kernel.update();
    expect(clock.running).toBe(true);

    kernel.dispose();
  });

  it('disposes prior InputProxy when kernel.apply() is called again', () => {
    const kernel = new SMNTCKernel({ reactivity: 'magnetic' });
    const camera = {} as any;
    const domElement = {} as HTMLElement;
    const meshA = new Mesh(new BufferGeometry(), new MeshBasicMaterial());
    const meshB = new Mesh(new BufferGeometry(), new MeshBasicMaterial());

    kernel.apply(meshA, camera, domElement);
    expect(inputProxyMock.ctor).toHaveBeenCalledTimes(1);
    const firstProxy = inputProxyMock.instances[0];

    kernel.apply(meshB, camera, domElement);
    expect(firstProxy.dispose).toHaveBeenCalledTimes(1);
    expect(inputProxyMock.ctor).toHaveBeenCalledTimes(2);

    kernel.dispose();
  });

  it('disposes prior InputProxy when material.attachMesh() is called again', () => {
    const material = new SMNTCMaterial({ reactivity: 'magnetic' });
    const camera = {} as any;
    const domElement = {} as HTMLElement;
    const meshA = new Mesh(new BufferGeometry(), material);
    const meshB = new Mesh(new BufferGeometry(), material);

    material.attachMesh(meshA, camera, domElement);
    expect(inputProxyMock.ctor).toHaveBeenCalledTimes(1);
    const firstProxy = inputProxyMock.instances[0];

    material.attachMesh(meshB, camera, domElement);
    expect(firstProxy.dispose).toHaveBeenCalledTimes(1);
    expect(inputProxyMock.ctor).toHaveBeenCalledTimes(2);

    material.dispose();
  });

  it('uses world-space reactivity and safe shockwave falloff math in shader', () => {
    expect(UBER_VERTEX_SHADER).toContain('vec3 worldPos = (modelMatrix * vec4(pos, 1.0)).xyz;');
    expect(UBER_VERTEX_SHADER).toContain('disp += reactivityOffset(worldPos);');
    expect(UBER_VERTEX_SHADER).toContain('abs(dist - shockRadius)');
    expect(UBER_VERTEX_SHADER).not.toContain('smoothstep(shockRadius + 1.0, shockRadius, dist)');
  });

  it('keeps kernel resolved constants current after semantic changes', () => {
    const kernel = new SMNTCKernel({ palette: 'monochrome' });
    const initial = kernel.getBackgroundColor().getHex();

    kernel.setPalette('arctic');
    expect(kernel.getBackgroundColor().getHex()).not.toBe(initial);

    kernel.configure({ palette: 'ember' });
    expect(kernel.getBackgroundColor().getHex()).not.toBe(initial);

    kernel.dispose();
  });

  it('keeps material resolved constants current after semantic changes', () => {
    const material = new SMNTCMaterial({ palette: 'monochrome' });
    const initial = material.getBackgroundColor().getHex();

    material.setPalette('arctic');
    expect(material.getBackgroundColor().getHex()).not.toBe(initial);

    material.configure({ palette: 'ember' });
    expect(material.getBackgroundColor().getHex()).not.toBe(initial);

    material.dispose();
  });

  it('updates kernel material render state when wireframe changes', () => {
    const kernel = new SMNTCKernel({ wireframe: true });
    const material = kernel.getMaterial();

    expect(material.depthWrite).toBe(false);
    expect(material.blending).toBe(AdditiveBlending);

    kernel.configure({ wireframe: false });
    expect(material.depthWrite).toBe(true);
    expect(material.blending).toBe(NormalBlending);

    kernel.setLayers([{ opacity: 1, animation: { wireframe: true } }]);
    expect(material.depthWrite).toBe(false);
    expect(material.blending).toBe(AdditiveBlending);

    kernel.dispose();
  });

  it('updates SMNTCMaterial render state when wireframe changes', () => {
    const material = new SMNTCMaterial({ wireframe: true });

    expect(material.depthWrite).toBe(false);
    expect(material.blending).toBe(AdditiveBlending);

    material.configure({ wireframe: false });
    expect(material.depthWrite).toBe(true);
    expect(material.blending).toBe(NormalBlending);

    material.setLayers([{ opacity: 1, animation: { wireframe: true } }]);
    expect(material.depthWrite).toBe(false);
    expect(material.blending).toBe(AdditiveBlending);

    material.dispose();
  });

  it('returns immutable kernel config snapshots for nested pattern data', () => {
    const kernel = new SMNTCKernel({
      pattern: {
        type: 'dots',
        repeat: [2, 3],
      },
    });

    const snapshot = kernel.getConfig() as any;
    snapshot.pattern.type = 'grid';
    snapshot.pattern.repeat[0] = 99;

    expect(kernel.getConfig().pattern.type).toBe('dots');
    expect(kernel.getConfig().pattern.repeat).toEqual([2, 3]);

    kernel.dispose();
  });

  it('returns immutable material config snapshots for nested pattern data', () => {
    const material = new SMNTCMaterial({
      pattern: {
        type: 'dots',
        repeat: [2, 3],
      },
    });

    const snapshot = material.getConfig() as any;
    snapshot.pattern.type = 'grid';
    snapshot.pattern.repeat[0] = 99;

    expect(material.getConfig().pattern.type).toBe('dots');
    expect(material.getConfig().pattern.repeat).toEqual([2, 3]);

    material.dispose();
  });

  it('returns immutable source config snapshots without cloning Three-owned refs', async () => {
    const geometry = new BufferGeometry();
    const maskTexture = new Texture();
    const kernel = new SMNTCKernel({
      source: {
        type: 'geometry',
        geometry,
        maskTexture,
        maskInvert: true,
      },
    });

    await kernel.whenSourceReady();

    const snapshot = kernel.getSourceConfig() as any;
    expect(snapshot.geometry).toBe(geometry);
    expect(snapshot.maskTexture).toBe(maskTexture);

    snapshot.maskInvert = false;
    expect(kernel.getSourceConfig()?.maskInvert).toBe(true);

    kernel.dispose();
  });
});
