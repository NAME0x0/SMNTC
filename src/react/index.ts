// ============================================================================
// SMNTC — React / React-Three-Fiber Integration
// Provides <SMNTCSurface /> component and useSMNTC() hook.
// ============================================================================
//
// NOTE: This module has peer dependencies on:
//   - react (>=18)
//   - @react-three/fiber (>=8)
//   - three (>=0.150)
//
// These are NOT bundled — consumers must install them.
// ============================================================================

export { SMNTCSurface } from './SMNTCSurface';
export { useSMNTC } from './useSMNTC';
export { useSMNTCMaterial } from './useSMNTCMaterial';
export { SMNTCMaterial } from '../material/SMNTCMaterial';

import { extend } from '@react-three/fiber';
import { SMNTCMaterial } from '../material/SMNTCMaterial';

extend({ SMNTCMaterial });
