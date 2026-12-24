import * as THREE from 'three';

/** Everything here is light, added on black: grains (points), threads (thin straight ribbons) and glyphs (a point that is a whole leaf, or a whole tree). */
export const U = {
  uT: { value: 0 }, uPx: { value: 1000 }, uH: { value: 900 }, uFoco: { value: 1 }, uAp: { value: 0.01 }, uGr: { value: 1 },
};
const suma = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor } as const;
const CAB = /* glsl */ `
  uniform float uT, uPx, uH, uFoco, uAp, uGr, uEsc, uA, uV, uW, uFina; uniform vec3 uTinte;
  float ss(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
  float coc(float d) { return uAp * uH * abs(d - uFoco) / max(d, 1e-4); }
`;
export interface Capa { obj: THREE.Object3D; u: Record<string, THREE.IUniform> }
const uni = (extra: Record<string, THREE.IUniform> = {}) => ({ ...U, uEsc: { value: 1 }, uFina: { value: 0 }, uA: { value: 1 }, uV: { value: 0 }, uW: { value: 0 }, uTinte: { value: new THREE.Vector3(1, 1, 1) }, ...extra });

/** Grains. `mueve`: GLSL that changes vec3 p, float k (light) from aS = (size, hash, order, kind) and aP2. */
export function granos(d: { p: Float32Array; c: Uint8Array; s: Float32Array; p2?: Float32Array }, mueve = '', prueba = false): Capa {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d.p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(d.c, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(d.s, 4)); if (d.p2) g.setAttribute('aP2', new THREE.BufferAttribute(d.p2, 3));
  const u = uni(), m = new THREE.ShaderMaterial({ uniforms: u, ...suma, depthTest: prueba,
    vertexShader: `${CAB} attribute vec4 aC, aS; ${d.p2 ? 'attribute vec3 aP2;' : ''} varying vec3 vC; varying float vB;
      void main() { vec3 p = position; float k = 1.0, tam = aS.x; ${mueve}
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = -mv.z; gl_Position = projectionMatrix * mv;
        float s0 = tam * uEsc * uPx / max(d, 1e-5) * uGr, co = min(coc(d), 0.055 * uH), s1 = sqrt(s0 * s0 + co * co + 1.7);
        float a = min((s0 * s0 + 0.55 * min(1.0, uFina > 0.5 ? s0 * s0 * 3.0 + 0.02 : 1.0)) / (s1 * s1), 1.0); a *= ss(0.03, 0.30, d);
        gl_PointSize = min(s1, 0.09 * uH); vB = ss(2.5, 9.0, co / max(s0, 0.7)); vC = aC.rgb * aC.rgb * uTinte * (aC.a * 4.0 * k * a * uA);
        if (vC.r + vC.g + vC.b < 0.0006 || d < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec3 vC; varying float vB; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; gl_FragColor = vec4(vC * mix(exp(-r * 3.6) * (1.0 - r * r), 0.42 * smoothstep(1.0, 0.72, r) * (0.75 + 0.5 * r), vB), 1.0); }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; return { obj: o, u };
}

/** Threads: a, b (ends), c (colour, light), s = (width, hash, order, length so far). */
export function hilos(d: { a: Float32Array; b: Float32Array; c: Uint8Array; s: Float32Array }, mueve = '', prueba = false): Capa {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aA', new THREE.InstancedBufferAttribute(d.a, 3)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(d.b, 3)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(d.c, 4, true)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(d.s, 4)); g.instanceCount = d.a.length / 3;
  const u = uni(), m = new THREE.ShaderMaterial({ uniforms: u, ...suma, depthTest: prueba, side: THREE.DoubleSide,
    vertexShader: `${CAB} attribute vec3 aA, aB; attribute vec4 aC, aS; varying vec3 vC; varying float vY;
      vec3 mueve(vec3 p, inout float k) { ${mueve} return p; }
      void main() { float k = 1.0, kk = 1.0; vec3 a = mueve(aA, k), b = mueve(aB, kk);
        vec4 A = modelViewMatrix * vec4(a, 1.0), B = modelViewMatrix * vec4(b, 1.0); float cerca = -0.012;
        if (A.z > cerca && B.z > cerca) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        if (A.z > cerca) A = mix(B, A, (B.z - cerca) / (B.z - A.z)); if (B.z > cerca) B = mix(A, B, (A.z - cerca) / (A.z - B.z));
        vec4 M = position.x < 0.5 ? A : B; float d = -M.z; vec2 e = B.xy / -B.z - A.xy / -A.z; float L = length(e); vec2 n = L > 1e-9 ? vec2(-e.y, e.x) / L : vec2(0.0, 1.0);
        float s0 = aS.x * uEsc * uPx / d, co = min(coc(d), 0.05 * uH), s1 = sqrt(s0 * s0 + co * co + 1.5);
        M.xy += n * position.y * s1 * 0.5 * 1.6 * d / uPx; gl_Position = projectionMatrix * M; vY = position.y;
        float pulso = 0.8 + 0.9 * pow(0.5 + 0.5 * sin(aS.w * 5.0 - uT * 1.6 + aS.y), 6.0);
        vC = aC.rgb * aC.rgb * uTinte * (aC.a * 4.0 * mix(k, kk, position.x) * min((s0 + 0.16) / s1, 1.0) * pulso * uA * ss(0.02, 0.12, d)); }`,
    fragmentShader: `varying vec3 vC; varying float vY; void main() { gl_FragColor = vec4(vC * exp(-vY * vY * 4.2) * (1.0 - vY * vY), 1.0); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return { obj: o, u };
}

/** One point, one leaf: drawn with its veins, turned as it hangs. n, x: the leaf's face and length. */
export function hojas(d: { p: Float32Array; x: Float32Array; y: Float32Array; c: Uint8Array; s: Float32Array }, mueve = ''): Capa {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d.p, 3)); g.setAttribute('aX', new THREE.BufferAttribute(d.x, 3)); g.setAttribute('aY', new THREE.BufferAttribute(d.y, 3)); g.setAttribute('aC', new THREE.BufferAttribute(d.c, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(d.s, 4));
  const u = uni(), m = new THREE.ShaderMaterial({ uniforms: u, ...suma, depthTest: false,
    vertexShader: `${CAB} attribute vec3 aX, aY; attribute vec4 aC, aS; varying vec3 vC; varying vec4 vM; varying vec2 vS;
      vec3 gira(vec3 v, vec3 e, float a) { return v * cos(a) + cross(e, v) * sin(a) + e * dot(e, v) * (1.0 - cos(a)); }
      void main() { vec3 p = position, X = aX, Y = aY; float k = 1.0, tam = aS.x; ${mueve}
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = -mv.z; gl_Position = projectionMatrix * mv;
        float s0 = tam * uEsc * uPx / max(d, 1e-5), co = min(coc(d), 0.05 * uH), s1 = sqrt(s0 * s0 + co * co + 1.4);
        vec2 x = normalize(mat3(modelViewMatrix) * X).xy, y = normalize(mat3(modelViewMatrix) * Y).xy; float D = x.x * y.y - x.y * y.x; float cara = abs(D); D = sign(D + 1e-6) * max(cara, 0.10);
        vM = vec4(y.y, -y.x, -x.y, x.x) / D; vS = vec2(s1, co / s1); gl_PointSize = min(s1, 0.5 * uH);
        vC = aC.rgb * aC.rgb * uTinte * (aC.a * 4.0 * k * uA * min((s0 * s0 + 0.35) / (s1 * s1), 1.0) * ss(0.03, 0.2, d) * (0.45 + 0.75 * pow(1.0 - cara, 2.0) + 0.3 * cara));
        if (d < 0.02 || vC.g < 0.0004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec3 vC; varying vec4 vM; varying vec2 vS;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; q.y = -q.y; float r = dot(q, q); if (r > 1.0) discard; vec2 u = vec2(dot(vM.xy, q), dot(vM.zw, q));
        float w = 0.44 * pow(max(1.0 - u.x * u.x, 0.0), 0.8) * (1.0 - 0.22 * u.x), px = 2.0 / vS.x, bl = px * 1.3 + vS.y * 0.55, e = abs(u.y) - w;
        float den = smoothstep(bl, -bl, e), fino = smoothstep(9.0, 26.0, vS.x) * (1.0 - smoothstep(0.1, 0.5, vS.y));
        float borde = exp(-pow(e / (0.022 + bl), 2.0)), eje = exp(-pow(u.y / (0.014 + bl), 2.0)), z = abs(fract((u.x - abs(u.y) * 0.75) * 5.5) - 0.5) / 5.5, ner = exp(-pow(z / (0.007 + bl * 0.8), 2.0));
        float luz = mix(den * 0.62, den * (0.16 + 0.9 * eje + 0.42 * ner) + borde * 0.85, fino); gl_FragColor = vec4(vC * luz * smoothstep(1.0, 0.9, r), 1.0); }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; return { obj: o, u };
}

/** One point, one tree: the very tree just seen, photographed. s = (height, hash, order, -). */
export function arboles(d: { p: Float32Array; c: Uint8Array; s: Float32Array }, foto: THREE.Texture, mueve = ''): Capa {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d.p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(d.c, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(d.s, 4));
  const u = uni({ tFoto: { value: foto } }), m = new THREE.ShaderMaterial({ uniforms: u, ...suma, depthTest: true,
    vertexShader: `${CAB} attribute vec4 aC, aS; varying vec4 vC; varying vec2 vF;
      void main() { vec3 p = position; float k = 1.0, tam = aS.x; ${mueve}
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = -mv.z; float s0 = tam * uEsc * uPx / max(d, 1e-5), s1 = sqrt(s0 * s0 + 2.6); mv.z += tam * uEsc * 1.2; gl_Position = projectionMatrix * mv;
        gl_PointSize = min(s1, 0.6 * uH); vF = vec2(aS.y < 0.5 ? 1.0 : -1.0, ss(3.0, 8.0, s1)); vC = vec4(aC.rgb * aC.rgb * uTinte, 1.0) * (aC.a * 4.0 * k * uA * min((s0 * s0 + 0.2) / (s1 * s1), 1.0) * ss(0.05, 0.3, d)); if (d < 0.03 || vC.a < 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `uniform sampler2D tFoto; varying vec4 vC; varying vec2 vF; void main() { vec2 q = gl_PointCoord; vec3 f = texture2D(tFoto, vec2(0.5 + (q.x - 0.5) * vF.x, 1.0 - q.y)).rgb; vec2 e = q * 2.0 - 1.0; float r = dot(e, e); vec3 lejos = vec3(0.42, 1.0, 0.40) * 0.5 * exp(-r * 3.0) * max(1.0 - r, 0.0); gl_FragColor = vec4(mix(lejos, f, vF.y) * vC.rgb, 1.0); }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; return { obj: o, u };
}
