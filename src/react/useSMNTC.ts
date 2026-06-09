// ============================================================================
// SMNTC — useSMNTC React Hook
// Creates and manages an SMNTCKernel instance within a React lifecycle.
// ============================================================================

import { useEffect, useRef } from 'react';
import { SMNTCKernel } from '../kernel/SMNTCKernel';
import type { SMNTCKernelOptions } from '../kernel/SMNTCKernel';
import type { SMNTCConfig } from '../semantic/tokens';

/**
 * Creates and manages an SMNTCKernel instance.
 * Automatically disposes on unmount.
 *
 * Usage:
 * ```tsx
 * function MyScene() {
 *   const meshRef = useRef<THREE.Mesh>(null);
 *   const kernel = useSMNTC({ surface: 'fluid', vibe: 'calm' });
 *
 *   useEffect(() => {
 *     if (meshRef.current) kernel.apply(meshRef.current);
 *   }, []);
 *
 *   useFrame(() => kernel.update());
 *
 *   return <mesh ref={meshRef}><icosahedronGeometry args={[1, 64]} /></mesh>;
 * }
 * ```
 */
export function useSMNTC(options: SMNTCKernelOptions = {}): SMNTCKernel {
  const kernelRef = useRef<SMNTCKernel | null>(null);

  if (!kernelRef.current) {
    kernelRef.current = new SMNTCKernel(options);
  }

  // Dispose on unmount
  useEffect(() => {
    return () => {
      kernelRef.current?.dispose();
      kernelRef.current = null;
    };
  }, []);

  return kernelRef.current;
}

/**
 * Reactively update kernel config when props change.
 */
export function useSMNTCConfig(
  kernel: SMNTCKernel | null,
  config: Partial<SMNTCConfig>,
): void {
  useEffect(() => {
    if (kernel) {
      kernel.configure(config);
    }
  }, [
    kernel,
    config.surface,
    config.vibe,
    config.reactivity,
    config.fidelity,
    config.palette,
    config.wireframe,
    config.intensity,
    config.speed,
    config.contourLines,
  ]);
}
