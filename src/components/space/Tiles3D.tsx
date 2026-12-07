import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as THREE from "three";
import type { Geometry, PortalId } from "../../lib/geometry";
import { ASSETS } from "../../lib/assets";
import { PORTALS } from "../../lib/portals";
import { menuOf, slug } from "../../content/pools";
import { SITES } from "../../content/services";
import studio from "../../content/studio.json";
import { useMotionPaused } from "../../lib/motionStore";
import Room, { SPEED, tileOf, wallLayout } from "./Room";

/**
 * Căn phòng trưng bày bằng KHỐI 3D THẬT: mỗi sản phẩm là một khối nằm trên mặt tường, khối lồi khối lõm.
 * Rê chuột: khối được đẩy ra, xoay mặt về phía người xem như sắp lấy khỏi kệ. Bấm: khối bay ra rồi mở đúng sản phẩm.
 * Cảm ứng: chạm lần 1 đẩy ra, chạm lần 2 mở. Một camera, một nguồn sáng (từ phía tường logo) cho cả phòng.
 */
const ORDER: PortalId[] = ["marketing", "design", "webapp", "print"];
/** mức lồi của các khối (px ở màn cao 880) — bố cục cố định, không ngẫu nhiên, không nhấp nhô */
const LEVELS = [22, 22];                         // mọi khối nổi đều một mức, không cao thấp so le

function info(portal: PortalId, src: string): { name: string; kind: string; path: string } {
  const base = PORTALS.find((p) => p.id === portal)!;
  const to = (service: string) => `${base.path}?sp=${slug(service)}`;
  const menu = menuOf(src);
  if (menu) return { name: menu.brand, kind: menu.service, path: to(menu.service) };
  const site = SITES.find((s) => s.img === src);
  if (portal === "webapp") return { name: site?.name ?? "Website mẫu", kind: site?.kind ?? "Website & app", path: to("Website thông minh + Agent chăm sóc khách hàng") };
  for (const [service, list] of Object.entries(studio as Record<string, { img: string; name: string }[]>)) {
    const hit = list.find((m) => m.img === src);
    if (hit) return { name: hit.name, kind: service, path: to(service) };
  }
  return { name: "Bộ ấn phẩm in", kind: "Mẫu tạm", path: base.path };
}

/** hệ trục của một mặt: X = chiều ngang ảnh, Y = chiều đứng ảnh, Z = hướng lồi vào trong phòng */
function basis(face: string) {
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  if (face === "floor") return [v(1, 0, 0), v(0, 0, -1), v(0, 1, 0)];
  if (face === "ceil") return [v(1, 0, 0), v(0, 0, 1), v(0, -1, 0)];
  if (face === "left") return [v(0, 0, -1), v(0, 1, 0), v(1, 0, 0)];
  return [v(0, 0, 1), v(0, 1, 0), v(-1, 0, 0)];
}

interface Tile {
  mesh: THREE.Mesh; shade: THREE.Mesh; front: THREE.MeshBasicMaterial;
  wall: number; row: number; col: number; src: string; level: number; w: number; h: number; pop: number; dip: number; t: number; u: number;
}

export default function Tiles3D({ geo, active }: { geo: Geometry; active: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const paused = useMotionPaused();
  const nav = useNavigate();
  const live = useRef({ active, paused, nav });
  live.current = { active, paused, nav };
  const wake = useRef(() => {});
  const geoRef = useRef(geo); geoRef.current = geo;
  const { W, H } = geo;

  useEffect(() => {
    const box = host.current, label = tag.current, top = over.current;
    if (!box || !label || !top || fallback) return;
    let renderer: THREE.WebGLRenderer, overlay: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
      overlay = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    }
    catch (e) { console.warn("Mặt phòng chuyển sang bản đứng yên:", e); setFallback(true); return; }
    const g = geoRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    renderer.domElement.className = "t3-canvas";
    box.appendChild(renderer.domElement);
    // lớp phủ: chỉ vẽ khối đang được rê/bấm, nằm TRÊN mọi lớp (nhãn, khung tường cuối, logo)
    overlay.setPixelRatio(dpr); overlay.setSize(W, H, false); overlay.setClearColor(0x000000, 0);
    overlay.domElement.className = "t3-canvas";
    top.appendChild(overlay.domElement);
    const topScene = new THREE.Scene();
    const topGroups: THREE.Group[] = [];
    let topDirty = false;

    const first = wallLayout("marketing", g);
    const P = first.P, D = first.D;
    const unit = Math.max(0.5, Math.min(1.35, Math.min(W, H) / 880));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050404);
    const camera = new THREE.PerspectiveCamera((2 * Math.atan(H / 2 / P) * 180) / Math.PI, W / H, 10, P + D + 2000);
    camera.position.set(0, 0, P);
    // một nguồn sáng ấm ở phía tường logo: mọi cạnh khối sáng/tối theo cùng một hướng
    scene.add(new THREE.AmbientLight(0xfff1d8, 0.55));
    const lamp = new THREE.PointLight(0xffd99a, 2.6, 0, 0);
    lamp.position.set(0, 0, -D * 0.82);
    scene.add(lamp);

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const unitPlane = new THREE.PlaneGeometry(1, 1);
    // cạnh bên: một mép đồng sáng sát mặt ảnh rồi tối dần về chân khối (nhìn ra bề dày thật)
    const sideTex = (rim: string, mid: string, foot: string, vertical: boolean, flip: boolean) => {
      const c = document.createElement("canvas"); c.width = c.height = 64;
      const x = c.getContext("2d")!;
      const grad = vertical ? x.createLinearGradient(0, flip ? 64 : 0, 0, flip ? 0 : 64) : x.createLinearGradient(flip ? 64 : 0, 0, flip ? 0 : 64, 0);
      grad.addColorStop(0, rim); grad.addColorStop(0.09, rim); grad.addColorStop(0.13, "#0d0905"); grad.addColorStop(0.2, mid); grad.addColorStop(1, foot);
      x.fillStyle = grad; x.fillRect(0, 0, 64, 64);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
    };
    const sideTextures: THREE.CanvasTexture[] = [];
    /** thứ tự mặt của hộp: +x, -x, +y, -y — mép sáng luôn nằm phía mặt ảnh (+z) */
    const sides = (rim: string, mid: string, foot: string) => ([[false, false], [false, true], [true, false], [true, true]] as const).map(([v, f]) => {
      const tx = sideTex(rim, mid, foot, v, f); sideTextures.push(tx);
      return new THREE.MeshBasicMaterial({ map: tx, toneMapped: false });
    });
    const calm = sides("#b8924e", "#3a2a15", "#110c07");
    const bright = sides("#ffe6ad", "#9a7436", "#33240f");
    const backMat = new THREE.MeshBasicMaterial({ color: 0x0b0805 });
    const skin = (set: THREE.Material[], front: THREE.Material) => [...set, front, backMat];
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x120d08, metalness: 0.2, roughness: 0.88 });
    const ribMat = new THREE.MeshStandardMaterial({ color: 0x8f6c33, metalness: 0.55, roughness: 0.42 });

    // bóng tiếp đất mềm dưới từng khối (bóng vật lý của sản phẩm, cho thấy khối đang nổi cao hay thấp)
    const sc = document.createElement("canvas"); sc.width = sc.height = 128;
    const sg = sc.getContext("2d")!;
    sg.filter = "blur(11px)"; sg.fillStyle = "#000"; sg.fillRect(20, 20, 88, 88);
    const shadeTex = new THREE.CanvasTexture(sc);

    const aniso = renderer.capabilities.getMaxAnisotropy();
    const textures = new Map<string, THREE.CanvasTexture>();
    const textureFor = (src: string, w: number, h: number) => {
      const key = `${src}|${Math.round(w)}x${Math.round(h)}`;
      let tex = textures.get(key);
      if (tex) return tex;
      const k = Math.min(dpr * 1.25, 1024 / Math.max(w, h));
      const c = document.createElement("canvas");
      c.width = Math.max(64, Math.round(w * k)); c.height = Math.max(64, Math.round(h * k));
      const x = c.getContext("2d")!;
      x.fillStyle = "#15110b"; x.fillRect(0, 0, c.width, c.height);
      tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = aniso;
      textures.set(key, tex);
      const made = tex;
      const img = new Image();
      img.onload = () => {
        x.imageSmoothingQuality = "high";
        x.drawImage(img, 0, 0, c.width, c.height);
        // viền đồng vẽ sẵn trong ảnh để được lọc cùng ảnh, không răng cưa
        const b = Math.max(3, 3.2 * k);
        x.lineWidth = b; x.strokeStyle = "#caa862"; x.strokeRect(b / 2, b / 2, c.width - b, c.height - b);
        x.lineWidth = Math.max(1, k); x.strokeStyle = "#fff0c6aa"; x.strokeRect(b * 1.6, b * 1.6, c.width - b * 3.2, c.height - b * 3.2);
        made.needsUpdate = true; wake.current();
      };
      img.src = tileOf(src);
      return tex;
    };

    const walls = ORDER.map((id) => {
      const L = wallLayout(id, g);
      const span = L.side ? H : W;
      const inset = 32 * unit;           // chừa góc phòng để khối hai mặt kề nhau không xuyên vào nhau
      const cross = L.side || L.cross < 4 ? 1 : 2;       // ít ô, ô to
      const period = Math.max(4, Math.ceil(L.imgs.length / cross));
      const cell = (span - inset * 2) / cross;
      const alongRaw = L.along * 1.7;
      const rows = Math.ceil((Math.ceil(D / alongRaw) + 2) / period) * period;
      const [ax, ay, az] = basis(L.face);
      const group = new THREE.Group();
      group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax, ay, az));
      scene.add(group);
      const tg = new THREE.Group(); tg.quaternion.copy(group.quaternion); topScene.add(tg); topGroups.push(tg);
      // gốc toạ độ của mặt: tâm mép gần
      group.position.set(L.face === "left" ? -W / 2 : L.face === "right" ? W / 2 : 0, L.face === "floor" ? -H / 2 : L.face === "ceil" ? H / 2 : 0, 0);
      tg.position.copy(group.position);
      // dấu chiều sâu theo trục Y hoặc X cục bộ
      const depthSign = L.face === "floor" || L.face === "left" ? 1 : -1;

      const base = new THREE.Mesh(unitPlane, baseMat);
      base.scale.set(L.side ? D + 400 : span, L.side ? span : D + 400, 1);
      base.position.set(L.side ? depthSign * (D / 2 - 100) : 0, L.side ? 0 : depthSign * (D / 2 - 100), -2);
      group.add(base);
      // gờ đồng chạy dọc chiều sâu giữa các hàng cột: nhìn rõ khung kệ
      for (let c = 0; c <= cross; c++) {
        const rib = new THREE.Mesh(unitBox, ribMat);
        const u = -span / 2 + inset + c * cell;
        rib.scale.set(L.side ? D : 3, L.side ? 3 : D, 12 * unit);
        rib.position.set(L.side ? (depthSign * D) / 2 : u, L.side ? u : (depthSign * D) / 2, 4 * unit);
        group.add(rib);
      }
      return { id, L, cross, period, span, inset, cell, rows, along: alongRaw, group, depthSign, offset: 0, speed: 1 };
    });

    const tiles: Tile[] = [];
    walls.forEach((wall, wi) => {
      const { L, cell, rows, along, cross, period } = wall;
      const imgs = ASSETS.slides[wall.id];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cross; c++) {
          const pr = r % period;
          const src = imgs[(pr * cross + c) % imgs.length];
          const gapA = 32 * unit, gapC = 32 * unit; // khe giữa các khối bằng nhau cả hai chiều
          const w = (L.side ? along : cell) - (L.side ? gapA : gapC) * 2;
          const h = (L.side ? cell : along) - (L.side ? gapC : gapA) * 2;
          const front = new THREE.MeshBasicMaterial({ map: textureFor(src, w, h), toneMapped: false });
          const mesh = new THREE.Mesh(unitBox, skin(calm, front));
          const shade = new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({ map: shadeTex, transparent: true, depthWrite: false, opacity: 0.8 }));
          wall.group.add(shade, mesh);
          // cột đếm từ trên xuống ở tường bên, từ trái sang ở trần/sàn
          const u = (L.side ? 1 : -1) * (wall.span / 2 - wall.inset - cell * (c + 0.5));
          const tile: Tile = { mesh, shade, front, wall: wi, row: r, col: c, src, level: LEVELS[(pr + c + wi) % 2] * unit, w, h, pop: 0, dip: 0, t: 0, u };
          mesh.userData.tile = tile;
          tiles.push(tile);
        }
      }
    });

    let hot: Tile | null = null;
    let lift: { tile: Tile; from: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3; at: number; path: string } | null = null;
    const toCam = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), faceQ = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), world = new THREE.Vector3();

    const place = (tile: Tile) => {
      const wall = walls[tile.wall];
      const loop = wall.rows * wall.along;
      tile.t = ((((tile.row * wall.along - wall.offset) % loop) + loop) % loop) - wall.along;
      const centre = wall.depthSign * (tile.t + wall.along / 2);
      const x = wall.L.side ? centre : tile.u, y = wall.L.side ? tile.u : centre;
      const front = tile.level + tile.pop * 150 * unit - tile.dip * 18 * unit;
      const thick = tile.level + 8 + tile.pop * 18 * unit;
      const grow = 1 + tile.pop * 0.07;
      tile.mesh.position.set(x, y, front - thick / 2);
      tile.mesh.scale.set(tile.w * grow, tile.h * grow, thick);
      tile.mesh.quaternion.identity();
      if (tile.pop > 0.001) {
        // xoay mặt khối dần về phía người xem
        world.set(x, y, front).applyQuaternion(wall.group.quaternion).add(wall.group.position);
        toCam.copy(camera.position).sub(world).normalize().applyQuaternion(tmpQ.copy(wall.group.quaternion).invert());
        faceQ.setFromUnitVectors(Z, toCam);
        tile.mesh.quaternion.slerp(faceQ, tile.pop * 0.34);
      }
      const spread = 1.06 + front / (260 * unit);
      tile.shade.position.set(x, y, -1);
      tile.shade.scale.set(tile.w * spread + 14, tile.h * spread + 14, 1);
      (tile.shade.material as THREE.MeshBasicMaterial).opacity = 0.85 - tile.pop * 0.3;
      const depth = Math.min(1, Math.max(0, tile.t / D));
      tile.front.color.setScalar(Math.min(1.18, 1 - depth * 0.46 + tile.pop * 0.3));
      tile.mesh.visible = tile.shade.visible = tile.t < D + wall.along;
    };

    const showTag = () => {
      if (!hot || lift) { label.classList.remove("on"); return; }
      const wall = walls[hot.wall];
      hot.mesh.updateWorldMatrix(true, false);
      const pts = [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([a, b]) => new THREE.Vector3(a, b, 0.5).applyMatrix4(hot!.mesh.matrixWorld).project(camera));
      const xs = pts.map((p) => ((p.x + 1) / 2) * W), ys = pts.map((p) => ((1 - p.y) / 2) * H);
      const meta = info(wall.id, hot.src);
      if (label.dataset.src !== hot.src) {
        label.dataset.src = hot.src;
        label.querySelector("b")!.textContent = meta.name;
        label.querySelector("span")!.textContent = meta.kind;
      }
      const lw = label.offsetWidth, lh = label.offsetHeight;
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      let y = Math.max(...ys) + 10;
      if (y + lh > H - 74) y = Math.min(...ys) - lh - 10;
      label.style.transform = `translate(${Math.round(Math.min(W - lw - 8, Math.max(8, cx - lw / 2)))}px, ${Math.round(Math.min(H - lh - 8, Math.max(8, y)))}px)`;
      label.classList.add("on");
    };

    let raf = 0, last = performance.now(), dead = false;
    const frame = (now: number) => {
      raf = 0;
      if (dead) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      const { active: on, paused: still } = live.current;
      const ease = still ? 1 : 1 - Math.exp(-dt * 11);
      walls.forEach((wall, i) => {
        // mặt đang được chọn đứng lại để với tới ô, các mặt khác vẫn trôi chậm
        wall.speed += ((hot?.wall === i || lift ? 0 : 1) - wall.speed) * (still ? 1 : 1 - Math.exp(-dt * 7));
        if (on && !still) wall.offset += SPEED * dt * wall.speed;
      });
      for (const tile of tiles) {
        if (lift?.tile === tile) continue;
        const near = hot && hot !== tile && hot.wall === tile.wall && Math.abs(hot.col - tile.col) <= 1 && Math.abs(hot.t - tile.t) <= walls[tile.wall].along * 1.2;
        tile.pop += ((hot === tile ? 1 : 0) - tile.pop) * ease;
        tile.dip += ((near ? 1 : 0) - tile.dip) * ease;
        place(tile);
      }
      if (lift) {
        const k = Math.min(1, (now - lift.at) / 560), e = 1 - Math.pow(1 - k, 3);
        const m = lift.tile.mesh;
        const fit = Math.min((W * 0.62) / lift.tile.w, (H * 0.62) / lift.tile.h);
        const goal = new THREE.Vector3(0, 0, P * 0.12), shrink = (P - goal.z) / P;
        m.position.lerpVectors(lift.from, goal, e);
        m.quaternion.slerpQuaternions(lift.q, new THREE.Quaternion(), e);
        m.scale.set(THREE.MathUtils.lerp(lift.s.x, lift.tile.w * fit * shrink, e), THREE.MathUtils.lerp(lift.s.y, lift.tile.h * fit * shrink, e), THREE.MathUtils.lerp(lift.s.z, 22, e));
        lift.tile.front.color.setScalar(1.05);
        if (k >= 1) { const path = lift.path; lift = null; live.current.nav(path); return; }
      }
      renderer.render(scene, camera);
      if (hot || lift || topDirty) { overlay.render(topScene, camera); topDirty = !!(hot || lift); }
      showTag();
      box.dataset.ready = "1";
      const settling = tiles.some((t) => Math.abs(t.pop - (hot === t ? 1 : 0)) > 0.002);
      if (on && (!still || settling || lift)) raf = requestAnimationFrame(frame);
    };
    wake.current = () => { if (!raf && !dead && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

    const select = (tile: Tile | null) => {
      if (tile === hot) return;
      if (hot) { hot.mesh.material = skin(calm, hot.front); walls[hot.wall].group.add(hot.mesh); }
      hot = tile;
      if (hot) { hot.mesh.material = skin(bright, hot.front); topGroups[hot.wall].add(hot.mesh); }
      topDirty = true;
      box.dataset.hot = hot ? hot.src : "";
      document.body.classList.toggle("t3-pick", !!hot);
      wake.current();
    };
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    /** chỉ bắt khối khi con trỏ đang ở trên mặt phòng, không phải trên nhãn cổng, nút hay logo */
    const pick = (e: PointerEvent | MouseEvent) => {
      const el = e.target as Element | null;
      if (!el?.closest?.("a.portal") || el.closest(".pl-dock")) return null;
      const c = g.core;
      if (e.clientX > c.l && e.clientX < c.r && e.clientY > c.t && e.clientY < c.b) return null;
      ray.setFromCamera(ndc.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2), camera);
      const hit = ray.intersectObjects(tiles.filter((t) => t.mesh.visible).map((t) => t.mesh), false)[0];
      return hit ? (hit.object.userData.tile as Tile) : null;
    };
    let touch = false, before: Tile | null = null;
    const move = (e: PointerEvent) => { if (live.current.active && !lift && e.pointerType === "mouse") select(pick(e)); };
    const down = (e: PointerEvent) => { touch = e.pointerType !== "mouse"; before = hot; };
    const click = (e: MouseEvent) => {
      if (!live.current.active || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.detail === 0) return;
      if (lift) { e.preventDefault(); e.stopPropagation(); return; }
      const tile = pick(e);
      if (!tile) { if (touch) select(null); return; }
      e.preventDefault(); e.stopPropagation();
      if (touch && before !== tile) { select(tile); return; }
      const path = info(walls[tile.wall].id, tile.src).path;
      if (live.current.paused) { live.current.nav(path); return; }
      select(tile);
      topScene.attach(tile.mesh);
      lift = { tile, from: tile.mesh.position.clone(), q: tile.mesh.quaternion.clone(), s: tile.mesh.scale.clone(), at: performance.now(), path };
      wake.current();
    };
    const leave = () => { if (!lift && !touch) select(null); };
    const vis = () => { if (!document.hidden) wake.current(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("click", click, true);
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", vis);
    const lost = (e: Event) => { e.preventDefault(); setFallback(true); };
    renderer.domElement.addEventListener("webglcontextlost", lost);
    wake.current();

    return () => {
      dead = true; cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("click", click, true);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", vis);
      document.body.classList.remove("t3-pick");
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      tiles.forEach((t) => { t.front.dispose(); (t.shade.material as THREE.Material).dispose(); });
      textures.forEach((t) => t.dispose()); shadeTex.dispose();
      [...calm, ...bright, backMat, baseMat, ribMat].forEach((m) => m.dispose());
      sideTextures.forEach((x) => x.dispose());
      unitBox.dispose(); unitPlane.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
      overlay.dispose(); overlay.forceContextLoss(); overlay.domElement.remove(); delete box.dataset.ready; label.classList.remove("on");
    };
  }, [W, H, fallback]);

  useEffect(() => { wake.current(); }, [active, paused]);

  if (fallback) return <div className="walls-static" aria-hidden="true">{ORDER.map((id) => <Room key={id} id={id} geo={geo} />)}</div>;
  return (
    <>
      <div ref={host} className="t3" aria-hidden="true" />
      <div ref={over} className="t3-top" aria-hidden="true" />
      <div ref={tag} className="t3-tag" aria-hidden="true"><b /><span /><i>Bấm để lấy ra xem →</i></div>
    </>
  );
}
