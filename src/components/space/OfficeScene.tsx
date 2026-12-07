import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LAYOUTS, TIERS, type Layout, type Placed } from "./officeData";

/**
 * Văn phòng 3D iKova — dựng THEO ĐÚNG ẢNH MẪU của Sếp: vỏ phòng (ảnh ChatGPT, đã xoá hết đồ) + từng bộ phận THÁO RỜI
 * (đồ trên kệ, bàn ghế, đèn, giỏ cây, thanh menu, TV) đặt lại đúng chỗ trong ảnh mẫu. Toạ độ ở officeData.ts.
 */
const A = "/assets/phong-3d/";
const VIDEO = "/assets/video/nen-tech.mp4";
type Clip = { id: string; short: string; path: string; file: string };
const CYCLE_MS = 5000;

/** Vật lý 2.5D cho đồ trên bàn: rơi theo trọng lực, nảy nhẹ, xếp chồng lên nhau, xa thì nhỏ – gần thì to. */
type Body = { id: number; img: string; w: number; ratio: number; gx: number; gy: number; lift: number; vy: number; held: boolean; base: number; off: { x: number; y: number }; flip?: boolean };
const GRAV = 2600, HOLD = 48, GY_MIN = 764, GY_MAX = 1004;
const scaleAt = (gy: number) => (0.62 + ((gy - 700) / 300) * 0.76) / 0.92;
const bodyH = (b: Body) => b.w * b.ratio * scaleAt(b.gy);

const pct = (v: number, base: number) => `${(v / base) * 100}%`;
const place = (p: Placed, L: Layout, extra = "") => ({
  left: pct(p.x, L.w), top: pct(p.y, L.h), width: pct(p.w, L.w),
  transform: `translate(-50%,-100%)${p.flip ? " scaleX(-1)" : ""}${extra}`,
});

const SHORT: Record<string, string> = { website: "Website & Agent", branding: "Nhận diện", menu: "Menu & ấn phẩm", interior: "Không gian", packaging: "Bao bì", production: "Biển hiệu, sản xuất" };

export default function OfficeScene({ active }: { active: boolean }) {
  const nav = useNavigate();
  const [port, setPort] = useState(false);
  const [hot, setHot] = useState(-1);
  const [zoom, setZoom] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [scene, setScene] = useState<"logo" | "grid" | "film">("logo");
  const [clips, setClips] = useState<Clip[]>([]);
  const film = clips.find((c) => c.id === "tong-quan");
  const tiles = clips.filter((c) => c.id !== "tong-quan").slice(0, 6);
  const [muted, setMuted] = useState(true);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const video = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const dragging = useRef<{ sx: number; sy: number; ox: number; oy: number; on: boolean } | null>(null);
  const tapped = useRef(-1);
  const introRef = useRef<HTMLDivElement>(null);
  const introLogo = useRef<HTMLImageElement>(null);
  const [intro, setIntro] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  // vào trang chủ: chữ iKova 3D từ nhỏ bay ra phía người xem rồi mở rộng thành căn phòng
  useEffect(() => {
    if (!intro) return;
    const ov = introRef.current, lg = introLogo.current; if (!ov || !lg) { setIntro(false); return; }
    const ease = "cubic-bezier(.22,.7,.28,1)";
    const a1 = lg.animate([
      { transform: "perspective(900px) translateZ(-420px) rotateX(48deg) rotateY(-62deg) scale(.22)", opacity: 0, filter: "brightness(1)" },
      { transform: "perspective(900px) translateZ(0) rotateX(0) rotateY(0) scale(1)", opacity: 1, filter: "brightness(1)", offset: 0.62 },
      { transform: "perspective(900px) translateZ(40px) rotateY(8deg) scale(1.06)", opacity: 1, filter: "brightness(1.9)", offset: 0.82 },
      { transform: "perspective(900px) translateZ(60px) rotateY(0) scale(1.1)", opacity: 1, filter: "brightness(1)" },
    ], { duration: 1150, easing: ease, fill: "forwards" });
    let a2: Animation | undefined, a3: Animation | undefined, dead = false;
    a1.finished.then(() => {
      a2 = lg.animate([{ transform: "perspective(900px) translateZ(60px) scale(1.1)", opacity: 1, filter: "blur(0px)" }, { transform: "perspective(900px) translateZ(520px) scale(5.2) rotateY(-14deg)", opacity: 0, filter: "blur(14px)" }], { duration: 760, easing: "cubic-bezier(.5,0,.7,.4)", fill: "forwards" });
      ov.style.pointerEvents = "none";
      a3 = ov.animate([{ ["--ofr" as string]: "0px" }, { ["--ofr" as string]: "165vmax" }], { duration: 950, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
      return a3.finished;
    }).then(() => { if (!dead) setIntro(false); }).catch(() => { if (!dead) setIntro(false); });
    return () => { dead = true; a1.cancel(); a2?.cancel(); a3?.cancel(); };
  }, [intro]);
  const navRef = useRef<HTMLElement>(null);
  const [navBox, setNavBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = navRef.current; if (!el) return;
    const f = () => setNavBox({ w: el.offsetWidth, h: el.offsetHeight });
    f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect();
  }, []);
  const bodies = useRef<Body[]>([]);
  const dragRef = useRef({ x: 0, y: 0 });
  const grab = useRef<Body | null>(null);
  const raf = useRef(0);
  const [, tick] = useState(0);
  const [variant, setVariant] = useState<Record<number, number>>({});
  const [pop, setPop] = useState(-1);
  const L = LAYOUTS[port ? "port" : "land"];

  useEffect(() => {
    const f = () => setPort(window.innerWidth / window.innerHeight < 0.9);
    f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f);
  }, []);
  useEffect(() => { const v = video.current; if (!v) return; if (active) v.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); else { v.pause(); setPlaying(false); } }, [active]);
  useEffect(() => { fetch("/assets/gioi-thieu/videos.json").then((r) => r.json()).then(setClips).catch(() => {}); }, []);
  // màn hình TV tự đổi cảnh mỗi 5 giây: logo ⇄ 6 khung video dịch vụ (dừng khi đang chiếu phim giới thiệu)
  useEffect(() => {
    if (scene === "film" || !active) return;
    const id = window.setInterval(() => setScene((s) => (s === "logo" ? "grid" : "logo")), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [scene, active]);
  const leave = () => {
    setZoom(false);
    if (scene === "film") { const v = video.current; if (v) { v.loop = true; v.src = VIDEO; v.play().catch(() => {}); } setScene("logo"); setMuted(true); }
  };
  const startFilm = (c: Clip | undefined = film) => {
    const v = video.current; if (!v || !c) return;
    setScene("film"); setZoom(true); setMuted(false);
    v.loop = false; v.src = c.file; v.muted = false; v.currentTime = 0; v.play().catch(() => {});
  };
  const onEnded = () => { if (scene === "film") leave(); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });
  useEffect(() => { if (video.current) video.current.muted = !zoom || muted; }, [zoom, muted]);

  const step = useCallback(function loop(last = performance.now()) {
    const now = performance.now(); const dt = Math.min(0.033, (now - last) / 1000);
    let busy = false;
    const all = bodies.current;
    for (const b of all) {
      if (b.held) { b.lift += (HOLD - b.lift) * 0.35; busy = true; continue; }
      let sl = 0;
      if (b.base >= 0) {
        const o = all.find((q) => q.id === b.base);
        if (!o || o.held || Math.abs(b.gx - o.gx) > 0.55 * o.w * scaleAt(o.gy) || Math.abs(b.gy - o.gy) > 26) b.base = -1;
        else sl = o.lift + bodyH(o) * 0.78;
      }
      if (b.lift > sl + 0.3 || b.vy !== 0) {
        busy = true; b.vy += GRAV * dt; b.lift -= b.vy * dt;
        if (b.lift <= sl) { b.lift = sl; b.vy = b.vy > 260 ? -b.vy * 0.32 : 0; }
      } else if (b.lift < sl) b.lift = sl;
    }
    tick((n) => n + 1);
    raf.current = busy ? requestAnimationFrame(() => loop(now)) : 0;
  }, []);
  const wake = useCallback(() => { if (!raf.current) raf.current = requestAnimationFrame(() => step()); }, [step]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => {
    bodies.current = L.set.map((p, i) => ({ p, i })).filter(({ p }) => p.mv).map(({ p, i }) => ({ id: i, img: p.img ?? "", w: p.w, ratio: 1, gx: p.x, gy: p.y, lift: 0, vy: 0, held: false, base: -1, off: { x: 0, y: 0 }, flip: p.flip }));
    dragRef.current = { x: 0, y: 0 }; setDrag({ x: 0, y: 0 }); setVariant({}); tick((n) => n + 1);
  }, [L]);
  const onTable = (b: Body) => { const c = { x: L.tt.x + dragRef.current.x, y: L.tt.y + dragRef.current.y }; return ((b.gx - c.x) / L.tt.rx) ** 2 + ((b.gy - c.y) / L.tt.ry) ** 2 <= 1; };

  const items = useMemo(() => TIERS.map((t, i) => ({ t, i, its: L.items[t.id] ?? [] })), [L]);
  const open = (path: string) => nav(path);
  const throwing = useRef(false);
  const [throwTier, setThrowTier] = useState(-1);
  /** Bấm một mục: đồ trong mục bị ném ra giữa màn hình (từ nhỏ thành to, xoay), rồi tan biến để lộ trang tương ứng. */
  const fling = (tierId: string, i: number, path: string) => {
    if (throwing.current) return;
    const els = Array.from(document.querySelectorAll<HTMLImageElement>(`[data-tier="${tierId}"] .of-item`));
    if (!els.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { open(path); return; }
    throwing.current = true; setThrowTier(i);
    const W = window.innerWidth, H = window.innerHeight, n = els.length;
    const done: Promise<unknown>[] = [];
    els.forEach((el, k) => {
      const r = el.getBoundingClientRect(); if (r.width < 2) return;
      const c = document.createElement("img"); c.src = el.src; c.alt = ""; c.draggable = false;
      Object.assign(c.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, zIndex: "99999", pointerEvents: "none", transformOrigin: "50% 50%", willChange: "transform, opacity, filter", filter: "drop-shadow(0 18px 18px #0009)" });
      document.body.appendChild(c); el.style.visibility = "hidden";
      const spread = Math.min(W * 0.16, 190), tx = W / 2 + (k - (n - 1) / 2) * spread, ty = H / 2 + ((k % 2) - 0.5) * H * 0.07;
      const dx = tx - (r.left + r.width / 2), dy = ty - (r.top + r.height / 2);
      const S = Math.min((W * 0.3) / r.width, (H * 0.46) / r.height), turn = (k % 2 ? -1 : 1) * (540 + k * 90), arc = -Math.min(H * 0.22, 180);
      const delay = k * 55;
      // một chuyển động liền mạch: bay vòng cung, to dần, lướt qua tâm và lao thẳng về phía người xem rồi tan — không dừng lại giữa chừng
      const fly = c.animate([
        { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1, filter: "drop-shadow(0 18px 18px #0009) blur(0px)", offset: 0 },
        { transform: `translate(${dx * 0.3}px, ${dy * 0.3 + arc}px) scale(${S * 0.42}) rotate(${turn * 0.3}deg)`, opacity: 1, filter: "drop-shadow(0 18px 18px #0009) blur(0px)", offset: 0.3 },
        { transform: `translate(${dx}px, ${dy}px) scale(${S}) rotate(${turn * 0.8}deg)`, opacity: 1, filter: "drop-shadow(0 18px 18px #0009) blur(0px)", offset: 0.66 },
        { transform: `translate(${dx * 1.05}px, ${dy * 1.05}px) scale(${S * 2.7}) rotate(${turn * 1.2}deg)`, opacity: 0, filter: "blur(20px)", offset: 1 },
      ], { duration: 1250, delay, easing: "cubic-bezier(.4,.05,.6,1)", fill: "forwards" });
      done.push(fly.finished.then(() => c.remove()).catch(() => c.remove()));
    });
    // đồ vừa tới giữa màn hình thì mở trang; lớp tối mở thủng tròn lan rộng từ tâm để lộ trang mới, đồ tan biến cùng lúc
    window.setTimeout(() => {
      nav(path); throwing.current = false;
      const veil = document.createElement("div"); veil.className = "of-veil"; document.body.appendChild(veil);
      const ring = document.createElement("div"); ring.className = "of-ring"; document.body.appendChild(ring);
      const open = veil.animate([{ ["--ofr" as string]: "0px" }, { ["--ofr" as string]: "165vmax" }], { duration: 1000, easing: "cubic-bezier(.3,0,.15,1)", fill: "forwards" });
      ring.animate([{ width: "0px", height: "0px", opacity: 0.95 }, { width: "330vmax", height: "330vmax", opacity: 0 }], { duration: 1100, easing: "cubic-bezier(.35,0,.15,1)", fill: "forwards" });
      for (let q = 0; q < 18; q++) {
        const d = document.createElement("i"); d.className = "of-spark"; document.body.appendChild(d);
        const a = (q / 18) * Math.PI * 2 + Math.random() * 0.3, dist = Math.min(W, H) * (0.3 + Math.random() * 0.45);
        d.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist}px)) scale(.2)`, opacity: 0 }], { duration: 800 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }).finished.then(() => d.remove()).catch(() => d.remove());
      }
      open.finished.then(() => { veil.remove(); ring.remove(); }).catch(() => { veil.remove(); ring.remove(); });
    }, 430);
    void done;
  };

  const onTier = (i: number, path: string, e: React.MouseEvent) => {
    if (zoom) return;
    e.preventDefault();
    // cảm ứng: chạm lần đầu thì lấy đồ ra, chạm lần hai mới mở
    if ((e.nativeEvent as PointerEvent).pointerType === "touch" && tapped.current !== i) { tapped.current = i; setHot(i); return; }
    fling(TIERS[i].id, i, path);
  };

  const toPlate = (e: { clientX: number; clientY: number }) => {
    const r = stage.current!.getBoundingClientRect(); const k = L.w / r.width;
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k, k };
  };
  // kéo cả bộ bàn ghế (đồ đang nằm trên mặt bàn đi theo bàn)
  const down = (e: React.PointerEvent) => { if (zoom) return; dragging.current = { sx: e.clientX, sy: e.clientY, ox: dragRef.current.x, oy: dragRef.current.y, on: false }; };
  const move = (e: React.PointerEvent) => {
    const d = dragging.current; if (!d || !stage.current) return;
    if (!d.on) { if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 5) return; d.on = true; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* */ } }
    const k = L.w / stage.current.getBoundingClientRect().width;
    const nx = Math.max(-L.drag.x, Math.min(L.drag.x, d.ox + (e.clientX - d.sx) * k)), ny = Math.max(-L.drag.y, Math.min(L.drag.y, d.oy + (e.clientY - d.sy) * k));
    const dx = nx - dragRef.current.x, dy = ny - dragRef.current.y;
    for (const b of bodies.current) if (!b.held && onTable(b)) { b.gx += dx; b.gy += dy; }
    dragRef.current = { x: nx, y: ny }; setDrag({ x: nx, y: ny });
  };
  const up = () => { dragging.current = null; };
  // đồ trên bàn: nhấc lên bằng chuột, thả ra thì rơi, đặt lên nhau được
  const itemDown = (e: React.PointerEvent, b: Body) => {
    if (zoom) return; e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId);
    const q = toPlate(e); b.off = { x: q.x - b.gx, y: q.y - b.gy }; b.held = true; b.base = -1; b.vy = 0; grab.current = b; wake();
  };
  const itemMove = (e: React.PointerEvent) => {
    const b = grab.current; if (!b || !stage.current) return; e.stopPropagation();
    const q = toPlate(e); b.gx = Math.max(60, Math.min(L.w - 60, q.x - b.off.x)); b.gy = Math.max(GY_MIN, Math.min(GY_MAX, q.y - b.off.y));
  };
  const itemUp = (e: React.PointerEvent) => {
    const b = grab.current; if (!b) return; e.stopPropagation(); grab.current = null; b.held = false;
    let best: Body | null = null, top = 0;
    for (const o of bodies.current) {
      if (o === b || o.held || o.base === b.id) continue;
      if (Math.abs(b.gx - o.gx) < 0.42 * o.w * scaleAt(o.gy) && Math.abs(b.gy - o.gy) < 22) { const t = o.lift + bodyH(o) * 0.78; if (t > top) { top = t; best = o; } }
    }
    b.base = best ? best.id : -1; wake();
  };
  const variantOf = (p: Placed, i: number) => { const list = [p.img ?? "", ...(p.alts ?? [])]; return list[(variant[i] ?? 0) % list.length]; };
  const swap = (i: number) => { setVariant((v) => ({ ...v, [i]: (v[i] ?? 0) + 1 })); setPop(i); window.setTimeout(() => setPop(-1), 420); };

  const togglePlay = () => { const v = video.current; if (!v) return; if (v.paused) { v.play(); setPlaying(true); } else { v.pause(); setPlaying(false); } };

  return (
    <div className={`of${zoom ? " is-zoom" : ""}${port ? " is-port" : ""}${throwTier >= 0 ? " is-throw" : ""}`} aria-label="Văn phòng 3D iKova">
      <div className="of-view">
        <div ref={stage} className="of-stage" style={{ aspectRatio: `${L.w} / ${L.h}`, ["--ar" as string]: L.w / L.h, ["--ofw" as string]: L.w, transformOrigin: `${(L.tv.x + L.tv.w / 2) / L.w * 100}% ${(L.tv.y + L.tv.h / 2) / L.h * 100}%` }}>
          <img className="of-plate" src={A + L.plate} alt="" draggable={false} />

          {L.plants.map((p, i) => <img key={i} className="of-part" src={A + (p.img ?? "cn-11") + ".webp"} alt="" draggable={false} style={place(p, L)} />)}

          {/* TV: video chính, bấm để zoom lại gần */}
          <div className={`of-tv${scene === "film" ? " is-film" : ""}`} style={{ left: pct(L.tv.x, L.w), top: pct(L.tv.y, L.h), width: pct(L.tv.w, L.w), height: pct(L.tv.h, L.h) }}>
            <video ref={video} src={VIDEO} loop muted playsInline preload="auto" onEnded={onEnded} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
            <img className={`of-tv-logo${scene === "logo" ? " on" : ""}`} src="/assets/img/logo-ikova-mark.webp" alt="" draggable={false} />
            <div className={`of-tv-grid${scene === "grid" ? " on" : ""}`}>
              {scene === "grid" && tiles.map((c) => (
                <button key={c.id} type="button" className="of-tile" onClick={() => startFilm(c)} aria-label={`Xem video ${c.short}`}>
                  <video src={c.file} muted loop autoPlay playsInline preload="metadata" />
                  <span>{c.short}</span>
                </button>
              ))}
            </div>
            {scene !== "film" && <button type="button" className="of-intro" onClick={() => startFilm()}>Giới thiệu</button>}
            <button type="button" className="of-tv-hit" aria-label="Xem gần màn hình TV" onClick={() => setZoom(true)} tabIndex={zoom ? -1 : 0} />
            <div className="of-tv-ui">
              <span className="of-tv-name">iKova — Ideas · Spaces · Solutions</span>
              <button type="button" onClick={() => setMuted((m) => !m)} aria-label="Bật/tắt tiếng">{muted ? "🔇" : "🔊"}</button>
              <button type="button" onClick={() => video.current?.requestFullscreen?.()} aria-label="Toàn màn hình">⛶</button>
            </div>
          </div>

          {/* kệ: vùng bắt chuột + nhãn + đồ trên kệ */}
          {items.map(({ t, i, its }) => {
            const h = L.hit[t.id];
            return (
              <div key={t.id} data-tier={t.id} className={`of-tier${hot === i && !zoom ? " is-hot" : ""}`}>
                {its.map((p, n) => (
                  <img key={n} className="of-item" src={A + p.img + ".webp"} alt="" draggable={false}
                    style={{ ...place(p, L, `translate3d(var(--dx),var(--dy),var(--dz)) rotateY(var(--ry)) rotateZ(var(--rz)) scale(var(--s))`), ["--i" as string]: n, ["--fdx" as string]: `${(p.fly?.dx ?? -h.side * 0.12) * 100}%`, ["--fdy" as string]: `${(p.fly?.dy ?? -0.22) * 100}%`, ["--fdz" as string]: `${p.fly?.dz ?? 90}px`, ["--fry" as string]: `${p.fly?.ry ?? (h.side < 0 ? 16 : -16)}deg`, ["--frz" as string]: `${p.fly?.rz ?? 0}deg`, ["--fs" as string]: p.fly?.s ?? 1.35 }} />
                ))}
                <a href={t.path} className="of-hit" aria-label={`${t.title}: ${t.sub}`} style={{ left: pct(h.x, L.w), top: pct(h.y, L.h), width: pct(h.w, L.w), height: pct(h.h, L.h) }}
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") setHot(i); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setHot(-1); }}
                  onFocus={() => setHot(i)} onBlur={() => setHot(-1)} onClick={(e) => onTier(i, t.path, e)} />
              </div>
            );
          })}

          {/* tiêu đề kệ: chữ nổi 3D bằng đồng, gắn trên bảng tên uốn theo độ cong của tủ */}
          <svg className="of-labels" viewBox={`0 0 ${L.w} ${L.h}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="bronze" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f7e2b4" /><stop offset=".36" stopColor="#d4a85f" /><stop offset=".72" stopColor="#9b6c2f" /><stop offset="1" stopColor="#6d4a1c" />
              </linearGradient>
              <filter id="lblur" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="9" /></filter>
              {TIERS.map((t, i) => { const l = L.lab[t.id]; return <path key={t.id} id={`lp-${i}`} d={`M${l.x0},${l.y0} Q${l.cx},${l.cy} ${l.x1},${l.y1}`} />; })}
            </defs>
            {TIERS.map((t, i) => {
              const l = L.lab[t.id]; const fs = l.fs; const d = `M${l.x0},${l.y0} Q${l.cx},${l.cy} ${l.x1},${l.y1}`; const dy = fs * 0.5; const pw = fs * (port ? 2.1 : 3.0);
              const title = port ? t.title.split(" & ")[0].replace("MENU / PRINT", "MENU") : t.title;
              const font = { fontFamily: "var(--sans)", fontWeight: 800, fontSize: fs, letterSpacing: "0.09em" } as const;
              return (
                <g key={t.id} className={`of-lab${hot === i && !zoom ? " is-hot" : ""}`}>
                  <text fill="url(#bronze)" stroke="#f3dba6" strokeWidth=".55" style={font} textAnchor={i >= 3 ? "end" : "start"}><textPath href={`#lp-${i}`} startOffset={i >= 3 ? "100%" : "0"}>{title}</textPath></text>
                </g>
              );
            })}
          </svg>

          {/* bàn ghế tháo rời: kéo để dời chỗ, bấm đúp để đổi kiểu */}
          <div className="of-set" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            style={{ transform: `translate(${(drag.x / L.w) * 100}%, ${(drag.y / L.h) * 100}%)` }}>
            {L.set.map((p, i) => p.mv ? null : (
              <img key={i} className={`of-part of-swap${pop === i ? " is-pop" : ""}`} src={A + variantOf(p, i) + ".webp"} alt="" draggable={false} style={{ ...place(p, L), zIndex: Math.round(p.y) }} onDoubleClick={() => swap(i)} />
            ))}
          </div>

          {/* đồ trên bàn: vật lý 2.5D */}
          {bodies.current.map((b) => {
            const sc = scaleAt(b.gy); const lifted = b.held || b.lift > 1; const on = onTable(b);
            const z = on ? 930 + Math.round(b.gy) / 10 : Math.round(b.gy);
            return (
              <Fragment key={b.id}>
                <i className="of-shadow" style={{ left: pct(b.gx, L.w), top: pct(b.gy, L.h), width: pct(b.w * sc * 0.95, L.w), height: pct(11 * sc, L.h), opacity: Math.max(0.12, 0.5 - b.lift / 160), zIndex: z - 1 }} />
                <img className={`of-part of-mv${b.held ? " is-lift" : ""}`} src={A + b.img + ".webp"} alt="" draggable={false}
                  onLoad={(e) => { b.ratio = e.currentTarget.naturalHeight / e.currentTarget.naturalWidth; }}
                  style={{ left: pct(b.gx, L.w), top: pct(b.gy - b.lift, L.h), width: pct(b.w * sc, L.w), transform: `translate(-50%,-100%)${b.flip ? " scaleX(-1)" : ""}`, zIndex: z, filter: lifted ? undefined : undefined }}
                  onPointerDown={(e) => itemDown(e, b)} onPointerMove={itemMove} onPointerUp={itemUp} onPointerCancel={itemUp} />
              </Fragment>
            );
          })}
        </div>
      </div>

      {intro && <div ref={introRef} className="of-intro-fx" aria-hidden="true"><img ref={introLogo} src="/assets/img/logo-ikova-mark.webp" alt="" draggable={false} /></div>}
      <header className="of-nav" ref={navRef}>
        {navBox.w > 0 && (() => {
          // hai đầu thanh là hai cung tròn cùng bán kính, đối xứng, nghiêng theo đường viền trần
          const { w, h } = navBox; const sx = Math.min(Math.max(w * 0.12, 34), 200); const chord = Math.hypot(sx, h); const R = chord * 0.95;
          const d = `M0,0 H${w} A${R},${R} 0 0 1 ${w - sx},${h} H${sx} A${R},${R} 0 0 1 0,0 Z`;
          return <svg className="of-nav-bg" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><defs><linearGradient id="navfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14171b" /><stop offset="1" stopColor="#1c2025" /></linearGradient></defs><path d={d} fill="url(#navfill)" stroke="#8b7d63" strokeWidth="1.2" /></svg>;
        })()}
        <a className="of-logo" href="/" onClick={(e) => { e.preventDefault(); nav("/"); }}><img src="/assets/img/logo-ikova-mark.webp" alt="iKova" /></a>
        <nav aria-label="Menu chính">
          {[["Trang chủ", "/"], ["Website", "/website-app"], ["Branding", "/marketing-thiet-ke"], ["Menu / Print", "/in-an-menu"], ["Interior", "/quang-cao-khong-gian"], ["Production", "/quang-cao-khong-gian"]].map(([l, p], i) => (
            <a key={l} href={p} className={i === 0 ? "on" : ""} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); nav(p); }}>{l}</a>
          ))}
        </nav>
        <a className="of-cta" href="/marketing-thiet-ke?xem=bao-gia" onClick={(e) => { e.preventDefault(); nav("/marketing-thiet-ke?xem=bao-gia"); }}>Bảng giá</a>
      </header>
      <div className="of-tv-bar"><button type="button" onClick={leave}>← Quay lại phòng (Esc)</button></div>
      <p className="of-hint">{port ? "Chạm kệ để lấy đồ ra, chạm lần nữa để mở · chạm TV để xem gần" : "Rê chuột vào kệ để lấy đồ ra · bấm TV để xem gần · kéo bàn ghế để dời chỗ"}</p>
      {port && (
        <aside className="of-sheet" aria-label="Dịch vụ iKova">
          <span className="of-grab" aria-hidden="true" />
          <h2>Dịch vụ iKova</h2>
          <p>Chạm kệ hoặc chọn nhanh một dịch vụ.</p>
          <ul>
            {TIERS.map((t) => (
              <li key={t.id}><a href={t.path} onClick={(e) => { e.preventDefault(); nav(t.path); }}><b>{t.title.split(" & ")[0].replace("MENU / PRINT", "MENU")}</b><small>{SHORT[t.id]}</small></a></li>
            ))}
          </ul>
          <a className="of-sheet-cta" href="/marketing-thiet-ke?xem=bao-gia" onClick={(e) => { e.preventDefault(); nav("/marketing-thiet-ke?xem=bao-gia"); }}>Xem bảng giá</a>
        </aside>
      )}
    </div>
  );
}
