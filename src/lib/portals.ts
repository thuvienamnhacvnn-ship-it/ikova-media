import type { PortalId } from "./geometry";

export interface PortalMeta {
  id: PortalId;
  path: string;
  label: string;
  /** nhãn ngắn trên mobile / breadcrumb */
  short: string;
  pageTag: string;
}

export const PORTALS: PortalMeta[] = [
  { id: "marketing", path: "/auto-marketing", label: "AUTO MARKETING", short: "Auto Marketing", pageTag: "INTELLIGENCE" },
  { id: "webapp", path: "/web-app", label: "WEB APP", short: "Web App", pageTag: "DIGITAL GALLERY" },
  { id: "print", path: "/print", label: "PRINT", short: "Print", pageTag: "ATELIER" },
  { id: "design", path: "/design-build", label: "DESIGN & BUILD", short: "Design & Build", pageTag: "SPATIAL FUTURES" },
];

export const byId = (id: PortalId) => PORTALS.find((p) => p.id === id)!;
export const byPath = (path: string) => PORTALS.find((p) => path === p.path || path.startsWith(p.path + "/"));
