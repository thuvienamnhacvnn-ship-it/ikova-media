import { useEffect, useRef, useState } from "react";
import { useMotionPaused } from "../../lib/motionStore";
import { ASSETS } from "../../lib/assets";
import type { LogoScene } from "./logoScene";

interface Props {
  /** tâm và bề rộng vùng lõi (px) */
  cx: number; cy: number; cw: number; ch: number;
  /** kich thuoc tuong cuoi: logo va bong phan chieu khong duoc tran ra ngoai */
  wallW: number; wallH: number;
  active: boolean;
  onOpen: () => void;
}

const hasWebGL = () => {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
};

/** Phương án khi không có WebGL (và trong lúc đang tải): xếp lớp ảnh logo theo trục Z bằng CSS 3D. */
function LayeredLogo() {
  return (
    <div className="l3d-css">
      <div className="l3d-css-body">
        {Array.from({ length: 12 }, (_, i) => (
          <img key={i} src={ASSETS.logo} alt="" draggable={false} style={{ transform: `translateZ(${(i - 11) * 2.2}px)` }} className={i < 11 ? "is-depth" : ""} />
        ))}
      </div>
    </div>
  );
}

export default function Logo3D({ cx, cy, cw, ch, wallW, wallH, active, onOpen }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<LogoScene | null>(null);
  const [mode, setMode] = useState<"loading" | "webgl" | "css">("loading");
  const paused = useMotionPaused();
  const w = Math.round(cw * 1.5), h = Math.round(cw * 0.92);
  const size = useRef({ w, h }); size.current = { w, h };

  useEffect(() => {
    if (!hasWebGL()) { setMode("css"); return; }
    let dead = false;
    let mine: LogoScene | null = null;
    // Mỗi lần dựng dùng canvas RIÊNG. StrictMode/HMR chạy hiệu ứng hai lần; hai bộ vẽ chung một canvas
    // làm vùng vẽ WebGL sai cỡ -> logo co lại và lệch xuống góc dưới trái.
    const canvas = document.createElement("canvas");
    canvas.className = "l3d-canvas";
    host.current!.appendChild(canvas);
    import("./logoScene")
      .then((m) => (dead ? null : m.createLogoScene(canvas, "/assets/img/logo-ikova-face.webp", () => setMode("css"))))
      .then((s) => {
        if (!s) return;
        if (dead) { s.dispose(); return; }
        mine = scene.current = s;
        s.resize(size.current.w, size.current.h);
        setMode("webgl");
      })
      .catch((e) => { console.warn("Logo 3D chuyển sang bản CSS:", e); if (!dead) setMode("css"); });
    return () => { dead = true; mine?.dispose(); scene.current = null; canvas.remove(); };
  }, []);

  useEffect(() => { scene.current?.resize(w, h); }, [w, h, mode]);
  useEffect(() => { scene.current?.setRunning(active && !paused); }, [active, paused, mode]);

  // đèn + góc nhìn đi theo con trỏ trên toàn màn hình
  useEffect(() => {
    if (!active || paused) { scene.current?.setPointer(0, 0); return; }
    const move = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1, y = (e.clientY / window.innerHeight) * 2 - 1;
      scene.current?.setPointer(x, y);
      box.current?.style.setProperty("--lx", x.toFixed(3));
      box.current?.style.setProperty("--ly", y.toFixed(3));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [active, paused]);

  const last = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(0);
  const end = () => { last.current = null; scene.current?.release(); };

  return (
    <div ref={box} className="l3d" data-mode={mode} style={{ left: cx - w / 2, top: cy - h / 2, width: w, height: h, clipPath: `inset(${Math.max(0, (h - wallH) / 2 + 9)}px ${Math.max(0, (w - wallW) / 2 + 9)}px)` }}>
      <div ref={host} aria-hidden="true" />
      {mode !== "webgl" && <LayeredLogo />}
      <div
        className="l3d-grab"
        style={{ width: cw, height: ch }}
        role="button"
        tabIndex={0}
        aria-label="Logo iKova. Bấm để xem phim giới thiệu dịch vụ. Kéo hoặc dùng phím mũi tên để xoay."
        onPointerDown={(e) => { moved.current = 0; last.current = { x: e.clientX, y: e.clientY }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* con trỏ đã nhả */ } }}
        onPointerMove={(e) => {
          if (!last.current) return;
          moved.current += Math.abs(e.clientX - last.current.x) + Math.abs(e.clientY - last.current.y);
          if (moved.current < 7) { last.current = { x: e.clientX, y: e.clientY }; return; }
          scene.current?.drag(e.clientX - last.current.x, e.clientY - last.current.y);
          last.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={end}
        onClick={() => { if (moved.current < 7) onOpen(); }}
        onPointerCancel={end}
        onKeyDown={(e) => {
          const d: Record<string, [number, number]> = { ArrowLeft: [-34, 0], ArrowRight: [34, 0], ArrowUp: [0, -22], ArrowDown: [0, 22] };
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); moved.current = 0; onOpen(); return; }
          if (!d[e.key]) return;
          e.preventDefault();
          scene.current?.drag(...d[e.key]);
        }}
        onKeyUp={() => scene.current?.release()}
      />
    </div>
  );
}
