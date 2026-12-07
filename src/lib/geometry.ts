/**
 * Hình học bốn portal — MỘT hệ quy chiếu duy nhất (px của viewport).
 * Lõi logo ở đúng tâm; bốn đường chéo đi từ bốn góc màn hình tới bốn góc lõi.
 * Đường chia, vùng click (clip-path), lớp video, nhãn đều lấy từ hàm này.
 */
export type PortalId = "marketing" | "webapp" | "print" | "design";
export type Pt = [number, number];

export interface Geometry {
  W: number;
  H: number;
  portrait: boolean;
  core: { x: number; y: number; w: number; h: number; cx: number; cy: number; l: number; r: number; t: number; b: number };
  regions: Record<PortalId, Pt[]>;
  /** vị trí đặt nhãn (tâm), cạnh lõi, đối xứng quanh trục lõi */
  labels: Record<PortalId, Pt>;
  /** tâm vùng nghệ thuật (nơi đặt hình động) và kích thước tối đa */
  art: Record<PortalId, { cx: number; cy: number; w: number; h: number }>;
}

/** Bốn tam giác chung một đỉnh (cx,cy). Mỗi vùng giữ 4 đỉnh (đỉnh tâm lặp đôi) để clip-path nội suy được. */
export function triRegions(W: number, H: number, cx: number, cy: number): Record<PortalId, Pt[]> {
  return {
    marketing: [[0, 0], [W, 0], [cx, cy], [cx, cy]],
    webapp: [[0, H], [0, 0], [cx, cy], [cx, cy]],
    print: [[W, 0], [W, H], [cx, cy], [cx, cy]],
    design: [[W, H], [0, H], [cx, cy], [cx, cy]],
  };
}

/** hov: portal đang trỏ vào → đỉnh chung dịch ra xa nó, tam giác đó nở rộng ra */
export function computeGeometry(W: number, H: number, hov: PortalId | null = null): Geometry {
  const portrait = W / H < 0.9;
  const cx = W / 2, cy = H / 2; // tâm phòng đứng yên (hov không làm dịch)
  void hov;
  // lõi = bức tường cuối của căn phòng 3D: đồng dạng màn hình để bốn gờ tường chạy đúng theo đường chéo
  const depth = portrait ? PORTRAIT_END : LANDSCAPE_END;
  const cw = W * depth;
  const ch = H * depth;
  const l = cx - cw / 2, r = cx + cw / 2, t = cy - ch / 2, b = cy + ch / 2;
  const regions = triRegions(W, H, cx, cy);

  // nhãn đặt giữa mép màn hình và lõi logo, đối xứng quanh trục lõi
  const labels: Record<PortalId, Pt> = portrait
    ? { marketing: [W / 2, cy * 0.34], design: [W / 2, cy + (H - cy) * 0.62], webapp: [26, H / 2], print: [W - 26, H / 2] }
    : { marketing: [W / 2, t * 0.46], design: [W / 2, b + (H - b) * 0.56], webapp: [Math.max(l * 0.46, 138), H / 2], print: [Math.min(r + (W - r) * 0.54, W - 138), H / 2] };

  // vùng ảnh = hộp bao của tam giác; ảnh chạy trong đó, bị clip thành tam giác
  const art: Record<PortalId, { cx: number; cy: number; w: number; h: number }> = {
    marketing: { cx: W / 2, cy: H * 0.3, w: W, h: H * 0.6 },
    design: { cx: W / 2, cy: H * 0.7, w: W, h: H * 0.6 },
    webapp: { cx: W * 0.3, cy: H / 2, w: W * 0.6, h: H },
    print: { cx: W * 0.7, cy: H / 2, w: W * 0.6, h: H },
  };

  return { W, H, portrait, core: { x: l, y: t, w: cw, h: ch, cx, cy, l, r, t, b }, regions, labels, art };
}

export const LANDSCAPE_END = 0.44;
export const PORTRAIT_END = 0.62;

export const polygon = (pts: Pt[]) => "polygon(" + pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",") + ")";

export const fullRect = (W: number, H: number): Pt[] => [[0, 0], [W, 0], [W, H], [0, H]];

/** Nội suy bốn đỉnh vùng portal → toàn màn hình (cùng thứ tự đỉnh để clip-path animate mượt) */
export function lerpRegion(id: PortalId, g: Geometry, p: number): Pt[] {
  const from = alignToCorners(id, g);
  const to = fullRect(g.W, g.H);
  return from.map(([x, y], i) => [x + (to[i][0] - x) * p, y + (to[i][1] - y) * p] as Pt);
}

/** sắp bốn đỉnh vùng theo thứ tự TL, TR, BR, BL của màn hình đích để không bị xoắn khi nội suy */
function alignToCorners(id: PortalId, g: Geometry): Pt[] {
  const R = g.regions[id];
  const { W, H } = g;
  const target: Pt[] = [[0, 0], [W, 0], [W, H], [0, H]];
  // mỗi góc màn hình → đỉnh vùng gần nhất (mỗi vùng chứa đúng hai góc màn hình, hai đỉnh còn lại là góc lõi)
  const used = new Set<number>();
  const out: Pt[] = [];
  // gán góc màn hình có mặt trong vùng trước
  const cornerIdx = target.map((c) => R.findIndex((p) => p[0] === c[0] && p[1] === c[1]));
  const free = R.map((_, i) => i).filter((i) => !cornerIdx.includes(i));
  cornerIdx.forEach((ci, k) => { if (ci >= 0) { out[k] = R[ci]; used.add(ci); } });
  // hai góc còn lại: ghép đỉnh lõi gần nhất
  target.forEach((c, k) => {
    if (out[k]) return;
    let best = -1, bd = Infinity;
    free.forEach((fi) => {
      if (used.has(fi)) return;
      const d = (R[fi][0] - c[0]) ** 2 + (R[fi][1] - c[1]) ** 2;
      if (d < bd) { bd = d; best = fi; }
    });
    out[k] = R[best]; used.add(best);
  });
  return out;
}
