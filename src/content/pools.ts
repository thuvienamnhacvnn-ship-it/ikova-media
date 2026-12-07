import shop from "./shop.json";
import demo from "./demo.json";
import web from "./web.json";
import menu from "./menu.json";
import studio from "./studio.json";
import { SITES } from "./services";

export interface Img { src: string; note: string; client?: string; brand?: string; demo?: boolean; real?: boolean; url?: string }
type Cat = { file: string; title?: string; store?: string; url?: string };

const S = (k: keyof typeof shop, a = 0, b = 99): Img[] => (shop[k] as Cat[]).slice(a, b).map((x) => ({ src: `/assets/shop/${x.file}`, note: x.store ?? "" }));
const L = (...s: string[]): Img[] => s.map((src) => ({ src, note: "" }));

export interface Book { front: string; back: string; left: string; right: string; ratio: number; page: number; spine: { img: string; top: number; h: number }; edge: { top: number; h: number } }
interface MenuItem { code: string; brand: string; service: string; desc: string; img: string; book?: Book }
const MENU = menu as MenuItem[];
export const menuOf = (src: string) => MENU.find((m) => m.img === src);
export const bookOf = (src: string): Book | undefined => menuOf(src)?.book;

export const slug = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Kho ảnh mẫu tạm của từng dịch vụ (ảnh của các đơn vị chuyên ngành) — sẽ thay bằng sản phẩm thật của iKova. */
const POOL: Record<string, Img[]> = {
  "In ấn": S("dago", 14),
};

interface DemoItem { service: string; client: string; brand?: string; img: string; note?: string }

/** Ảnh của một dịch vụ: mẫu demo (khách giả định, ChatGPT làm) đứng trước, ảnh mẫu tạm theo sau. */
export function poolOf(title: string, fallback: string[]): Img[] {
  // 4 loại menu: chỉ dùng mẫu của iKova (đã bỏ ảnh tạm lấy từ đơn vị khác)
  const made = (studio as Record<string, { img: string; name: string; desc: string }[]>)[title];
  if (made) return made.map((m): Img => ({ src: m.img, note: m.desc, client: m.name, brand: m.desc, demo: true }));
  const own = MENU.filter((m) => m.service === title);
  if (own.length) return own.map((m): Img => ({ src: m.img, note: m.desc, client: m.brand, brand: m.desc, demo: true }));
  const s = slug(title);
  const d: Img[] = (demo as DemoItem[]).filter((x) => x.service === s).map((x) => ({ src: x.img, note: x.note ?? "", client: x.client, brand: x.brand, demo: true }));
  const w: Img[] = ((web as Record<string, Cat[]>)[title] ?? []).map((x) => ({ src: `/assets/web/${x.file}`, note: x.store ?? "" }));
  const base = POOL[title] ?? L(...fallback);
  // Dịch vụ đã có kho ảnh riêng thì ảnh cũ đứng trước; dịch vụ chỉ có 2–3 ảnh thì ảnh đúng ngành mới lấy đứng trước.
  const real: Img[] = title.startsWith("Website")
    ? SITES.filter((x) => x.img).map((x) => ({ src: x.img!, note: x.note, client: x.name, brand: x.kind, real: true, url: x.url }))
    : [];
  return [...d, ...real, ...(POOL[title] && title !== "In ấn" ? [...base, ...w] : [...w, ...base])];
}

export const hasDemo = (title: string) => (demo as DemoItem[]).some((x) => x.service === slug(title));
