import type { PortalId } from "./geometry";

export interface PortalMeta {
  id: PortalId;
  path: string;
  label: string;
  /** nhãn ngắn trên mobile / breadcrumb */
  short: string;
  pageTag: string;
  /** dòng gợi ý trên trang chủ: khách thấy ngay mục này có gì */
  sub: string;
}

export const PORTALS: PortalMeta[] = [
  { id: "marketing", path: "/marketing-thiet-ke", label: "MARKETING & THIẾT KẾ", short: "Marketing & Thiết kế", pageTag: "MARKETING · THIẾT KẾ", sub: "Nail · Nhà hàng · Doanh nghiệp" },
  { id: "webapp", path: "/website-app", label: "WEBSITE & APP", short: "Website & App", pageTag: "WEBSITE · AGENT", sub: "Website có Agent · App tự động hóa" },
  { id: "print", path: "/in-an-menu", label: "IN ẤN & MENU", short: "In ấn & Menu", pageTag: "IN ẤN · MENU", sub: "Menu khắc · khảm · da · gỗ · điện tử" },
  { id: "design", path: "/quang-cao-khong-gian", label: "QUẢNG CÁO & KHÔNG GIAN", short: "Quảng cáo & Không gian", pageTag: "VIDEO · BIỂN HIỆU · CNC · NỘI THẤT", sub: "Video ads · Ảnh món · Biển 3D · Cắt CNC · Nội thất" },
];

export const byId = (id: PortalId) => PORTALS.find((p) => p.id === id)!;
export const byPath = (path: string) => PORTALS.find((p) => path === p.path || path.startsWith(p.path + "/"));
