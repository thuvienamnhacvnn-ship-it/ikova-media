/** Nội dung trang Print. Mọi thông số giấy là GỢI Ý cho concept, không phải số liệu khách hàng. */
export type FinishId = "uncoated" | "soft" | "foil" | "emboss";

export interface Finish {
  id: FinishId;
  label: string;
  line: string;
  specs: { k: string; v: string }[];
}

export const FINISHES: Finish[] = [
  {
    id: "uncoated", label: "UNCOATED",
    line: "Open cotton fibre, matte and honest. Ink sinks in; the page keeps its tooth and takes pencil, pen and fingertip equally well.",
    specs: [{ k: "Stock", v: "Cotton-blend, natural white" }, { k: "Weight", v: "300–350 gsm" }, { k: "Print", v: "Offset, matte inks" }],
  },
  {
    id: "soft", label: "SOFT TOUCH",
    line: "A velvet laminate that mutes reflections and feels like suede. Dark colours turn deep and quiet; edges stay crisp.",
    specs: [{ k: "Stock", v: "Black-core board" }, { k: "Weight", v: "350–400 gsm" }, { k: "Finish", v: "Soft-touch lamination" }],
  },
  {
    id: "foil", label: "FOIL",
    line: "Hot-foil stamping pressed into the sheet. Marks catch light as you turn the piece, then settle back to calm.",
    specs: [{ k: "Foil", v: "Champagne gold, matte-metallic" }, { k: "Method", v: "Hot-foil stamp, single pass" }, { k: "Best for", v: "Logo, rules, small type" }],
  },
  {
    id: "emboss", label: "EMBOSS",
    line: "Tone-on-tone relief. Contour lines rise out of the paper with no ink at all, and you read them with your thumb.",
    specs: [{ k: "Method", v: "Blind emboss, magnesium die" }, { k: "Depth", v: "0.3–0.5 mm" }, { k: "Best for", v: "Covers, cards, seals" }],
  },
];

export interface PrintGroup {
  id: "identity" | "editorial" | "menu";
  index: string;
  title: string;
  tag: string;
  kicker: string;
  body: string[];
  specs: { k: string; v: string }[];
}

export const PRINT_GROUPS: PrintGroup[] = [
  {
    id: "identity", index: "01", title: "VERDANT IDENTITY", tag: "BRAND STATIONERY", kicker: "Envelope · card · stationery",
    body: [
      "A sage envelope with string-and-button closure, a deep green card carrying the mark in foil, and a cream correspondence card with a blind-embossed border.",
      "Concept set: it shows how one identity can move across three paper personalities without changing its voice.",
    ],
    specs: [{ k: "Envelope", v: "Sage cotton stock, string closure" }, { k: "Card", v: "Dark green, foil mark" }, { k: "Stationery", v: "Cream, blind emboss" }],
  },
  {
    id: "editorial", index: "02", title: "OBJECT / 01", tag: "EDITORIAL", kicker: "Architecture · materials · atmosphere",
    body: [
      "An editorial spread built around a single room: large monochrome photography beside a quiet cream page for the text.",
      "Concept layout: generous margins, one serif voice, captions set in small mono.",
    ],
    specs: [{ k: "Format", v: "Portrait, lay-flat binding" }, { k: "Paper", v: "Uncoated text, matte image stock" }, { k: "Grid", v: "Two-column, wide gutter" }],
  },
  {
    id: "menu", index: "03", title: "SORA MENU", tag: "MENUS & CATALOGUES", kicker: "Restaurant menu · bound cover",
    body: [
      "A stab-bound black cover with a gold wordmark and a sage insert for the courses. Made to be handled at the table, not just read.",
      "Concept piece: no real menu items or prices are shown.",
    ],
    specs: [{ k: "Cover", v: "Black soft-touch board" }, { k: "Binding", v: "Japanese stab stitch" }, { k: "Insert", v: "Sage uncoated card" }],
  },
];

export const PRINT_NOTE = "Concept mockups — specifications are suggestions, confirmed at proof stage.";
