import { DEFAULT_PRODUCT, PRODUCTS } from "../content/products";
import { menuOf, poolOf, slug } from "../content/pools";
import { PAGES } from "../content/services";
import { PORTALS } from "../lib/portals";
import { analyse, similar } from "../pages/viewer/vision";

export const DISCLOSURE = "Agent chạy ngay trên trình duyệt theo luật và so màu ảnh — chưa phải mô hình AI trực tuyến.";
export const normalize = (value: string) => slug(value).replace(/-/g, " ");
export const has = (text: string, phrase: string) => ` ${text} `.includes(` ${phrase} `);
export const denied = (text: string) =>
  /^(?:(?:toi|minh|em|anh|chi) )?(?:khong|chua|ko|chang|cha|thoi khong) (?:muon|can|dinh)(?: |$)/.test(text) ||
  /(?:^| )(?:khong|chua|ko|chang|cha(?= (?:muon|can|dinh) )|dung(?! chuyen dong)) (?:muon |can |dinh |co |nen )*(?:dat|mua|gia|hoi|mo|loc|tim|so|chon|tam dung|dung|bat|tat|chuyen|gui|xem|luu)(?: |$)/.test(text);

/** Khách hỏi mua thiết bị: nói thẳng là iKova không bán, không gợi ý bừa. */
export const asksDevice = (text: string) =>
  /(?:^| )(?:mua|ban|lap dat) (?:[a-z0-9]+ ){0,3}?(?:camera|may pos|pos|may tinh|may in|may moc|thiet bi|tivi|dien thoai|loa)(?: |$)/.test(text);

export const PLATFORMS = { marketing: "Studio Canvas", webapp: "iKova OS", print: "Phòng trưng bày", design: "Xưởng không gian" };
export const PORTAL_PROMPTS = {
  marketing: ["Tư vấn thiết kế cho tiệm nail", "Mở Thư viện mẫu", "Tìm mẫu SoRa"],
  webapp: ["Tư vấn website đặt bàn", "Tìm mẫu spa", "Mở Thư viện mẫu"],
  print: ["Tư vấn menu khắc", "Tìm mẫu tông nâu", "Mở Thư viện mẫu"],
  design: ["Tư vấn biển hiệu mặt tiền", "Tìm mẫu ảnh món", "Mở Thư viện mẫu"],
};
export const catalog = PORTALS.flatMap((portal) => PAGES[portal.id].services.map((service) => ({
  portal, service, info: PRODUCTS[service.title] ?? DEFAULT_PRODUCT,
  url: `${portal.path}?sp=${slug(service.title)}`,
})));
export type Entry = typeof catalog[number];

export const samples = catalog.flatMap((entry) => poolOf(entry.service.title, entry.service.imgs).map((image) => {
  const menu = menuOf(image.src);
  const name = image.client ?? entry.service.title;
  const code = menu?.code ?? image.src.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "";
  const search = normalize([name, code, image.brand, image.note, entry.service.title].filter(Boolean).join(" "));
  return { ...image, name, code, search, entry };
}));
export type Sample = typeof samples[number];

const generic = new Set("mua ban may toi minh can muon cho theo mot cai co de va voi lam giup nao cac ve goi tu van dich vu hop phu".split(" "));
const words = (value: string) => value.split(" ").filter((word) => word.length > 1 && !generic.has(word));

export function recommend(query: string) {
  const text = normalize(query);
  const tokens = [...new Set(words(text))];
  return catalog.map((entry) => {
    const { service, info } = entry;
    const criteria = [service.title, ...service.points, ...info.fit, service.line, ...info.fields.flatMap((field) => [field.label, ...field.options])];
    const matches = criteria.map((reason, i) => {
      const phrase = normalize(reason);
      const score = tokens.filter((word) => has(phrase, word)).length;
      return { reason, score: score * (i === 0 ? 2 : 1) + (score >= 2 && has(text, phrase) ? 5 : 0) };
    }).sort((a, b) => b.score - a.score);
    return { entry, reason: matches[0].reason, score: matches[0].score + (matches[1]?.score ?? 0) * .3 };
  }).filter((hit) => hit.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
}

const tones = {
  "đen": [22, 21, 21], "nâu": [112, 71, 44], "kem": [226, 205, 166],
  "vàng": [198, 155, 62], "đỏ": [149, 49, 45], "trắng": [237, 236, 232],
  "xanh lá": [68, 109, 65], "xanh dương": [55, 94, 148],
} as const;
export const toneNames = Object.keys(tones) as (keyof typeof tones)[];

export function findSamples(query: string, scope: Sample[]) {
  const terms = normalize(query).split(" ").filter(Boolean);
  return scope.filter((sample) => terms.every((term) => has(sample.search, term)));
}

export async function searchSamples(query: string, scope: Sample[], reference?: string) {
  let text = normalize(query).replace(/(?:^| )mau (?=den|nau|kem|vang|do|trang|xanh)/g, " tong ").trim();
  const tone = toneNames.find((name) => has(text, `tong ${normalize(name)}`) || text === normalize(name));
  if (tone) text = text.replace(new RegExp(`(?:^| )(?:(?:theo )?tong )?${normalize(tone)}(?= |$)`), " ").trim();
  const near = /(?:^| )(?:cung tong|tuong tu)(?: mau)?(?: |$)/.test(text);
  text = text.replace(/(?:^| )(?:cung tong|tuong tu)(?: mau)?(?= |$)/g, " ").trim();
  const found = findSamples(text, scope);
  if (near && reference) {
    const ranked = await similar(reference, [...new Set(found.map((sample) => sample.src))], 12);
    return ranked.map((src) => found.find((sample) => sample.src === src)!);
  }
  if (!tone) return found;
  const rgb = tones[tone];
  const scored = await Promise.all(found.map(async (sample) => {
    const look = await analyse(sample.src);
    const score = Math.min(...(look?.palette ?? []).filter((color) => color.share >= 8).map((color) => {
      const channels = color.hex.slice(1).match(/../g)!;
      return Math.hypot(...channels.map((channel, i) => parseInt(channel, 16) - rgb[i])) + (100 - color.share) * .22;
    }));
    return { sample, score };
  }));
  return scored.filter((hit) => hit.score < 112).sort((a, b) => a.score - b.score).map((hit) => hit.sample);
}
