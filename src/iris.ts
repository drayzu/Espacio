import { CIERRES } from './cierres';

/** The iris of the camera: it closes when the flight goes through something too bright, so that one sees its shape and not a white screen. The table is measured (tools/iris.mjs). */
export function iris(P: number) {
  let a = 0, z = CIERRES.length; while (a < z) { const m = (a + z) >> 1; if (CIERRES[m][0] <= P) a = m + 1; else z = m; }
  const A = CIERRES[a - 1], B = CIERRES[a]; if (!A || !B) return 1; const k = (P - A[0]) / (B[0] - A[0]);
  return Math.exp(Math.log(A[1]) * (1 - k) + Math.log(B[1]) * k);
}
