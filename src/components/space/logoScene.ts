import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import shape from "./logoShape.json";

/**
 * Logo iKova dạng khối thật: đường viền dò từ logo gốc (xem _w-agent/logo-3d/trace.py).
 * Thân khối là kim loại vàng có vát mép; mặt trước dán đúng ảnh logo gốc đã làm sạch,
 * cộng ánh đèn đổi hướng theo con trỏ và vệt sáng quét.
 */
export interface LogoScene {
  resize(w: number, h: number): void;
  setPointer(x: number, y: number): void;
  drag(dx: number, dy: number): void;
  release(): void;
  setRunning(on: boolean): void;
  dispose(): void;
}

type Ring = number[][];
const [bx0, by0, bx1, by1] = shape.box;
const CX = (bx0 + bx1) / 2, CY = (by0 + by1) / 2;
const LW = bx1 - bx0, LH = by1 - by0;
const DEPTH = 120, DEPTH_TAG = 34, BEVEL = 9;

const toVec = (ring: Ring) => ring.map(([x, y]) => new THREE.Vector2(x - CX, CY - y));

function shapesFor(tag: number) {
  return shape.shapes.filter((s) => s.tag === tag).map((s) => {
    const sh = new THREE.Shape(toVec(s.o as Ring));
    sh.holes = (s.h as Ring[]).map((h) => new THREE.Path(toVec(h)));
    return sh;
  });
}

const FACE_VERT = /* glsl */ `
varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying vec3 vView;
void main() {
  vUv = uv; vPos = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * vec3(0.0, 0.0, 1.0));
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const FACE_FRAG = /* glsl */ `
uniform sampler2D map; uniform float uTime; uniform vec2 uLight; uniform vec2 uTexel;
uniform float uAlpha;
varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying vec3 vView;
float lum(vec2 p) { return dot(texture2D(map, p).rgb, vec3(0.299, 0.587, 0.114)); }
void main() {
  vec3 base = texture2D(map, vUv).rgb;
  float l = dot(base, vec3(0.299, 0.587, 0.114));
  // pháp tuyến giả từ độ sáng ảnh: gờ nổi bắt sáng theo hướng đèn
  float gx = lum(vUv + vec2(uTexel.x * 2.0, 0.0)) - lum(vUv - vec2(uTexel.x * 2.0, 0.0));
  float gy = lum(vUv + vec2(0.0, uTexel.y * 2.0)) - lum(vUv - vec2(0.0, uTexel.y * 2.0));
  vec3 bump = normalize(vec3(-gx * 1.7, -gy * 1.7, 1.0));
  vec3 n = normalize(vN + vec3(bump.xy * 0.9, 0.0));
  vec3 V = normalize(vView);
  vec3 L = normalize(vec3(uLight.x * 760.0 - vPos.x, uLight.y * 460.0 - vPos.y, 520.0));
  float diff = max(dot(n, L), 0.0);
  float spec = pow(max(dot(n, normalize(L + V)), 0.0), 38.0);
  vec2 d = vec2((uLight.x * 760.0 - vPos.x) / 620.0, (uLight.y * 400.0 - vPos.y) / 420.0);
  float spot = exp(-dot(d, d) * 1.6);
  vec3 col = base * (0.62 + 0.34 * diff + 0.30 * spot);
  col += vec3(1.0, 0.86, 0.56) * spec * (0.12 + 0.26 * l);
  gl_FragColor = vec4(col, uAlpha);
}`;

export async function createLogoScene(canvas: HTMLCanvasElement, faceUrl: string, onLost: () => void): Promise<LogoScene> {
  const face = await new THREE.TextureLoader().loadAsync(faceUrl);
  face.colorSpace = THREE.NoColorSpace;
  face.anisotropy = 8;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const lost = (e: Event) => { e.preventDefault(); onLost(); };
  canvas.addEventListener("webglcontextlost", lost);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 2, 10, 20000);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;

  const disposables: { dispose(): void }[] = [face, env, pmrem];
  const keep = <T extends { dispose(): void }>(x: T) => { disposables.push(x); return x; };

  /* ---------- khối logo ---------- */
  const side = keep(new THREE.MeshStandardMaterial({ color: 0xc08a3c, metalness: 1, roughness: 0.27, envMapIntensity: 0.85 }));
  const cap = keep(new THREE.MeshStandardMaterial({ color: 0x9a7030, metalness: 1, roughness: 0.38, envMapIntensity: 0.85 }));
  const uniforms = {
    map: { value: face }, uTime: { value: 0 }, uLight: { value: new THREE.Vector2(-0.5, 0.6) },
    uTexel: { value: new THREE.Vector2(1 / shape.w, 1 / shape.h) }, uAlpha: { value: 1 },
  };
  const faceMat = keep(new THREE.ShaderMaterial({ uniforms, vertexShader: FACE_VERT, fragmentShader: FACE_FRAG }));

  const logo = new THREE.Group();
  for (const tag of [0, 1]) {
    const list = shapesFor(tag);
    const depth = tag ? DEPTH_TAG : DEPTH;
    const bevel = tag ? 2 : BEVEL;
    const body = keep(new THREE.ExtrudeGeometry(list, {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.55, bevelOffset: -bevel * 0.55, bevelSegments: 3, curveSegments: 2,
    }));
    const mesh = new THREE.Mesh(body, [cap, side]);
    mesh.position.z = -depth / 2;
    logo.add(mesh);

    const front = keep(new THREE.ShapeGeometry(list));
    const p = front.attributes.position, uv = front.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + CX) / shape.w, 1 - (CY - p.getY(i)) / shape.h);
    const plate = new THREE.Mesh(front, faceMat);
    plate.position.z = depth / 2 + bevel + 0.8;
    logo.add(plate);
  }

  const rig = new THREE.Group();
  rig.add(logo);
  scene.add(rig);

  /* ---------- đèn ---------- */
  const key = new THREE.DirectionalLight(0xffe3b0, 2.6);
  const warm = new THREE.PointLight(0xffb347, 5, 0, 0);
  const cool = new THREE.PointLight(0x3fb6d8, 2.2, 0, 0);
  scene.add(key, warm, cool, new THREE.AmbientLight(0x6a5638, 0.7));

  /* ---------- vòng lặp ---------- */
  let running = false, raf = 0, last = 0, t = 0, intro = 0;
  const pointer = new THREE.Vector2(0, 0), eased = new THREE.Vector2(0, 0);
  let spinY = 0, spinX = 0, vel = 0, held = false;

  function frame(dt: number) {
    t += dt;
    intro = Math.min(1, intro + dt / 1.7);
    const enter = running ? 1 - Math.pow(1 - intro, 3) : 1;
    eased.lerp(pointer, 1 - Math.exp(-dt * 6));

    if (!held) {
      // thả tay: trôi theo quán tính rồi lò xo kéo về mặt trước (vòng gần nhất)
      const home = Math.round(spinY / (Math.PI * 2)) * Math.PI * 2;
      vel += (home - spinY) * dt * 9;
      vel *= Math.exp(-dt * 2.6);
      spinY += vel * dt;
      spinX *= Math.exp(-dt * 2.4);
    }
    const idle = running ? Math.sin(t * 0.72) * 0.48 : 0.18; // tu dao qua dao lai, mot nhip ~9 giay
    rig.rotation.y = idle + eased.x * 0.1 + spinY - (1 - enter) * 0.7;
    rig.rotation.x = 0.04 + (running ? Math.sin(t * 0.47) * 0.065 : 0) + eased.y * 0.05 + spinX;
    rig.position.y = running ? Math.sin(t * 0.9) * 16 : 0; // nhap nho nhe
    rig.position.z = -(1 - enter) * 1100; // từ cuối không gian tiến ra, một lần

    uniforms.uTime.value = running ? t : 1.45;
    // đèn tự lượn, con trỏ kéo đèn đi
    uniforms.uLight.value.set(eased.x * 0.8 - 0.25, -eased.y * 0.6 + 0.5);
    key.position.set(uniforms.uLight.value.x * 900, uniforms.uLight.value.y * 700, 760);
    warm.position.set(LW * 0.5, 150, 520);
    cool.position.set(-LW * 0.5, -180, 420);

    renderer.render(scene, camera);
  }

  function tick(now: number) {
    if (!running) return;
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!document.hidden) frame(dt);
  }

  return {
    resize(w, h) {
      if (w < 2 || h < 2) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // logo chiếm ~72% bề ngang khung, chừa chỗ cho vòng quỹ đạo
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const dist = Math.max(LW / 0.7 / (2 * tan * camera.aspect), LH / 0.62 / (2 * tan));
      camera.position.set(0, dist * 0.11, dist);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      if (!running) frame(0);
    },
    setPointer(x, y) { pointer.set(x, y); },
    drag(dx, dy) {
      held = true;
      spinY += dx * 0.011;
      spinX = THREE.MathUtils.clamp(spinX + dy * 0.006, -0.55, 0.55);
      vel = dx * 0.4;
      if (!running) frame(0);
    },
    release() { held = false; },
    setRunning(on) {
      if (on === running) { if (!on) frame(0); return; }
      running = on;
      cancelAnimationFrame(raf);
      if (on) { last = performance.now(); raf = requestAnimationFrame(tick); }
      else { vel = 0; frame(0); }
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", lost);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
