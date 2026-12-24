import * as THREE from 'three';
import type { V3 } from '../viaje';

/** Light by scale: g(l, [l, light] …), smoothly by powers. */
export const g = (l: number, ...k: [number, number][]) => { let i = 0; while (i < k.length - 2 && l > k[i + 1][0]) i++; const x = Math.min(1, Math.max(0, (l - k[i][0]) / (k[i + 1][0] - k[i][0]))); return Math.exp(Math.log(k[i][1]) * (1 - x) + Math.log(k[i + 1][1]) * x); };
export const giro = (x: number, y: number, z: number) => new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, z)));
/** A turn whose own axes are these. */
export const base = (x: V3, y: V3, z: V3) => new THREE.Matrix3().set(x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]);
export const v3 = (a: V3) => new THREE.Vector3(...a);
export const por = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
