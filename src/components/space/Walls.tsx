import { useEffect, useRef, useState } from "react";
import type { Geometry, PortalId } from "../../lib/geometry";
import { ASSETS } from "../../lib/assets";
import { useMotionPaused } from "../../lib/motionStore";
import Room, { SPEED, tileOf, wallLayout } from "./Room";

/**
 * Bốn mặt phòng vẽ bằng MỘT khung WebGL. Mỗi mặt là một tấm ảnh ghép có mipmap + lọc bất đẳng hướng,
 * nên ảnh trôi trong phối cảnh mà không rạn hạt, không lấp lánh viền, không chớp mảng như khi dùng lớp 3D của CSS.
 * Máy không có WebGL2: dùng bản DOM đứng yên (Room).
 */
const ORDER: PortalId[] = ["marketing", "design", "webapp", "print"]; // trần, sàn, trái, phải

const VERT = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uCeil, uFloor, uLeft, uRight;
uniform vec2 uSize; uniform float uDpr, uFocal, uEnd;
uniform vec4 uLoop, uShift;
out vec4 color;
void main() {
  vec2 p = vec2(gl_FragCoord.x / uDpr, uSize.y - gl_FragCoord.y / uDpr);
  vec2 c = uSize * 0.5, d = p - c, n = d / c;
  // độ gần của từng mặt tại điểm ảnh này (1 = mép màn hình, uEnd = tường cuối)
  float sC = -n.y, sF = n.y, sL = -n.x, sR = n.x;
  float s = max(abs(n.x), abs(n.y));
  vec4 sv = max(vec4(sC, sF, sL, sR), vec4(0.02));
  vec4 z = uFocal * (1.0 / sv - 1.0);
  vec4 v = (z + uShift) / uLoop;
  // toạ độ ảnh trên từng mặt; ảnh luôn đứng thẳng đối với người xem
  vec2 a = vec2(d.x / (sv.x * c.x) * 0.5 + 0.5,  v.x);
  vec2 b = vec2(d.x / (sv.y * c.x) * 0.5 + 0.5, -v.y);
  vec2 l = vec2( v.z, d.y / (sv.z * c.y) * 0.5 + 0.5);
  vec2 r = vec2(-v.w, d.y / (sv.w * c.y) * 0.5 + 0.5);
  vec3 ca = textureGrad(uCeil,  a, dFdx(a), dFdy(a)).rgb * 0.82;
  vec3 cb = textureGrad(uFloor, b, dFdx(b), dFdy(b)).rgb * 1.02;
  vec3 cl = textureGrad(uLeft,  l, dFdx(l), dFdy(l)).rgb * 0.92;
  vec3 cr = textureGrad(uRight, r, dFdx(r), dFdy(r)).rgb * 0.92;
  bool flat_ = abs(n.y) >= abs(n.x);
  vec3 col = flat_ ? (n.y < 0.0 ? ca : cb) : (n.x < 0.0 ? cl : cr);
  col = (col - 0.5) * 1.06 + 0.5;
  col *= mix(0.5, 1.0, smoothstep(uEnd, 0.92, s));          // càng sâu càng tối: khối phòng rõ ràng
  color = vec4(s < uEnd * 0.98 ? vec3(0.015) : clamp(col, 0.0, 1.0), 1.0);
}`;

const load = (src: string) => new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error(src)); i.src = src; });

/** ghép ảnh một mặt thành tấm lặp được: viền và khe được vẽ sẵn vào ảnh để cùng được lọc mipmap */
async function atlas(id: PortalId, geo: Geometry, dpr: number, max: number) {
  const L = wallLayout(id, geo);
  const cols = L.side ? L.period : L.cross, rows = L.side ? L.cross : L.period;
  const cw = L.side ? L.along : L.cellCross, ch = L.side ? L.cellCross : L.along;
  const k = Math.min(dpr, 1.5, max / (cw * cols), max / (ch * rows));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(cw * cols * k); canvas.height = Math.round(ch * rows * k);
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#040404"; g.fillRect(0, 0, canvas.width, canvas.height);
  g.imageSmoothingQuality = "high";
  const imgs = ASSETS.slides[id];
  const pics = await Promise.all(imgs.map((src) => load(tileOf(src))));
  const w = canvas.width / cols, h = canvas.height / rows, gap = 9 * k, line = 3.2 * k;
  for (let r = 0; r < L.period; r++) {
    for (let c = 0; c < L.cross; c++) {
      const pic = pics[(r * L.cross + c) % pics.length];
      // r đếm từ gần ra xa -> vị trí trên tấm ghép theo hướng của từng mặt
      const gx = L.side ? (L.face === "left" ? r : L.period - 1 - r) : c;
      const gy = L.side ? c : L.face === "floor" ? L.period - 1 - r : r;
      const x = gx * w + gap, y = gy * h + gap;
      g.drawImage(pic, x, y, w - gap * 2, h - gap * 2);
      g.strokeStyle = "#b99a5c"; g.lineWidth = line; g.strokeRect(x, y, w - gap * 2, h - gap * 2);
    }
  }
  return { canvas, loop: L.along * L.period };
}

export default function Walls({ geo, active }: { geo: Geometry; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  const paused = useMotionPaused();
  const run = useRef({ on: false, set: (_on: boolean) => {} });
  const geoRef = useRef(geo); geoRef.current = geo;
  run.current.on = active && !paused;
  const { W, H } = geo;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || fallback) return;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) { setFallback(true); return; }
    let dead = false, raf = 0, last = 0, t = 0, ready = false;
    const g = geoRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!; gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
      return sh;
    };
    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
    } catch (e) { console.warn("Mặt phòng chuyển sang bản đứng yên:", e); setFallback(true); return; }
    gl.useProgram(prog);
    const U = (name: string) => gl.getUniformLocation(prog, name);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const textures: WebGLTexture[] = [];
    const loops = [1, 1, 1, 1];

    const draw = () => {
      if (!ready) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform4f(U("uShift"), ...(loops.map((len) => (t * SPEED) % len) as [number, number, number, number]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      t += Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      if (!document.hidden) draw();
    };
    run.current.set = (on) => {
      cancelAnimationFrame(raf);
      if (on && ready) { last = performance.now(); raf = requestAnimationFrame(tick); } else draw();
    };

    const max = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number);
    Promise.all(ORDER.map((id) => atlas(id, g, dpr, max))).then((sheets) => {
      if (dead) return;
      sheets.forEach((sheet, i) => {
        const tex = gl.createTexture()!;
        textures.push(tex);
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet.canvas);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number);
        loops[i] = sheet.loop;
      });
      ["uCeil", "uFloor", "uLeft", "uRight"].forEach((name, i) => gl.uniform1i(U(name), i));
      gl.uniform2f(U("uSize"), W, H);
      gl.uniform1f(U("uDpr"), dpr);
      gl.uniform1f(U("uFocal"), Math.max(W, H) * 0.72);
      gl.uniform1f(U("uEnd"), g.core.w / W);
      gl.uniform4f(U("uLoop"), loops[0], loops[1], loops[2], loops[3]);
      ready = true;
      canvas.dataset.ready = "1";
      run.current.set(run.current.on);
    }).catch((e) => { console.warn("Không ghép được ảnh mặt phòng:", e); if (!dead) setFallback(true); });

    const lost = (e: Event) => { e.preventDefault(); setFallback(true); };
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      dead = true; cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", lost);
      textures.forEach((x) => gl.deleteTexture(x));
      gl.deleteProgram(prog);
    };
  }, [W, H, fallback]);

  useEffect(() => { run.current.set(active && !paused); }, [active, paused]);

  if (fallback) return <div className="walls-static" aria-hidden="true">{ORDER.map((id) => <Room key={id} id={id} geo={geo} />)}</div>;
  return <canvas ref={ref} className="walls" aria-hidden="true" />;
}
