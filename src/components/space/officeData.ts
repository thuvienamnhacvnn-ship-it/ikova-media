/** Toạ độ đo trên ảnh vỏ phòng BAN NGÀY tông lạnh (ngang 1672×941, dọc 941×1672). x,y = điểm chân giữa của món; w = bề rộng món. */
export type Fly = { dx?: number; dy?: number; dz?: number; ry?: number; rz?: number; s?: number };
export type Placed = { img?: string; x: number; y: number; w: number; flip?: boolean; fly?: Fly; mv?: boolean; alts?: string[] };
export type TierId = "website" | "branding" | "menu" | "interior" | "packaging" | "production";
export type Layout = {
  w: number; h: number; plate: string; ceilY: number;
  tv: { x: number; y: number; w: number; h: number };
  hit: Record<TierId, { x: number; y: number; w: number; h: number; side: -1 | 1 }>;
  lab: Record<TierId, { x0: number; y0: number; cx: number; cy: number; x1: number; y1: number; fs: number }>;
  tt: { x: number; y: number; rx: number; ry: number };
  items: Record<TierId, Placed[]>;
  plants: Placed[];
  set: Placed[];
  drag: { x: number; y: number };
};

export const TIERS: { id: TierId; title: string; sub: string; path: string }[] = [
  { id: "website", title: "WEBSITE", sub: "Thiết kế & phát triển website", path: "/website-app" },
  { id: "branding", title: "BRANDING", sub: "Định vị & phát triển thương hiệu", path: "/marketing-thiet-ke" },
  { id: "menu", title: "MENU / PRINT", sub: "Thiết kế menu & ấn phẩm truyền thống", path: "/in-an-menu" },
  { id: "interior", title: "INTERIOR", sub: "Thiết kế & thi công không gian", path: "/quang-cao-khong-gian" },
  { id: "packaging", title: "PACKAGING", sub: "Thiết kế bao bì & giải pháp đóng gói", path: "/in-an-menu" },
  { id: "production", title: "PRODUCTION & SIGNAGE", sub: "Sản xuất ấn phẩm & thi công nhận diện", path: "/quang-cao-khong-gian" },
];

// mỗi ngành bay ra theo kiểu riêng
const F = {
  web: (n: number): Fly => ({ dy: -0.3, dz: 130, ry: n % 2 ? 22 : -18, s: 1.5 }),
  brand: (n: number): Fly => ({ dy: -0.26, dz: 110, ry: n % 2 ? -20 : 14, rz: n % 2 ? 4 : -4, s: 1.45 }),
  menu: (n: number): Fly => ({ dy: -0.28, dz: 120, ry: 28 - n * 10, s: 1.5 }),
  int: (n: number): Fly => ({ dy: -0.24, dz: 100, ry: -24 + n * 14, s: 1.4 }),
  pack: (n: number): Fly => ({ dy: -0.3, dz: 120, ry: n % 2 ? 30 : -30, rz: n % 2 ? -3 : 3, s: 1.5 }),
  prod: (n: number): Fly => ({ dy: -0.3, dz: 130, ry: n % 2 ? -26 : 26, s: 1.5 }),
};
const fly = (f: (n: number) => Fly, list: Omit<Placed, "fly">[]): Placed[] => list.map((p, n) => ({ ...p, fly: f(n) }));

export const LAYOUTS: { land: Layout; port: Layout } = {
  land: {
    w: 1672, h: 941, plate: "toi-ngang.webp", ceilY: 100,
    tv: { x: 505, y: 225, w: 662, h: 380 },
    hit: {
      website: { x: 45, y: 140, w: 400, h: 250, side: -1 }, branding: { x: 45, y: 392, w: 400, h: 160, side: -1 }, menu: { x: 45, y: 554, w: 400, h: 210, side: -1 },
      interior: { x: 1228, y: 140, w: 402, h: 250, side: 1 }, packaging: { x: 1228, y: 392, w: 402, h: 160, side: 1 }, production: { x: 1228, y: 554, w: 402, h: 210, side: 1 },
    },
    lab: {
      website: { x0: 72, y0: 190, cx: 250, cy: 200, x1: 430, y1: 228, fs: 25 }, branding: { x0: 72, y0: 421, cx: 250, cy: 427, x1: 430, y1: 436, fs: 24 }, menu: { x0: 72, y0: 592, cx: 250, cy: 595, x1: 430, y1: 598, fs: 24 },
      interior: { x0: 1242, y0: 228, cx: 1422, cy: 200, x1: 1600, y1: 190, fs: 25 }, packaging: { x0: 1242, y0: 436, cx: 1422, cy: 427, x1: 1600, y1: 421, fs: 24 }, production: { x0: 1242, y0: 598, cx: 1422, cy: 595, x1: 1600, y1: 592, fs: 24 },
    },
    tt: { x: 811, y: 798, rx: 205, ry: 42 },
    items: {
      website: fly(F.web, [{ img: "tr-01", x: 150, y: 388, w: 195 }, { img: "tr-02", x: 272, y: 390, w: 50 }, { img: "tr-03", x: 375, y: 392, w: 170 }]),
      branding: fly(F.brand, [{ img: "tr-04", x: 115, y: 549, w: 112 }, { img: "tr-05", x: 222, y: 549, w: 100 }, { img: "tr-06", x: 305, y: 549, w: 66 }, { img: "tr-07", x: 355, y: 549, w: 26 }, { img: "tr-08", x: 415, y: 549, w: 50 }]),
      menu: fly(F.menu, [{ img: "tr-10", x: 105, y: 746, w: 105 }, { img: "tr-11", x: 225, y: 744, w: 140 }, { img: "tr-12", x: 330, y: 742, w: 105 }, { img: "tr-13", x: 410, y: 740, w: 76 }]),
      interior: fly(F.int, [{ img: "ph-01", x: 1290, y: 384, w: 125 }, { img: "ph-02", x: 1410, y: 380, w: 140 }, { img: "ph-03", x: 1530, y: 378, w: 125 }]),
      packaging: fly(F.pack, [{ img: "ph-04", x: 1275, y: 549, w: 100 }, { img: "ph-06", x: 1367, y: 549, w: 82 }, { img: "ph-07", x: 1457, y: 549, w: 85 }, { img: "ph-08", x: 1540, y: 549, w: 88 }, { img: "ph-09", x: 1607, y: 549, w: 56 }]),
      production: fly(F.prod, [{ img: "ph-13", x: 1270, y: 748, w: 90 }, { img: "ph-14", x: 1350, y: 750, w: 66 }, { img: "ph-10", x: 1430, y: 752, w: 74 }, { img: "ph-15", x: 1515, y: 754, w: 100 }, { img: "ph-05", x: 1597, y: 758, w: 78 }]),
    },
    plants: [{ img: "cn-11", x: 405, y: 262, w: 85 }, { img: "cn-11", x: 1267, y: 262, w: 85 }],
    set: [
      { img: "nt-04", x: 650, y: 810, w: 135, alts: ["cn-07"] }, { img: "nt-04", x: 972, y: 810, w: 135, flip: true, alts: ["cn-07"] },
      { img: "nt-01", x: 811, y: 926, w: 470, alts: ["cn-03"] },
      { img: "nt-08", x: 812, y: 796, w: 92, mv: true }, { img: "nt-09", x: 722, y: 804, w: 90, mv: true }, { img: "nt-10", x: 790, y: 830, w: 118, mv: true }, { img: "nt-11", x: 905, y: 814, w: 132, mv: true }, { img: "nt-12", x: 960, y: 796, w: 26, mv: true }, { img: "nt-13", x: 880, y: 790, w: 28, mv: true },
      { img: "nt-06", x: 570, y: 978, w: 215, alts: ["cn-09"] }, { img: "nt-06", x: 1052, y: 978, w: 215, flip: true, alts: ["cn-09"] },
    ],
    drag: { x: 220, y: 40 },
  },
  port: {
    w: 941, h: 1672, plate: "toi-doc.webp", ceilY: 0,
    tv: { x: 258, y: 652, w: 427, h: 265 },
    hit: {
      website: { x: 32, y: 598, w: 175, h: 168, side: -1 }, branding: { x: 32, y: 768, w: 175, h: 148, side: -1 }, menu: { x: 32, y: 918, w: 175, h: 190, side: -1 },
      interior: { x: 738, y: 598, w: 175, h: 168, side: 1 }, packaging: { x: 738, y: 768, w: 175, h: 148, side: 1 }, production: { x: 738, y: 918, w: 175, h: 190, side: 1 },
    },
    lab: {
      website: { x0: 44, y0: 556, cx: 122, cy: 560, x1: 198, y1: 572, fs: 21 }, branding: { x0: 44, y0: 795, cx: 122, cy: 797, x1: 198, y1: 801, fs: 21 }, menu: { x0: 44, y0: 946, cx: 122, cy: 948, x1: 198, y1: 950, fs: 21 },
      interior: { x0: 743, y0: 572, cx: 819, cy: 560, x1: 897, y1: 556, fs: 21 }, packaging: { x0: 743, y0: 801, cx: 819, cy: 797, x1: 897, y1: 795, fs: 21 }, production: { x0: 743, y0: 950, cx: 819, cy: 948, x1: 897, y1: 946, fs: 21 },
    },
    tt: { x: 470, y: 1468, rx: 225, ry: 48 },
    items: {
      website: fly(F.web, [{ img: "tr-01", x: 100, y: 762, w: 125 }, { img: "tr-02", x: 175, y: 764, w: 36 }]),
      branding: fly(F.brand, [{ img: "tr-04", x: 85, y: 912, w: 80 }, { img: "tr-08", x: 162, y: 912, w: 40 }]),
      menu: fly(F.menu, [{ img: "tr-10", x: 78, y: 1104, w: 72 }, { img: "tr-11", x: 156, y: 1104, w: 94 }]),
      interior: fly(F.int, [{ img: "ph-01", x: 806, y: 762, w: 95 }, { img: "ph-03", x: 880, y: 762, w: 72 }]),
      packaging: fly(F.pack, [{ img: "ph-07", x: 806, y: 912, w: 68 }, { img: "ph-08", x: 878, y: 912, w: 66 }]),
      production: fly(F.prod, [{ img: "ph-13", x: 806, y: 1106, w: 68 }, { img: "ph-14", x: 876, y: 1108, w: 52 }]),
    },
    plants: [{ img: "cn-11", x: 125, y: 560, w: 75 }, { img: "cn-11", x: 818, y: 560, w: 75 }],
    set: [
      { img: "nt-04", x: 340, y: 1490, w: 170, alts: ["cn-07"] }, { img: "nt-04", x: 600, y: 1490, w: 170, flip: true, alts: ["cn-07"] },
      { img: "nt-01", x: 470, y: 1610, w: 520, alts: ["cn-03"] },
      { img: "nt-08", x: 472, y: 1498, w: 100, mv: true }, { img: "nt-09", x: 375, y: 1510, w: 100, mv: true }, { img: "nt-11", x: 570, y: 1525, w: 140, mv: true }, { img: "nt-13", x: 520, y: 1492, w: 30, mv: true },
      { img: "nt-06", x: 255, y: 1700, w: 250, alts: ["cn-09"] }, { img: "nt-06", x: 690, y: 1700, w: 250, flip: true, alts: ["cn-09"] },
    ],
    drag: { x: 100, y: 80 },
  },
};
