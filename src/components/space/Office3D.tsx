import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as THREE from "three";
import { buildChair, buildPlanter, buildRings, buildShell, buildShelfProps, buildTable, box, type Prop, type ShelfKind } from "./officeParts";

/** Văn phòng 3D iKova: kệ = dịch vụ, hover = đồ bay ra, TV = video (bấm để zoom), bàn ghế kéo thả được. */
const W = 7.4, FLOOR = -1.8, CEIL = 3.2, BACK = -8;
const TIERS: { kind: ShelfKind; side: -1 | 1; tier: number; title: string; sub: string; path: string }[] = [
  { kind: "website", side: -1, tier: 2, title: "WEBSITE", sub: "Thiết kế & phát triển website", path: "/website-app" },
  { kind: "branding", side: -1, tier: 1, title: "BRANDING", sub: "Định vị & phát triển thương hiệu", path: "/marketing-thiet-ke" },
  { kind: "menu", side: -1, tier: 0, title: "MENU / PRINT", sub: "Thiết kế menu & ấn phẩm truyền thống", path: "/in-an-menu" },
  { kind: "interior", side: 1, tier: 2, title: "INTERIOR", sub: "Thiết kế & thi công không gian", path: "/quang-cao-khong-gian" },
  { kind: "packaging", side: 1, tier: 1, title: "PACKAGING", sub: "Thiết kế bao bì & giải pháp đóng gói", path: "/in-an-menu" },
  { kind: "production", side: 1, tier: 0, title: "PRODUCTION & SIGNAGE", sub: "Sản xuất ấn phẩm & thi công nhận diện", path: "/quang-cao-khong-gian" },
];
const NAV = [["Trang chủ", "/"], ["Website", "/website-app"], ["Branding", "/marketing-thiet-ke"], ["Menu / Print", "/in-an-menu"], ["Interior", "/quang-cao-khong-gian"], ["Production", "/quang-cao-khong-gian"], ["Liên hệ", "/lien-he"]] as const;
const VIDEOS = [{ src: "/assets/video/nen-tech.mp4", name: "iKova — Ideas · Spaces · Solutions" }];
const TIER_Y = (t: number) => FLOOR + 0.5 + t * 1.45;

export default function Office3D({ active }: { active: boolean }) {
  const box3 = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLAnchorElement | null)[]>([]);
  const nav = useNavigate();
  const [zoom, setZoom] = useState(false);
  const [hot, setHot] = useState(-1);
  const [vi, setVi] = useState(0);
  const api = useRef<{ setZoom: (z: boolean) => void; setVideo: (i: number) => void; style: () => void }>({ setZoom: () => {}, setVideo: () => {}, style: () => {} });
  const goRef = useRef(nav); goRef.current = nav;

  useEffect(() => {
    const host = box3.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" }); } catch { host.dataset.fail = "1"; return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setClearColor(0x0b0805);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 60);
    const home = new THREE.Vector3(0, 0.35, 3.0), tvPos = new THREE.Vector3(0, 0.7, -3.0);
    let camTarget = home.clone();

    // ---- bộ phận tháo rời
    scene.add(buildShell(W, FLOOR, CEIL, BACK), buildRings(CEIL));
    for (const s of [-1, 1]) { const p = buildPlanter(); p.position.set(s * 5.5, CEIL - 1.1, -3.2 - (s > 0 ? 0.4 : 0)); scene.add(p); }
    scene.add(new THREE.AmbientLight(0xffe2b0, 0.4));
    for (const [x, y, z, i] of [[-0.9, 2.2, -3.6, 12], [0.8, 2.0, -4.3, 9], [0, 1.2, -7.2, 14]] as const) { const l = new THREE.PointLight(0xffc77a, i, 14, 1.6); l.position.set(x, y, z); scene.add(l); }

    // ---- TV (video chính + logo)
    const video = document.createElement("video");
    video.src = VIDEOS[0].src; video.loop = true; video.muted = true; video.playsInline = true; video.crossOrigin = "anonymous";
    const vTex = new THREE.VideoTexture(video); vTex.colorSpace = THREE.SRGBColorSpace;
    const tvW = 4.6, tvH = 2.6, tvY = 0.75;
    const tv = new THREE.Mesh(new THREE.PlaneGeometry(tvW, tvH), new THREE.MeshBasicMaterial({ map: vTex, color: 0xb0a08a }));
    tv.position.set(0, tvY, BACK + 0.12);
    const frame = box(tvW + 0.28, tvH + 0.28, 0.1, new THREE.MeshStandardMaterial({ color: 0xb98a43, metalness: 0.9, roughness: 0.3 }), 0, tvY, BACK + 0.06);
    scene.add(frame, tv);
    const logoTex = new THREE.TextureLoader().load("/assets/img/logo-ikova-mark.webp"); logoTex.colorSpace = THREE.SRGBColorSpace;
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.0), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true }));
    logo.position.set(0, tvY + 0.2, BACK + 0.14); scene.add(logo);
    const play = () => { video.play().catch(() => {}); };

    // ---- kệ trống + đồ bay ra
    type Tier = { cfg: typeof TIERS[number]; group: THREE.Group; props: Prop[]; led: THREE.Mesh; hit: THREE.Mesh; k: number; anchor: THREE.Vector3 };
    const tiers: Tier[] = TIERS.map((cfg) => {
      const group = new THREE.Group();
      const y = TIER_Y(cfg.tier);
      group.position.set(cfg.side * (W / 2 - 0.05), y, -2.6);
      group.rotation.y = cfg.side < 0 ? Math.PI / 2 : -Math.PI / 2;
      // mặt kệ + vách + dải đèn LED
      const wood = new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 0.6 });
      group.add(box(5.4, 0.06, 0.95, wood, 2.7, 0, 0.42));
      const ledMat = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffbb66, emissiveIntensity: 0.6 });
      const led = box(5.3, 0.03, 0.03, ledMat, 2.7, 1.2, 0.88); group.add(led);
      group.add(box(5.4, 0.05, 0.95, wood, 2.7, 1.32, 0.42));
      const props = buildShelfProps(cfg.kind);
      for (const p of props) { p.obj.position.y = 0.03; group.add(p.obj); }
      // khối bắt chuột
      const hit = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.3, 1.1), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(2.7, 0.65, 0.5); group.add(hit);
      hit.userData.idx = TIERS.indexOf(cfg);
      scene.add(group);
      return { cfg, group, props, led, hit, k: 0, anchor: new THREE.Vector3() };
    });

    // ---- bàn ghế: thay/dịch chuyển được
    const set = new THREE.Group(); set.name = "bo-ban-ghe"; set.position.set(0, FLOOR, -4.6); set.scale.setScalar(0.78);
    const table = buildTable(); set.add(table);
    [[0, 1.75, Math.PI], [0, -1.75, 0], [1.75, 0, -Math.PI / 2], [-1.75, 0, Math.PI / 2]].forEach(([x, z, r], i) => {
      const c = buildChair(i % 2 ? 0x8d7050 : 0xa58a68); c.position.set(x, 0, z); c.rotation.y = r; set.add(c);
    });
    scene.add(set);

    // ---- kích thước
    const size = () => {
      const w = host.clientWidth || 1, h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 1 ? 74 : 52;   // điện thoại dọc: nhìn rộng hơn để thấy cả hai kệ
      camera.updateProjectionMatrix();
    };
    size(); const ro = new ResizeObserver(size); ro.observe(host);

    // ---- tương tác
    const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let hotIdx = -1; let drag = false; let drift = { x: 0, y: 0 };
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR);
    const setHot = (i: number) => { if (i !== hotIdx) { hotIdx = i; setHotState(i); } };
    const setHotState = (i: number) => { host.dataset.hot = String(i); window.dispatchEvent(new CustomEvent("office-hot", { detail: i })); };
    const pick = (cx: number, cy: number) => {
      const r = host.getBoundingClientRect();
      mouse.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
    };
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      drift = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 };
      pick(e.clientX, e.clientY);
      if (drag) { const p = new THREE.Vector3(); if (ray.ray.intersectPlane(floorPlane, p)) { set.position.x = THREE.MathUtils.clamp(p.x, -2.4, 2.4); set.position.z = THREE.MathUtils.clamp(p.z, -6.8, -2.0); } return; }
      if (zoom_) { setHot(-1); return; }
      const hits = ray.intersectObjects(tiers.map((t) => t.hit), false);
      const it = hits[0]; const idx = it ? (it.object.userData.idx as number) : -1;
      setHot(idx);
      const onTv = ray.intersectObject(tv).length > 0;
      const onSet = ray.intersectObject(set, true).length > 0;
      host.style.cursor = idx >= 0 || onTv ? "pointer" : onSet ? "grab" : "";
    };
    let zoom_ = false;
    const onDown = (e: PointerEvent) => {
      if (zoom_) return;
      pick(e.clientX, e.clientY);
      if (ray.intersectObject(set, true).length > 0 && ray.intersectObject(tv).length === 0 || (ray.intersectObject(set, true).length > 0)) { drag = true; host.style.cursor = "grabbing"; host.setPointerCapture(e.pointerId); }
    };
    const onUp = (e: PointerEvent) => { if (drag) { drag = false; host.style.cursor = ""; try { host.releasePointerCapture(e.pointerId); } catch { /* */ } } };
    const onClick = (e: MouseEvent) => {
      if (drag) return;
      pick(e.clientX, e.clientY);
      if (zoom_) return;
      if (ray.intersectObject(tv).length > 0) { api.current.setZoom(true); return; }
      const hit = ray.intersectObjects(tiers.map((t) => t.hit), false)[0];
      if (hit) goRef.current(TIERS[hit.object.userData.idx as number].path);
    };
    host.addEventListener("pointermove", onMove); host.addEventListener("pointerdown", onDown); window.addEventListener("pointerup", onUp); host.addEventListener("click", onClick);

    api.current.setZoom = (z) => { zoom_ = z; camTarget = z ? tvPos.clone() : home.clone(); setZoom(z); if (z) { video.muted = false; play(); } else video.muted = true; };
    api.current.setVideo = (i) => { video.src = VIDEOS[i].src; play(); };

    // ---- vòng vẽ
    let raf = 0, t0 = performance.now(), live = true;
    const tmp = new THREE.Vector3();
    const frameFn = () => {
      raf = requestAnimationFrame(frameFn);
      if (!live) return;
      const t = (performance.now() - t0) / 1000;
      camera.position.lerp(tmp.set(camTarget.x + drift.x * 0.35, camTarget.y - drift.y * 0.18 + Math.sin(t * 0.4) * 0.03, camTarget.z), 0.06);
      camera.lookAt(zoom_ ? 0 : drift.x * 0.4, zoom_ ? tvY : 0.2, BACK);
      tiers.forEach((tr, i) => {
        const on = i === hotIdx && !zoom_;
        tr.k += ((on ? 1 : 0) - tr.k) * 0.12;
        const e = tr.k * tr.k * (3 - 2 * tr.k);
        tr.props.forEach((p, n) => {
          const s = THREE.MathUtils.clamp(e * 1.25 - n * 0.05, 0, 1);
          p.obj.position.lerpVectors(p.home, p.fly, s);
          p.obj.position.y = 0.03 + s * 0.45 + Math.sin(t * 1.6 + n) * 0.02 * s;
          p.obj.rotation.y = p.spin * s * 2 + (on ? t * 0.6 : 0) * s;
          p.obj.scale.setScalar(1 + 0.22 * s);
        });
        (tr.led.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.6 + e * 2.2;
        tr.anchor.set(0.9, 1.4, 0.7); tr.group.localToWorld(tr.anchor);
        const el = labels.current[i];
        if (el) { const p = tr.anchor.clone().project(camera); const r = host.getBoundingClientRect(); el.style.transform = `translate(${(p.x * 0.5 + 0.5) * r.width}px, ${(-p.y * 0.5 + 0.5) * r.height}px) translate(-50%, -100%)`; el.style.opacity = zoom_ ? "0" : "1"; }
      });
      const s = 1 + Math.sin(t * 1.2) * 0.01; logo.scale.setScalar(s);
      renderer.render(scene, camera);
    };
    frameFn();
    const vis = () => { live = !document.hidden; if (live) play(); else video.pause(); };
    document.addEventListener("visibilitychange", vis); play();
    host.dataset.ready = "1";
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && zoom_) api.current.setZoom(false); };
    window.addEventListener("keydown", esc);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener("visibilitychange", vis); window.removeEventListener("keydown", esc); window.removeEventListener("pointerup", onUp);
      host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerdown", onDown); host.removeEventListener("click", onClick);
      video.pause(); video.removeAttribute("src"); video.load();
      scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((x) => x.dispose()); });
      vTex.dispose(); logoTex.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, []);

  useEffect(() => { const f = (e: Event) => setHot((e as CustomEvent).detail); window.addEventListener("office-hot", f); return () => window.removeEventListener("office-hot", f); }, []);
  useEffect(() => { if (!active) api.current.setZoom(false); }, [active]);

  return (
    <div className={`of${zoom ? " is-zoom" : ""}`} aria-label="Văn phòng 3D iKova">
      <div className="of-stage" ref={box3} />
      <OfficeNav />
      {TIERS.map((t, i) => (
        <a key={t.kind} ref={(el) => { labels.current[i] = el; }} href={t.path} className={`of-label${hot === i ? " is-hot" : ""}`}
          onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); nav(t.path); }}>
          <b>{t.title}</b><small>{t.sub}</small>
        </a>
      ))}
      <div className="of-tv-bar" aria-hidden={!zoom}>
        {VIDEOS.map((v, i) => <button key={v.src} type="button" className={i === vi ? "on" : ""} onClick={() => { setVi(i); api.current.setVideo(i); }}>{v.name}</button>)}
        <button type="button" className="of-back" onClick={() => api.current.setZoom(false)}>← Quay lại phòng (Esc)</button>
      </div>
      <p className="of-hint">Rê chuột vào kệ để lấy đồ ra · bấm màn hình TV để xem gần · kéo bàn ghế để dời chỗ</p>
    </div>
  );
}

/** Thanh menu — bộ phận rời, chữ dựng bằng code. */
export function OfficeNav() {
  const nav = useNavigate();
  return (
    <header className="of-nav">
      <a className="of-logo" href="/" onClick={(e) => { e.preventDefault(); nav("/"); }}><img src="/assets/img/logo-ikova-mark.webp" alt="iKova" /></a>
      <nav aria-label="Menu chính">
        {NAV.map(([l, p], i) => <a key={l} href={p} className={i === 0 ? "on" : ""} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); nav(p); }}>{l}</a>)}
      </nav>
      <a className="of-cta" href="/dat-hang" onClick={(e) => { e.preventDefault(); nav("/dat-hang"); }}>Đặt tư vấn ngay →</a>
    </header>
  );
}
