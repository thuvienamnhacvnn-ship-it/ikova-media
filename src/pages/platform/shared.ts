import { useMemo } from "react";
import type { PageData } from "../../content/services";
import { poolOf, type Img } from "../../content/pools";
import type { LbItem } from "../Lightbox";

export interface PlatformProps { d: PageData; open: (title: string) => void; library: () => void }
export type Item = LbItem & { real?: boolean; demo?: boolean; service: string };

export const toItem = (title: string, line: string) => (p: Img): Item => ({
  src: p.src, title: p.client ?? title, line: p.real ? p.note : line, note: p.note, client: p.client, brand: p.brand, demo: p.demo, real: p.real, url: p.url, service: title,
});

/** Ảnh của từng dịch vụ trong một cổng. */
export function useServiceItems(d: PageData) {
  return useMemo(() => d.services.map((s) => ({ ...s, items: poolOf(s.title, s.imgs).map(toItem(s.title, s.line)) })), [d]);
}
export const host = (u?: string) => (u ? u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "") : "");

/** Ảnh chụp sản phẩm hiện trọn (không cắt): tô nền ô bằng chính màu mép ảnh để không còn dải đen hai bên. */
export function matte(e: React.SyntheticEvent<HTMLImageElement>) {
  const im = e.currentTarget;
  const box = im.parentElement;
  if (!box || !im.naturalWidth) return;
  try {
    const c = document.createElement("canvas");
    c.width = 24; c.height = 24;
    const x = c.getContext("2d", { willReadFrequently: true })!;
    x.drawImage(im, 0, 0, 24, 24);
    const d = x.getImageData(0, 0, 24, 24).data;
    const sum = [0, 0, 0]; let n = 0;
    for (let i = 0; i < 24; i++) for (const p of [i, 23 * 24 + i, i * 24, i * 24 + 23]) { sum[0] += d[p * 4]; sum[1] += d[p * 4 + 1]; sum[2] += d[p * 4 + 2]; n++; }
    const avg = sum.map((v) => v / n);
    let spread = 0;
    for (let i = 0; i < 24; i++) for (const p of [i, 23 * 24 + i, i * 24, i * 24 + 23]) spread += Math.abs(d[p * 4] - avg[0]) + Math.abs(d[p * 4 + 1] - avg[1]) + Math.abs(d[p * 4 + 2] - avg[2]);
    // viền đồng màu = ảnh sản phẩm trên phông trơn -> hiện trọn, tô nền cùng màu; viền nhiều chi tiết = ảnh chụp cảnh
    box.dataset.fit = spread / n / 3 < 16 ? "whole" : "scene";
    box.style.backgroundColor = `rgb(${avg.map(Math.round).join(",")})`;
  } catch { /* không đọc được điểm ảnh: giữ nền mặc định */ }
}
