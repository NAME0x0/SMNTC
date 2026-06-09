// ============================================================================
// SMNTC — useSMNTCMaterial React Hook
// Creates and manages an SMNTCMaterial instance in R3F.
// ============================================================================

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { SMNTCMaterial } from '../material/SMNTCMaterial';
import type { SMNTCMaterialOptions } from '../material/SMNTCMaterial';
import type { Mesh } from 'three';

type RefObject<T> = { current: T | null };

export function useSMNTCMaterial(
  options: SMNTCMaterialOptions = {},
  meshRef?: RefObject<Mesh>,
): SMNTCMaterial {
  const { camera, gl } = useThree();
  const materialRef: RefObject<SMNTCMaterial> = useRef(null);

  if (!materialRef.current) {
    materialRef.current = new SMNTCMaterial({
      ...options,
      camera,
      domElement: gl.domElement,
    });
  }

  useEffect(() => {
    if (meshRef?.current) {
      materialRef.current?.attachMesh(meshRef.current, camera, gl.domElement);
    }
  }, [meshRef?.current]);

  useEffect(() => {
    materialRef.current?.configure(options);
  }, [
    options.surface,
    options.vibe,
    options.reactivity,
    options.fidelity,
    options.palette,
    options.wireframe,
    options.intensity,
    options.speed,
    options.contourLines,
  ]);

  useFrame((_state: any, delta: number) => {
    materialRef.current?.update(delta);
  });

  useEffect(() => {
    return () => {
      materialRef.current?.dispose();
      materialRef.current = null;
    };
  }, []);

  return materialRef.current;
}
