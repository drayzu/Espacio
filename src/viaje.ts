import * as THREE from 'three';
import { smoothstep as ss } from './engine/math';

/**
 * One single climb. Each stretch of the script has its own unit (`m`: metres, as a power of ten) and
 * its place inside a larger one (`Nido`: where the smaller of the two sits in the larger, and how it is
 * turned). Going from one stretch to the next, the camera flies out of the small one (or into it) along
 * powers of ten, always round the place where the small one is: at every moment the small world is
 * where it really is, at its real size, and the large one is built round it.
 *
 * Nothing is ever kept in metres: only the two worlds on the screen are placed, one with respect to the
 * other, so sixty two powers of ten cost no precision.
 */
export type V3 = [number, number, number];
export interface Marco { o: THREE.Vector3; m: THREE.Matrix3; esc: number }
export interface Nido { en?: V3; gira?: V3; /** The two places are far apart for their size: see volarLejos. */ lejos?: boolean }
export interface Ojo { pos: THREE.Vector3; mira: THREE.Vector3; up: THREE.Vector3 }

const I = new THREE.Matrix3();
export const NADIE: Marco = { o: new THREE.Vector3(), m: I, esc: 1 };
export const enMarco = (d: Marco, p: THREE.Vector3 | V3) => (Array.isArray(p) ? new THREE.Vector3(...p) : p.clone()).multiplyScalar(d.esc).applyMatrix3(d.m).add(d.o);

/** The slow start and the slow end of a flight. */
export const paso = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

/**
 * Between two places that are far apart for the size of both (the Moon and the Sun, Saturn and a probe):
 * the camera draws back until it has both, goes over, and comes down (van Wijk and Nuij, 2003), so that it
 * neither starts nor arrives with a jump. alza: how far it draws back, in powers of ten.
 */
function volarLejos(dA: Marco, dB: Marco, A: Ojo, B: Ojo, w: number, r: number) {
  const a = A.pos.clone().sub(dA.o), b = B.pos.clone().sub(dB.o), w0 = a.length(), w1 = b.length(), va = dB.o.clone().sub(dA.o), L = va.length();
  const P2 = 2, r0 = -Math.asinh((w1 * w1 - w0 * w0 + P2 * P2 * L * L) / (2 * w0 * P2 * L)), r1 = -Math.asinh((w1 * w1 - w0 * w0 - P2 * P2 * L * L) / (2 * w1 * P2 * L));
  const k = paso(w), x = r0 + (r1 - r0) * k, K = (w0 * Math.cosh(r0)) / P2, u = K * (Math.tanh(x) - Math.tanh(r0)), D = (K * P2) / Math.cosh(x);
  const C = u < L / 2 ? dA.o.clone().addScaledVector(va, u / L) : dB.o.clone().addScaledVector(va, -Math.min(L, K * (Math.tanh(r1) - Math.tanh(x))) / L);
  const ua = a.divideScalar(w0), ub = b.divideScalar(w1), q0 = new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(ua, ub), ss(0.1, 0.9, w)), pos = C.clone().addScaledVector(ua.clone().applyQuaternion(q0), D);
  const ma = A.mira.clone().sub(dA.o).divideScalar(w0).applyQuaternion(q0), mb = B.mira.clone().sub(dB.o).divideScalar(w1), kk = ss(0.1, 0.9, w), mira = C.addScaledVector(ma.lerp(mb, kk), D);
  const up = A.up.clone().applyQuaternion(q0).lerp(B.up, kk).normalize(), U = Math.exp(Math.log(r) * (1 - k)); for (const d of [dA, dB]) { d.o.divideScalar(U); d.esc /= U; }
  return { dA, dB, pos: pos.divideScalar(U), mira: mira.divideScalar(U), up, k, D: D / U, alza: Math.log10(D) - Math.log10(w0) * (1 - k) - Math.log10(w1) * k };
}

/**
 * From stretch A to stretch B at moment w (0 … 1): the frames of both, the camera and the pivot, in the
 * unit they are drawn in (which goes from A's to B's), with the pivot at the origin.
 */
export function volar(mA: number, mB: number, nido: Nido | undefined, a: Ojo, b: Ojo, w: number) {
  const l = mA - mB, r = 10 ** l, k = paso(w), en = new THREE.Vector3(...(nido?.en ?? [0, 0, 0]));
  const R = nido?.gira ? new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...nido.gira))) : I;
  // Both in B's unit, with the pivot (the origin of the smaller one) at zero.
  const sale = r <= 1, dA: Marco = { o: new THREE.Vector3(), m: R.clone(), esc: r }, dB: Marco = { o: new THREE.Vector3(), m: I, esc: 1 };
  if (sale) dB.o.copy(en).negate(); else { dA.m = R.clone().transpose(); dA.o.copy(en).applyMatrix3(dA.m).multiplyScalar(-r); }
  const A: Ojo = { pos: enMarco(dA, a.pos), mira: enMarco(dA, a.mira), up: a.up.clone().applyMatrix3(dA.m) }, B: Ojo = { pos: enMarco(dB, b.pos), mira: enMarco(dB, b.mira), up: b.up.clone() };
  const DA = Math.max(A.pos.length(), 1e-30), DB = Math.max(B.pos.length(), 1e-30), D = Math.exp(Math.log(DA) * (1 - k) + Math.log(DB) * k);
  if (nido?.lejos) return volarLejos(dA, dB, A, B, w, r);
  // Round the pivot: the direction turns, the distance goes by powers.
  const ua = A.pos.clone().divideScalar(DA), ub = B.pos.clone().divideScalar(DB), q = new THREE.Quaternion().setFromUnitVectors(ua, ub), q0 = new THREE.Quaternion().slerp(q, ss(0.05, 0.95, w));
  const pos = ua.applyQuaternion(q0).multiplyScalar(D);
  // What it looks at slides from one to the other without ever leaving the screen.
  const wa = sale ? 1 - ss(0.2, 1, k) * Math.min(1, D / DB) ** 0.7 : (1 - ss(0, 0.8, k)) * Math.min(1, D / DA) ** 1.25;
  const mira = A.mira.clone().multiplyScalar(wa).addScaledVector(B.mira, 1 - wa);
  const up = A.up.clone().applyQuaternion(q0).lerp(B.up, k).normalize();
  // The unit it is all drawn in.
  const U = Math.exp(Math.log(r) * (1 - k));
  for (const d of [dA, dB]) { d.o.divideScalar(U); d.esc /= U; }
  return { dA, dB, pos: pos.divideScalar(U), mira: mira.divideScalar(U), up, k, D: D / U, alza: 0 };
}
