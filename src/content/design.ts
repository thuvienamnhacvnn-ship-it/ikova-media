/** Nội dung trang Design & Build. Tất cả là concept, không phải dự án khách đã hoàn thành. */
export type MatId = "stone" | "timber" | "metal" | "light";

export interface Material {
  id: MatId;
  label: string;
  name: string;
  line: string;
  use: string;
}

export const MATERIALS: Material[] = [
  { id: "stone", label: "STONE", name: "Honed travertine", line: "Veined, quiet and cool to the touch. Carries the reception desk and floor as one calm mass.", use: "Desk, floors, planters" },
  { id: "timber", label: "TIMBER", name: "Smoked walnut slats", line: "Vertical fluting that softens sound and warms the wall behind the mark.", use: "Wall cladding, ceilings" },
  { id: "metal", label: "METAL", name: "Brushed champagne brass", line: "Thin edges and CNC-cut lettering that catch a line of light and nothing more.", use: "Signage, lamp, trims" },
  { id: "light", label: "LIGHT", name: "Warm indirect, 2700 K", line: "Light hides in coves and under the desk, so surfaces glow and fixtures disappear.", use: "Coves, under-lit edges" },
];

export interface Project {
  id: "quiet" | "sora" | "signage";
  title: string;
  sub: string;
  group: string;
  concept: string[];
  materials: { m: string; spec: string }[];
  lighting: string;
}

export const PROJECTS: Project[] = [
  {
    id: "quiet", title: "THE QUIET SPACE", sub: "Wellness reception", group: "WELLNESS SPACE",
    concept: [
      "A reception that lowers your pulse on arrival: a sculpted stone desk, a curved wall and a single tree for scale.",
      "Everything is rounded, nothing competes with the person walking in.",
    ],
    materials: [{ m: "Stone", spec: "Honed travertine desk and floor" }, { m: "Timber", spec: "Pale oak panels, matte oil" }, { m: "Metal", spec: "Brushed brass edge" }, { m: "Light", spec: "Concealed cove, 2700 K" }],
    lighting: "Indirect and low. Light washes the curved wall and rims the desk; no spotlight ever points at a face.",
  },
  {
    id: "sora", title: "SORA ATMOSPHERE", sub: "Refined restaurant", group: "RESTAURANT ATMOSPHERE",
    concept: [
      "A dining room organised around warmth: ring pendants, walnut tables and glass that looks out to planting.",
      "The brief is a room you stay in for another hour.",
    ],
    materials: [{ m: "Stone", spec: "Dark honed floor" }, { m: "Timber", spec: "Walnut tables and slat ceiling" }, { m: "Metal", spec: "Brass ring pendants" }, { m: "Light", spec: "Layered, dimmable, 2400–2700 K" }],
    lighting: "Layered pools of warm light over each table, with a darker perimeter so the room feels held.",
  },
  {
    id: "signage", title: "LUMINOUS SIGNATURE", sub: "Physical CNC-cut ikova signage", group: "BRAND SIGNAGE",
    concept: [
      "The brand mark built as an object: CNC-cut metal standing off a fluted timber wall.",
      "The shadow behind it is part of the design.",
    ],
    materials: [{ m: "Metal", spec: "CNC-cut brass, brushed finish" }, { m: "Timber", spec: "Fluted dark wall panel" }, { m: "Light", spec: "Soft top wash, no halo" }, { m: "Fixing", spec: "Concealed stand-off studs" }],
    lighting: "A soft top-wash grazes the metal so the cut edges read as a thin bright line against the dark slats.",
  },
];

export const CONCEPT_NOTE = "Concept — not a completed client project";
