/**
 * Các bộ phận THÁO RỜI của phòng 3D iKova. Mỗi hàm trả về một THREE.Group độc lập,
 * sau này thay bằng mô hình/ảnh ChatGPT chỉ cần đổi đúng hàm đó (đừng nhét vào nhau).
 */
import * as THREE from "three";

const gold = () => new THREE.MeshStandardMaterial({ color: 0xc89a4c, metalness: 0.85, roughness: 0.32 });
const std = (color: number, rough = 0.6, metal = 0.05) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

export function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

/** Vỏ phòng: sàn đá, trần, tường lưng ốp nan gỗ, hai tường bên. Không đồ đạc. */
export function buildShell(W: number, floorY: number, ceilY: number, backZ: number) {
  const g = new THREE.Group(); g.name = "vo-phong";
  const D = -backZ + 2;
  const H = ceilY - floorY;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(0x2a2118, 0.28, 0.35));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, floorY, backZ + D / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(0x17110b, 0.8));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, ceilY, backZ + D / 2);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), std(0x3a2a18, 0.7));
  back.position.set(0, (floorY + ceilY) / 2, backZ);
  g.add(floor, ceil, back);
  // nan gỗ đứng trên tường lưng
  const slat = std(0x5b4125, 0.55);
  for (let i = 0; i < 38; i++) g.add(box(0.12, H, 0.06, slat, -W / 2 + 0.2 + i * (W - 0.4) / 37, (floorY + ceilY) / 2, backZ + 0.04));
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(D, H), std(0x2b2014, 0.75));
    wall.rotation.y = -s * Math.PI / 2; wall.position.set(s * W / 2, (floorY + ceilY) / 2, backZ + D / 2);
    g.add(wall);
  }
  // thảm tròn dưới bàn
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), std(0x6d5a44, 0.95));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, floorY + 0.01, -4.6);
  g.add(rug);
  return g;
}

/** Đèn trần: hai vòng đồng treo dây. */
export function buildRings(ceilY: number) {
  const g = new THREE.Group(); g.name = "den-tran";
  const mat = new THREE.MeshStandardMaterial({ color: 0xe0b45e, metalness: 0.9, roughness: 0.25, emissive: 0xffc870, emissiveIntensity: 0.7 });
  const spec: [number, number, number, number][] = [[-0.9, ceilY - 0.9, -3.6, 1.45], [0.8, ceilY - 1.15, -4.3, 1.15]];
  for (const [x, y, z, r] of spec) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 12, 72), mat);
    ring.rotation.x = Math.PI / 2; ring.position.set(x, y, z);
    g.add(ring);
    for (const a of [0.9, 2.5, 4.1]) {
      const wire = box(0.012, ceilY - y, 0.012, gold(), x + Math.cos(a) * r, (y + ceilY) / 2, z + Math.sin(a) * r);
      g.add(wire);
    }
  }
  return g;
}

/** Giỏ/chậu cây treo (một cái, đặt hai bên). */
export function buildPlanter() {
  const g = new THREE.Group(); g.name = "gio-hoa-treo";
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std(0x7a5a30, 0.5, 0.4));
  g.add(pot);
  const leaf = std(0x4d6b3a, 0.8);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const l = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.62, 6), leaf);
    l.position.set(Math.cos(a) * 0.2, -0.12 - (i % 3) * 0.14, Math.sin(a) * 0.2);
    l.rotation.set(Math.PI - 0.5 * Math.sin(a), 0, 0.5 * Math.cos(a));
    g.add(l);
  }
  for (const a of [0, 2.1, 4.2]) g.add(box(0.01, 0.8, 0.01, gold(), Math.cos(a) * 0.22, 0.4, Math.sin(a) * 0.22));
  return g;
}

/** Một ghế bành. Gốc ở sàn, mặt ghế hướng +z cục bộ. */
export function buildChair(color = 0xa58a68) {
  const g = new THREE.Group(); g.name = "ghe";
  const fab = std(color, 0.85);
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.2, 28), fab); seat.position.y = 0.45;
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.55, 28, 1, true, Math.PI * 0.2, Math.PI * 1.6), fab);
  back.material = (back.material as THREE.MeshStandardMaterial).clone(); (back.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  back.position.y = 0.85; back.rotation.y = Math.PI;
  g.add(seat, back);
  for (const [x, z] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]) g.add(box(0.04, 0.36, 0.04, gold(), x, 0.18, z));
  return g;
}

/** Bàn tròn mặt đá + đế nan đồng. */
export function buildTable(radius = 1.25) {
  const g = new THREE.Group(); g.name = "ban";
  const top = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.08, 48), std(0xcdbfae, 0.25, 0.1)); top.position.y = 0.76;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.72, 40), new THREE.MeshStandardMaterial({ color: 0xb98a43, metalness: 0.85, roughness: 0.35 })); base.position.y = 0.36;
  g.add(top, base);
  return g;
}

/** Hộp trưng bày + đồ trên kệ: đồ đúng chuyên ngành, mỗi món là một Group riêng để bay ra khi hover. */
export type Prop = { obj: THREE.Object3D; home: THREE.Vector3; fly: THREE.Vector3; spin: number };
const darkLeather = () => std(0x2b2018, 0.55, 0.1);

function laptop() {
  const g = new THREE.Group();
  g.add(box(0.62, 0.02, 0.42, std(0x303030, 0.4, 0.6), 0, 0.01, 0));
  const scr = box(0.62, 0.4, 0.015, std(0x16110c, 0.3, 0.4), 0, 0.22, -0.2); scr.rotation.x = -0.25;
  const face = box(0.58, 0.36, 0.005, new THREE.MeshStandardMaterial({ color: 0xc8a86a, emissive: 0xc8a86a, emissiveIntensity: 0.45 }), 0, 0.22, -0.19); face.rotation.x = -0.25;
  g.add(scr, face);
  return g;
}
function phone() {
  const g = new THREE.Group();
  g.add(box(0.16, 0.3, 0.015, std(0x1a1a1a, 0.3, 0.5), 0, 0.15, 0));
  g.add(box(0.14, 0.27, 0.004, new THREE.MeshStandardMaterial({ color: 0xd8c08a, emissive: 0xd8c08a, emissiveIntensity: 0.4 }), 0, 0.15, 0.01));
  g.rotation.x = -0.18;
  return g;
}
function book(c: number, w = 0.34, h = 0.46, t = 0.06) { const g = new THREE.Group(); g.add(box(w, h, t, std(c, 0.55, 0.1), 0, h / 2, 0), box(w * 0.5, 0.01, 0.002, gold(), 0, h * 0.6, t / 2 + 0.002)); return g; }
function card(c = 0xe9e0cf) { return box(0.2, 0.012, 0.12, std(c, 0.7), 0, 0.006, 0); }
function vase() { const g = new THREE.Group(); const v = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.26, 20), gold()); v.position.y = 0.13; g.add(v); for (let i = 0; i < 5; i++) { const s = box(0.008, 0.38, 0.008, std(0xb0916a, 0.9), (i - 2) * 0.025, 0.42, 0); s.rotation.z = (i - 2) * 0.12; g.add(s); } return g; }
function swatch(c: number, h = 0.5) { return box(0.22, h, 0.025, std(c, 0.35, 0.1), 0, h / 2, 0); }
function roll(c: number) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 20), std(c, 0.95)); m.rotation.z = Math.PI / 2; m.position.y = 0.07; const g = new THREE.Group(); g.add(m); return g; }
function pbox(c: number, w = 0.26, h = 0.2, d = 0.2) { const g = new THREE.Group(); g.add(box(w, h, d, std(c, 0.6), 0, h / 2, 0), box(w + 0.004, 0.012, d + 0.004, gold(), 0, h * 0.85, 0)); return g; }
function bag() { const g = new THREE.Group(); g.add(box(0.26, 0.34, 0.1, std(0x1f3a2a, 0.6), 0, 0.17, 0)); const t = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 8, 20, Math.PI), gold()); t.position.y = 0.36; g.add(t); return g; }
function gift() { const g = new THREE.Group(); g.add(box(0.2, 0.2, 0.2, std(0x6a1a22, 0.5), 0, 0.1, 0), box(0.025, 0.2, 0.205, gold(), 0, 0.1, 0), box(0.205, 0.2, 0.025, gold(), 0, 0.1, 0)); return g; }
function tin() { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 28), std(0xd8c8a6, 0.5, 0.2)); m.position.y = 0.1; const g = new THREE.Group(); g.add(m); return g; }
function sign() { const g = new THREE.Group(); g.add(box(0.46, 0.2, 0.025, std(0x1c1710, 0.4, 0.3), 0, 0.1, 0)); const lt = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24), new THREE.MeshStandardMaterial({ color: 0xffd88a, emissive: 0xffc060, emissiveIntensity: 0.9 })); lt.position.set(0, 0.11, 0.02); g.add(lt); return g; }
function clapper() { const g = new THREE.Group(); g.add(box(0.26, 0.2, 0.025, std(0x1a1a1a, 0.5), 0, 0.1, 0), box(0.27, 0.04, 0.03, gold(), 0, 0.22, 0.005)); return g; }
function standee() { const g = new THREE.Group(); g.add(box(0.2, 0.3, 0.012, new THREE.MeshStandardMaterial({ color: 0xddeeff, transparent: true, opacity: 0.35, roughness: 0.1 }), 0, 0.15, 0), box(0.22, 0.02, 0.07, gold(), 0, 0.01, 0)); return g; }

export type ShelfKind = "website" | "branding" | "menu" | "interior" | "packaging" | "production";

/** Trả về các món cho một tầng kệ. `along` = chiều dọc kệ (x cục bộ), vị trí fly = đích khi hover (z cục bộ = hướng ra khỏi tường). */
export function buildShelfProps(kind: ShelfKind): Prop[] {
  const mk = (obj: THREE.Object3D, x: number, z: number, fx: number, fy: number, fz: number, spin: number): Prop => {
    obj.position.set(x, 0, z);
    return { obj, home: obj.position.clone(), fly: new THREE.Vector3(x + fx, fy, z + fz), spin };
  };
  switch (kind) {
    case "website": return [mk(laptop(), 0.9, 0.0, 0.2, 0.25, 1.1, 0.5), mk(phone(), 1.9, 0.08, 0.1, 0.3, 1.2, -0.7), mk(laptop(), 3.3, -0.02, -0.2, 0.35, 1.0, 0.4), mk(phone(), 4.4, 0.05, 0.3, 0.25, 1.15, 0.8)];
    case "branding": return [mk(book(0x15110d, 0.38, 0.5), 0.9, 0.0, 0.1, 0.25, 1.1, 0.5), mk(card(), 1.8, 0.1, 0.3, 0.3, 1.2, -0.4), mk(card(0xcdb78c), 2.1, 0.12, 0.2, 0.35, 1.25, 0.6), mk(vase(), 3.2, -0.05, -0.1, 0.3, 1.0, 0.0), mk(book(0x6e4a22, 0.3, 0.4), 4.3, 0.04, 0.2, 0.28, 1.1, -0.6)];
    case "menu": return [mk(book(0x6a3b22, 0.36, 0.5), 0.9, 0.0, 0.1, 0.25, 1.2, 0.6), mk(book(0x8a5a32, 0.34, 0.48), 1.6, 0.04, 0.2, 0.3, 1.15, -0.5), mk(book(0xeae0c9, 0.3, 0.42, 0.03), 2.8, 0.05, 0.1, 0.3, 1.1, 0.3), mk(book(0x2e2a24, 0.3, 0.44), 3.7, 0.0, 0.0, 0.28, 1.0, -0.3), mk(card(), 4.5, 0.1, 0.3, 0.3, 1.2, 0.7)];
    case "interior": return [mk(swatch(0xe3ddd1), 0.9, 0.0, 0.1, 0.3, 1.1, 0.5), mk(swatch(0x2e2a28, 0.46), 1.35, 0.0, 0.2, 0.3, 1.2, -0.4), mk(swatch(0x6a4a2a, 0.52), 1.8, 0.0, 0.0, 0.35, 1.15, 0.7), mk(swatch(0xc6b49a, 0.44), 2.25, 0.0, 0.3, 0.3, 1.25, -0.6), mk(roll(0xa89478), 3.4, 0.05, 0.2, 0.3, 1.0, 0.0), mk(roll(0x8a7456), 4.1, 0.05, 0.0, 0.35, 1.1, 0.0)];
    case "packaging": return [mk(pbox(0xd8c9a8), 0.9, 0.0, 0.1, 0.25, 1.2, 0.5), mk(pbox(0x1a1510, 0.22, 0.26, 0.2), 1.6, 0.0, 0.2, 0.3, 1.15, -0.5), mk(bag(), 2.5, 0.0, 0.1, 0.3, 1.2, 0.4), mk(tin(), 3.4, 0.05, 0.2, 0.3, 1.1, 0.0), mk(gift(), 4.3, 0.0, 0.0, 0.3, 1.25, -0.6)];
    case "production": return [mk(sign(), 1.0, 0.0, 0.1, 0.3, 1.2, 0.4), mk(clapper(), 2.1, 0.05, 0.2, 0.3, 1.15, -0.5), mk(standee(), 3.0, 0.0, 0.1, 0.3, 1.2, 0.5), mk(sign(), 4.0, 0.0, -0.1, 0.35, 1.1, -0.4)];
  }
}

export { darkLeather };
