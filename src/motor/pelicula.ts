import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/**
 * The film: HDR, bloom, ACES, grain and vignette (the series'). What is new here is light with
 * weight: no depth buffer and no samples (everything is light, added), so the budget goes to points.
 */
const Vertice = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** Not a finite colour: black, before the bloom spreads it. */
const Sano = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: Vertice,
  fragmentShader: /* glsl */ `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main() { vec4 c = texture2D(tDiffuse, vUv); bool ok = c.r > -1.0 && c.r < 1e6 && c.g > -1.0 && c.g < 1e6 && c.b > -1.0 && c.b < 1e6;
      // A soft shoulder that keeps the hue: many points on one spot stay the colour they are.
      vec3 k = ok ? max(c.rgb, 0.0) : vec3(0.0); float m = max(k.r, max(k.g, k.b)); k *= m > 1.0 ? (1.0 + log(m) * 1.15) / m : 1.0;
      gl_FragColor = vec4(k, 1.0); }`,
};
const Acabado = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uGrain: { value: 0.02 }, uVignette: { value: 0.5 }, uFringe: { value: 0.012 }, uVuelo: { value: 0 }, uDestello: { value: 0 } },
  vertexShader: Vertice,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uGrain, uVignette, uFringe, uVuelo, uDestello; uniform vec2 uRes; varying vec2 vUv;
    float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    void main() {
      vec2 uv = vUv;
            vec2 c = vUv - 0.5; vec2 off = c * dot(c, c) * uFringe;
      vec3 col = vec3(texture2D(tDiffuse, uv + off).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - off).b);
      // Speed: the light is drawn out from the middle, its colours a little apart.
      if (uVuelo > 0.004) { vec3 s = vec3(0.0); float j = hash(vUv * uRes + fract(uTime) * 97.0); for (int i = 0; i < 12; i++) { float k = (float(i) + j) / 12.0; s += vec3(texture2D(tDiffuse, vUv - c * k * uVuelo * 0.34).r, texture2D(tDiffuse, vUv - c * k * uVuelo * 0.30).g, texture2D(tDiffuse, vUv - c * k * uVuelo * 0.26).b); } col = mix(col, max(col * 0.55, s / 12.0 * 1.9), min(1.0, uVuelo * 1.6)); }
      col += uDestello * vec3(1.0, 0.97, 0.90);
      col *= mix(1.0, smoothstep(0.95, 0.2, length(c * vec2(min(uRes.x / uRes.y, 1.8), 1.0))), uVignette);
      col += (hash(vUv * uRes + fract(uTime * 7.0) * 311.0) - 0.5) * uGrain;
      gl_FragColor = vec4(col, 1.0);
    }`,
};

export function crearEscenario(canvas: HTMLCanvasElement, fijo: { w: number; h: number } | null, dprMax = 1.5) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, depth: true, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!fijo });
  let dpr = fijo ? 1 : Math.min(devicePixelRatio, dprMax);
  /** How sharp the film is, over that of the page (0 … 1): what is written stays as sharp as ever. */
  let nitidez = 1;
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x000000, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.002, 1e7);
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: true }));
  composer.setPixelRatio(dpr);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new ShaderPass(Sano));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.6, 0.6, 0.1);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const acabado = new ShaderPass(Acabado);
  composer.addPass(acabado);
  const size = new THREE.Vector2();
  function ajustar() {
    size.set(fijo?.w ?? innerWidth, fijo?.h ?? innerHeight);
    renderer.setPixelRatio(dpr);
    composer.setPixelRatio(dpr * nitidez);
    renderer.setSize(size.x, size.y, false);
    composer.setSize(size.x, size.y);
    camera.aspect = size.x / size.y;
    acabado.uniforms.uRes.value.set(size.x * dpr, size.y * dpr);
  }
  ajustar();
  if (!fijo) addEventListener('resize', ajustar);
  return {
    renderer, scene, camera, bloom, acabado, size,
    get dpr() { return dpr; },
    /** Another resolution (the page lowers it if the machine cannot keep up). */
    set dpr(v: number) { dpr = v; ajustar(); },
    get nitidez() { return nitidez; },
    /** Only the film: neither the page's canvas nor its words are made again, so it can change on the way. */
    set nitidez(v: number) { if (v === nitidez) return; nitidez = v; composer.setPixelRatio(dpr * v); },
    /** The film's size. */
    get W() { return Math.round(size.x * dpr * nitidez); },
    get H() { return Math.round(size.y * dpr * nitidez); },
    /** The page's. */
    get papelW() { return Math.round(size.x * dpr); },
    get papelH() { return Math.round(size.y * dpr); },
    render(time: number) { acabado.uniforms.uTime.value = time; composer.render(); },
  };
}
export type Escenario = ReturnType<typeof crearEscenario>;
