import * as THREE from 'three';
import { COMUN } from './glsl';

/**
 * Everything is light, added on black: grains (points), threads (thin straight ribbons) and glyphs (one
 * point that is a whole leaf, or a whole tree). A little black geometry hides what is behind a solid
 * thing. All sizes are the world's; the lens blurs what is out of focus; what is smaller than a pixel
 * gives less light, so nothing burns when a world shrinks to a dot.
 */
export type Tipo = 'granos' | 'hilos' | 'hojas' | 'arboles' | 'lumbres' | 'negro';
/** How a part of a world is drawn: `mueve` is GLSL (see each kind) with uT, uV, uW, uQ at hand. */
export interface Parte {
  tipo: Tipo; mueve?: string; /** GLSL functions it needs. */ antes?: string;
  /** It is hidden by the black geometry. */
  tapado?: boolean;
  /** Many grains on one spot as seen from afar: fade them as they get smaller than a pixel. */
  fina?: boolean;
  /** The image it takes its colour from (GLSL can use tMapa in `mueve`). */
  mapa?: string;
  /** Glyphs: the colour of one when it is too far to be seen. */
  lejos?: [number, number, number];
  /** Lights: only when far; one that comes too near goes out. */
  lejana?: boolean;
  /** Threads: how much the light runs along them (0: still). */
  pulso?: number;
}
export type Datos = Record<string, ArrayBufferView>;
export interface Capa { obj: THREE.Object3D; u: Record<string, THREE.IUniform>; soltar: () => void }

export const U = { uT: { value: 0 }, uPx: { value: 1000 }, uH: { value: 900 }, uFoco: { value: 1 }, uAp: { value: 0 }, uD: { value: 1 } };
const suma = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, toneMapped: false } as const;
const CAB = /* glsl */ `
  uniform float uT, uPx, uH, uFoco, uAp, uD, uEsc, uA, uV, uW, uPulso; uniform vec4 uQ; uniform vec3 uTinte; uniform sampler2D tMapa;
  ${COMUN}
  float coc(float d) { return uAp * uH * abs(d - uFoco) / max(d, 1e-9); }
  vec4 deMapa(vec3 n) { return textureLod(tMapa, vec2(atan(-n.z, n.x) / TAU + 0.5, asin(clamp(n.y, -1.0, 1.0)) / PI + 0.5), 0.0); }
`;
const NADIE = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); NADIE.needsUpdate = true;
const FUERA = 'gl_Position = vec4(2.0, 2.0, 2.0, 1.0);';

export function crearCapa(d: Datos, o: Parte, tex?: THREE.IUniform): Capa {
  const u: Record<string, THREE.IUniform> = { ...U, uEsc: { value: 1 }, uA: { value: 1 }, uV: { value: 0 }, uW: { value: 0 }, uQ: { value: new THREE.Vector4() }, uTinte: { value: new THREE.Vector3(1, 1, 1) }, uPulso: { value: o.pulso ?? 0 }, tMapa: tex ?? { value: NADIE } };
  const at = (k: string, n: number, norm = false) => { const a = new THREE.BufferAttribute(d[k] as Float32Array, n, norm); a.onUpload(function (this: THREE.BufferAttribute) { (this as { array: unknown }).array = null; }); return a; }, mueve = o.tipo === 'hilos' ? (o.mueve ?? '') : `{ ${o.mueve ?? ''} }`;
  const mat = (vertexShader: string, fragmentShader: string) => new THREE.ShaderMaterial({ uniforms: u, ...suma, depthTest: !!o.tapado, side: THREE.DoubleSide, vertexShader, fragmentShader });
  const fin = (obj: THREE.Points | THREE.Mesh): Capa => { obj.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); obj.frustumCulled = false; obj.matrixAutoUpdate = false; obj.visible = false; return { obj, u, soltar: () => { obj.geometry.dispose(); (obj.material as THREE.Material).dispose(); obj.removeFromParent(); } }; };

  if (o.tipo === 'negro') {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', at('p', 3)); if (d.i) g.setIndex(new THREE.BufferAttribute(d.i as Uint32Array, 1));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, colorWrite: false, side: THREE.DoubleSide, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: '/* It comes and goes grain by grain. */ uniform float uA; void main() { if (uA < 0.999 && fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) > uA) discard; gl_FragColor = vec4(0.0); }' })); m.renderOrder = -20; return fin(m);
  }
  if (o.tipo === 'lumbres') {
    // A few big soft lights: p; c: colour, light; s: (radius, hash, order, rays).
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const it = (k: string, n: number, norm = false) => new THREE.InstancedBufferAttribute(d[k] as Float32Array, n, norm); g.setAttribute('aP', it('p', 3)); g.setAttribute('aC', it('c', 4, true)); g.setAttribute('aS', it('s', 4)); g.instanceCount = d.s.byteLength / 16;
    return fin(new THREE.Mesh(g, mat(`${CAB}${o.antes ?? ''} attribute vec3 aP; attribute vec4 aC, aS; varying vec3 vC; varying vec3 vQ;
      void main() { vec3 p = aP, col = aC.rgb * aC.rgb; float k = 1.0, tam = aS.x; ${mueve}
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = -mv.z; if (d < 0.01 * uD || k * uA < 0.0005) { ${FUERA} return; }
        float s0 = tam * uEsc * uPx / d, s1 = max(s0, 3.0); mv.xy += position.xy * s1 * 6.0 * d / uPx; gl_Position = projectionMatrix * mv;
        vQ = vec3(position.xy * 6.0, aS.w); vC = col * uTinte * (aC.a * 4.0 * k * uA * min(s0 / s1 + 0.12, 1.0) ${o.lejana ? '* ss(0.05, 0.012, s0 / uH)' : ''}); }`,
      `varying vec3 vC; varying vec3 vQ; void main() { float r = length(vQ.xy); if (r > 6.0) discard; float b = 1.0 - r / 6.0;
        float l = 1.6 * exp(-r * r * 1.6) + 0.10 * b * b * b / (0.25 + r * r * 0.35) + vQ.z * b * b * (exp(-abs(vQ.y) * 9.0) * exp(-abs(vQ.x) * 0.55) + 0.45 * exp(-abs(vQ.x) * 12.0) * exp(-abs(vQ.y) * 0.9)) * 0.5; gl_FragColor = vec4(vC * l, 1.0); }`)));
  }
  if (o.tipo === 'hilos') {
    // A thread that comes too near goes out: it is never a thick tube.
    // a, b: ends; c: colour, light; s: (width, hash, order, length so far). `mueve` changes vec3 p, float k and vec3 col; it is run for each end (fin: 0, 1).
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const it = (k: string, n: number, norm = false) => new THREE.InstancedBufferAttribute(d[k] as Float32Array, n, norm); g.setAttribute('aA', it('a', 3)); g.setAttribute('aB', it('b', 3)); g.setAttribute('aC', it('c', 4, true)); g.setAttribute('aS', it('s', 4)); g.instanceCount = d.s.byteLength / 16;
    return fin(new THREE.Mesh(g, mat(`${CAB}${o.antes ?? ''} attribute vec3 aA, aB; attribute vec4 aC, aS; varying vec3 vC; varying float vY;
      vec3 col;
      vec3 mueve(vec3 p, inout float k, float fin) { ${mueve} return p; }
      void main() { float k = 1.0, kk = 1.0; vec3 c0 = aC.rgb * aC.rgb; col = c0; vec3 a = mueve(aA, k, 0.0), ca = col; col = c0; vec3 b = mueve(aB, kk, 1.0), cb = col;
        vec4 A = modelViewMatrix * vec4(a, 1.0), B = modelViewMatrix * vec4(b, 1.0); float cerca = -0.012 * uD;
        if ((A.z > cerca && B.z > cerca) || k + kk < 0.0004 || uA <= 0.0) { ${FUERA} return; }
        if (A.z > cerca) A = mix(B, A, (B.z - cerca) / (B.z - A.z)); if (B.z > cerca) B = mix(A, B, (A.z - cerca) / (A.z - B.z));
        vec4 M = position.x < 0.5 ? A : B; float d = -M.z; vec2 e = B.xy / -B.z - A.xy / -A.z; float L = length(e); vec2 n = L > 1e-9 ? vec2(-e.y, e.x) / L : vec2(0.0, 1.0);
        float s0 = aS.x * uEsc * uPx / d, co = min(coc(d), 0.05 * uH), s1 = sqrt(s0 * s0 + co * co + 1.5);
        M.xy += n * position.y * s1 * 0.8 * d / uPx; gl_Position = projectionMatrix * M; vY = position.y;
        float pu = 1.0 + uPulso * (1.6 * pow(0.5 + 0.5 * sin(aS.w * 5.0 - uT * 1.6 + aS.y), 6.0) - 0.2);
        vC = max(mix(ca, cb, position.x), 0.0) * uTinte * (aC.a * 4.0 * mix(k, kk, position.x) * min((s0 + 0.16) / s1, 1.0) * pu * uA * ss(0.02, 0.12, d / uD) * ss(0.022, 0.008, s0 / uH) * ss(0.048, 0.020, s1 / uH)); }`,
      `varying vec3 vC; varying float vY; void main() { gl_FragColor = vec4(vC * exp(-vY * vY * 4.2) * (1.0 - vY * vY), 1.0); }`)));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', at('p', 3)); g.setAttribute('aC', at('c', 4, true)); g.setAttribute('aS', at('s', 4)); if (d.p2) g.setAttribute('aP2', at('p2', 3));
  if (o.tipo === 'granos') {
    // s: (size, hash, order, kind). `mueve` changes vec3 p, float k (light), float tam, vec3 col.
    return fin(new THREE.Points(g, mat(`${CAB}${o.antes ?? ''} attribute vec4 aC, aS; ${d.p2 ? 'attribute vec3 aP2;' : ''} varying vec3 vC; varying float vB;
      void main() { vec3 p = position, col = aC.rgb * aC.rgb; float k = 1.0, tam = aS.x; ${mueve}
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = -mv.z; gl_Position = projectionMatrix * mv;
        float s0 = tam * uEsc * uPx / max(d, 1e-9), co = min(coc(d), 0.055 * uH), s1 = sqrt(s0 * s0 + co * co + 1.7);
        float a = min((s0 * s0 + 0.55 * ${o.fina ? 'min(1.0, s0 * s0 * 3.0 + 0.02)' : '1.0'}) / (s1 * s1), 1.0) * min(1.0, 9.0 / s0) * ss(0.03, 0.30, d / uD);
        gl_PointSize = min(s1, 0.09 * uH); vB = ss(2.5, 9.0, co / max(s0, 0.7)); vC = max(col, 0.0) * uTinte * (aC.a * 4.0 * k * a * uA);
        if (vC.r + vC.g + vC.b < 0.0005 || d < 0.01 * uD) ${FUERA} }`,
      `varying vec3 vC; varying float vB; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; gl_FragColor = vec4(vC * mix(exp(-r * 3.6) * (1.0 - r * r), 0.42 * smoothstep(1.0, 0.72, r) * (0.75 + 0.5 * r), vB), 1.0); }`)));
  }
  if (o.tipo === 'hojas') {
    // One point, one leaf, drawn with its veins, turned as it hangs. x, y: its length and its width.
    g.setAttribute('aX', at('x', 3)); g.setAttribute('aY', at('y', 3));
    return fin(new THREE.Points(g, mat(`${CAB}${o.antes ?? ''} attribute vec3 aX, aY; attribute vec4 aC, aS; varying vec3 vC; varying vec4 vM; varying vec2 vS;
      vec3 gira(vec3 v, vec3 e, float a) { return v * cos(a) + cross(e, v) * sin(a) + e * dot(e, v) * (1.0 - cos(a)); }
      void main() { vec3 p = position, X = aX, Y = aY; float k = 1.0, tam = aS.x; ${mueve}
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = -mv.z; gl_Position = projectionMatrix * mv;
        float s0 = tam * uEsc * uPx / max(d, 1e-9), co = min(coc(d), 0.05 * uH), s1 = sqrt(s0 * s0 + co * co + 1.4);
        vec2 x = normalize(mat3(modelViewMatrix) * X).xy, y = normalize(mat3(modelViewMatrix) * Y).xy; float D = x.x * y.y - x.y * y.x, cara = abs(D); D = sign(D + 1e-6) * max(cara, 0.10);
        vM = vec4(y.y, -y.x, -x.y, x.x) / D; vS = vec2(s1, co / s1); gl_PointSize = min(s1, 0.5 * uH);
        vC = aC.rgb * aC.rgb * uTinte * (aC.a * 4.0 * k * uA * min((s0 * s0 + 0.35) / (s1 * s1), 1.0) * ss(0.03, 0.2, d / uD) * (0.45 + 0.75 * pow(1.0 - cara, 2.0) + 0.3 * cara));
        if (d < 0.02 * uD || vC.g < 0.0004) ${FUERA} }`,
      `varying vec3 vC; varying vec4 vM; varying vec2 vS;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; q.y = -q.y; float r = dot(q, q); if (r > 1.0) discard; vec2 u = vec2(dot(vM.xy, q), dot(vM.zw, q));
        float w = 0.44 * pow(max(1.0 - u.x * u.x, 0.0), 0.8) * (1.0 - 0.22 * u.x), px = 2.0 / vS.x, bl = px * 1.3 + vS.y * 0.55, e = abs(u.y) - w;
        float den = 1.0 - smoothstep(-bl, bl, e), fino = smoothstep(9.0, 26.0, vS.x) * (1.0 - smoothstep(0.1, 0.5, vS.y));
        float borde = exp(-pow(e / (0.022 + bl), 2.0)), eje = exp(-pow(u.y / (0.014 + bl), 2.0)), z = abs(fract((u.x - abs(u.y) * 0.75) * 5.5) - 0.5) / 5.5, ner = exp(-pow(z / (0.007 + bl * 0.8), 2.0));
        float luz = mix(den * 0.62, den * (0.16 + 0.9 * eje + 0.42 * ner) + borde * 0.85, fino); gl_FragColor = vec4(vC * luz * (1.0 - smoothstep(0.9, 1.0, r)), 1.0); }`)));
  }
  // One point, one tree: the very tree just seen, photographed (tMapa). s: (height, hash, order, -).
  return fin(new THREE.Points(g, mat(`${CAB}${o.antes ?? ''} attribute vec4 aC, aS; varying vec4 vC; varying vec2 vF;
      void main() { vec3 p = position; float k = 1.0, tam = aS.x; ${mueve}
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = -mv.z, s0 = tam * uEsc * uPx / max(d, 1e-9), s1 = sqrt(s0 * s0 + 2.6); mv.z += tam * uEsc * 1.2; gl_Position = projectionMatrix * mv;
        gl_PointSize = min(s1, 0.6 * uH); vF = vec2(aS.y < 0.5 ? 1.0 : -1.0, ss(3.0, 8.0, s1)); vC = vec4(aC.rgb * aC.rgb * uTinte, 1.0) * (aC.a * 4.0 * k * uA * min((s0 * s0 + 0.2) / (s1 * s1), 1.0) * ss(0.05, 0.3, d / uD)); if (d < 0.03 * uD || vC.a < 0.002) ${FUERA} }`,
    `uniform sampler2D tMapa; varying vec4 vC; varying vec2 vF; void main() { vec2 q = gl_PointCoord; vec3 f = texture2D(tMapa, vec2(0.5 + (q.x - 0.5) * vF.x, 1.0 - q.y)).rgb; vec2 e = q * 2.0 - 1.0; float r = dot(e, e); vec3 lejos = vec3(${(o.lejos ?? [0.42, 1.0, 0.40]).map((v) => v.toFixed(3)).join(', ')}) * 0.5 * exp(-r * 3.0) * max(1.0 - r, 0.0); gl_FragColor = vec4(mix(lejos, f, vF.y) * vC.rgb, 1.0); }`)));
}
