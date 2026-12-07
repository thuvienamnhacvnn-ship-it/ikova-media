import { useEffect, useMemo, useState } from "react";
import type { Field, ProductInfo } from "../../content/products";

export interface Saved { code: string; at: string; title: string; text: string }
const KEY = "ikova.orders";
export const readOrders = (): Saved[] => {
  try {
    const orders = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(orders) ? orders.filter((o) => o && ["code", "title", "at", "text"].every((key) => typeof o[key] === "string")) : [];
  } catch { return []; }
};
const write = (v: Saved[]) => { try { localStorage.setItem(KEY, JSON.stringify(v.slice(0, 30))); } catch { /* trình duyệt chặn lưu: bỏ qua */ } };
const makeCode = () => { const d = new Date(); const p = (n: number) => String(n).padStart(2, "0"); return `IK-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`; };

/** Một "nhịp" hỏi–đáp. Bốn cách đặt hàng dùng chung danh sách nhịp này, chỉ khác cách trình bày. */
export type Beat =
  | { key: string; kind: "choice"; label: string; multi: boolean; options: string[] }
  | { key: string; kind: "qty"; label: string }
  | { key: string; kind: "text"; label: string; hint: string; long?: boolean; type?: "tel" | "email" }
  | { key: string; kind: "file"; label: string };

export type Val = string | string[];

export function useOrder(title: string, info: ProductInfo, note: string, onNote: (v: string) => void, preset?: Record<string, Val>) {
  const [v, setV] = useState<Record<string, Val>>(() => ({ ...preset }));
  const [err, setErr] = useState("");
  const [done, setDone] = useState<Saved | null>(null);
  useEffect(() => { setDone(null); setErr(""); }, [title]);
  useEffect(() => {
    if (preset && Object.keys(preset).length) { setV((previous) => ({ ...previous, ...preset })); setDone(null); }
  }, [preset]);

  const beats = useMemo<Beat[]>(() => [
    ...info.fields.map((f: Field): Beat => ({ key: f.key, kind: "choice", label: f.label, multi: f.type === "multi", options: f.options })),
    { key: "_qty", kind: "qty", label: info.qtyLabel },
    { key: "_size", kind: "text", label: info.sizeLabel, hint: info.sizeHint },
    ...(info.brand ? [{ key: "_brand", kind: "text", label: "Tên quán / thương hiệu", hint: "Tên in trên sản phẩm" } as Beat, { key: "_logo", kind: "file", label: "File logo" } as Beat] : []),
    { key: "_note", kind: "text", label: "Ghi chú", hint: "Mô tả thêm, hoặc mẫu muốn làm giống", long: true },
    { key: "_who", kind: "text", label: "Tên người đặt", hint: "Bắt buộc" },
    { key: "_phone", kind: "text", label: "Điện thoại / WhatsApp", hint: "Số để iKova gọi lại", type: "tel" },
    { key: "_mail", kind: "text", label: "Email", hint: "Nếu không để số điện thoại", type: "email" },
  ], [info]);

  const get = (k: string): Val => (k === "_note" ? note : k === "_qty" ? (v[k] ?? "1") : v[k] ?? "");
  const set = (k: string, x: Val) => { setErr(""); if (k === "_note") onNote(x as string); else setV((s) => ({ ...s, [k]: x })); };
  const pick = (k: string, o: string, multi: boolean) => {
    const cur = get(k);
    if (!multi) return set(k, cur === o ? "" : o);
    const a = Array.isArray(cur) ? cur : [];
    set(k, a.includes(o) ? a.filter((x) => x !== o) : [...a, o]);
  };
  const show = (k: string) => { const x = get(k); return Array.isArray(x) ? x.join(", ") : x.trim(); };

  const lines = beats.map((b) => ({ key: b.key, label: b.label, value: show(b.key) })).filter((l) => l.value);
  const text = [`ĐƠN ĐẶT HÀNG — ${title}`, ...lines.map((l) => `${l.label}: ${l.value}`)].join("\n");

  const submit = (): boolean => {
    if (!show("_who")) { setErr("Vui lòng cho biết tên người đặt."); return false; }
    if (!show("_phone") && !show("_mail")) { setErr("Vui lòng để lại số điện thoại / WhatsApp hoặc email để iKova liên hệ lại."); return false; }
    const s: Saved = { code: makeCode(), at: new Date().toLocaleString("vi-VN"), title, text };
    write([s, ...readOrders()]); setDone(s); setErr("");
    return true;
  };

  return { beats, get, set, pick, show, lines, text, err, done, submit, reset: () => setDone(null) };
}
export type Order = ReturnType<typeof useOrder>;
