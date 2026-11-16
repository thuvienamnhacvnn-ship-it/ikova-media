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

export function computeGeometry(W: number, H: number): Geometry {
  const portrait = W / H < 0.9;
  const cw = portrait ? Math.min(W * 0.52, 320) : Math.min(Math.max(W * 0.346, 360), 760);
  const ch = portrait ? Math.min(H * 0.2, 190) : Math.min(Math.max(H * 0.25, 170), 330);
  const cx = W / 2;
  const cy = H / 2;
  const l = cx - cw / 2, r = cx + cw / 2, t = cy - ch / 2, b = cy + ch / 2;

  const regions: Record<PortalId, Pt[]> = {
    marketing: [[0, 0], [W, 0], [r, t], [l, t]],
    webapp: [[0, H], [0, 0], [l, t], [l, b]],
    print: [[W, 0], [W, H], [r, b], [r, t]],
    design: [[W, H], [0, H], [l, b], [r, b]],
  };

  // nhãn: cách lõi một khoảng như nhau ở cả bốn phía
  const gap = portrait ? 26 : Math.min(H * 0.085, 70);
  const labels: Record<PortalId, Pt> = portrait
    ? { marketing: [cx, t - gap], design: [cx, b + gap], webapp: [l / 2 + 4, cy], print: [W - l / 2 - 4, cy] }
    : { marketing: [cx, t - gap], design: [cx, b + gap], webapp: [l * 0.5, cy + H * 0.12], print: [W - l * 0.5, cy + H * 0.12] };

  // vùng nghệ thuật: phía ngoài nhãn, hướng ra mép
  // hình động 16:9, đặt về phía mép màn hình, mờ dần ở rìa (mask) để hòa vào nền
  const vh = Math.max(t - gap * 1.5, 120) * (portrait ? 0.8 : 1);
  const vw = Math.min(vh * (16 / 9) * 1.25, W * 0.9);
  const artTop = { cx, cy: vh * 0.5 + 2, w: vw, h: vh };
  const artBot = { cx, cy: H - vh * 0.5 - 2, w: vw, h: vh };
  const sw = Math.min(l * 1.08, H * 0.62 * (16 / 9));
  const sideCy = cy - (portrait ? H * 0.07 : H * 0.12);
  const art: Record<PortalId, { cx: number; cy: number; w: number; h: number }> = {
    marketing: artTop,
    design: artBot,
    webapp: { cx: l * 0.48, cy: sideCy, w: sw, h: sw * 9 / 16 },
    print: { cx: W - l * 0.48, cy: sideCy, w: sw, h: sw * 9 / 16 },
  };

  return { W, H, portrait, core: { x: l, y: t, w: cw, h: ch, cx, cy, l, r, t, b }, regions, labels, art };
}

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
