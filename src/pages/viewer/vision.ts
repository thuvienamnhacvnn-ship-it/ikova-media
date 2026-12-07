/** Phân tích ảnh ngay trên trình duyệt: bảng màu chủ đạo và độ giống nhau về bố cục màu. Không gửi ảnh đi đâu. */
export interface Look { sig: number[]; palette: { hex: string; share: number }[]; w: number; h: number }
const cache = new Map<string, Promise<Look | null>>();

function read(src: string): Promise<Look | null> {
  return new Promise((done) => {
    const im = new Image();
    im.onload = () => {
      try {
        const c = document.createElement("canvas");
        const x = c.getContext("2d", { willReadFrequently: true })!;
        c.width = 4; c.height = 4; x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, 4, 4);
        const s = x.getImageData(0, 0, 4, 4).data;
        const sig: number[] = [];
        for (let i = 0; i < 16; i++) sig.push(s[i * 4], s[i * 4 + 1], s[i * 4 + 2]);
        c.width = 56; c.height = 56; x.drawImage(im, 0, 0, 56, 56);
        const d = x.getImageData(0, 0, 56, 56).data;
        const bins = new Map<number, number[]>();
        for (let i = 0; i < d.length; i += 4) {
          const k = ((d[i] >> 5) << 6) | ((d[i + 1] >> 5) << 3) | (d[i + 2] >> 5);
          const b = bins.get(k) ?? [0, 0, 0, 0];
          b[0] += d[i]; b[1] += d[i + 1]; b[2] += d[i + 2]; b[3]++;
          bins.set(k, b);
        }
        const total = 56 * 56;
        const picked: number[][] = [];
        for (const b of [...bins.values()].sort((a, z) => z[3] - a[3])) {
          const rgb = [b[0] / b[3], b[1] / b[3], b[2] / b[3], b[3]];
          if (picked.every((p) => Math.abs(p[0] - rgb[0]) + Math.abs(p[1] - rgb[1]) + Math.abs(p[2] - rgb[2]) > 70)) picked.push(rgb);
          if (picked.length === 5) break;
        }
        const hex = (p: number[]) => "#" + p.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
        done({ sig, palette: picked.map((p) => ({ hex: hex(p), share: Math.round((p[3] / total) * 100) })), w: im.naturalWidth, h: im.naturalHeight });
      } catch { done(null); }
    };
    im.onerror = () => done(null);
    im.src = src;
  });
}
export function analyse(src: string): Promise<Look | null> {
  let p = cache.get(src);
  if (!p) { p = read(src); cache.set(src, p); }
  return p;
}
const dist = (a: number[], b: number[]) => a.reduce((n, v, i) => n + (v - b[i]) ** 2, 0);

/** Xếp các ảnh theo độ giống tông màu với ảnh gốc (giống nhất đứng đầu). */
export async function similar(src: string, pool: string[], take = 8): Promise<string[]> {
  const base = await analyse(src);
  if (!base) return [];
  const rest = await Promise.all(pool.filter((s) => s !== src).map(async (s) => ({ s, l: await analyse(s) })));
  return rest.filter((r) => r.l).sort((a, b) => dist(base.sig, a.l!.sig) - dist(base.sig, b.l!.sig)).slice(0, take).map((r) => r.s);
}
