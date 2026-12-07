import { useState } from "react";
import type { Beat, Order } from "./useOrder";

/** Ô trả lời của một nhịp: thẻ chọn, núm số, dòng viết, vùng thả logo. */
export function Answer({ b, o, onEnter, auto }: { b: Beat; o: Order; onEnter?: () => void; auto?: boolean }) {
  const [over, setOver] = useState(false);
  if (b.kind === "choice") {
    const cur = o.get(b.key);
    return (
      <div className="ax-tiles" role="group" aria-label={b.label}>
        {b.options.map((opt, i) => {
          const on = Array.isArray(cur) ? cur.includes(opt) : cur === opt;
          return (
            <button type="button" key={opt} className={`ax-tile${on ? " on" : ""}`} aria-pressed={on} onClick={() => o.pick(b.key, opt, b.multi)}>
              <i aria-hidden="true">{on ? "✓" : String(i + 1).padStart(2, "0")}</i><span>{opt}</span>
            </button>
          );
        })}
      </div>
    );
  }
  if (b.kind === "qty") {
    const n = Math.max(1, Number(o.get(b.key)) || 1);
    const set = (x: number) => o.set(b.key, String(Math.max(1, Math.min(9999, x))));
    return (
      <div className="ax-qty">
        <button type="button" onClick={() => set(n - 1)} aria-label="Bớt một">−</button>
        <input aria-label={b.label} inputMode="numeric" value={o.get(b.key) as string} onChange={(e) => o.set(b.key, e.target.value.replace(/\D/g, "").slice(0, 4))} onBlur={() => set(n)} onKeyDown={(e) => e.key === "Enter" && onEnter?.()} />
        <button type="button" onClick={() => set(n + 1)} aria-label="Thêm một">+</button>
        <div className="ax-quick">{[1, 5, 10, 20, 50].map((x) => <button type="button" key={x} className={n === x ? "on" : ""} onClick={() => set(x)}>{x}</button>)}</div>
      </div>
    );
  }
  if (b.kind === "file") {
    const name = o.get(b.key) as string;
    const take = (f?: File) => f && o.set(b.key, f.name);
    return (
      <label className={`ax-drop${over ? " over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}>
        <input type="file" className="sr-only" accept="image/*,.pdf,.ai,.svg" onChange={(e) => take(e.target.files?.[0])} />
        <b>{name || "Thả logo vào đây"}</b>
        <span>{name ? "Đã ghi tên file vào đơn — bấm để đổi" : "hoặc bấm để chọn · đơn chỉ ghi tên file, file gửi qua kênh liên hệ"}</span>
      </label>
    );
  }
  const val = o.get(b.key) as string;
  const common = { "aria-label": b.label, value: val, placeholder: b.hint, autoFocus: auto };
  return b.long
    ? <textarea className="ax-line" rows={2} {...common} onChange={(e) => o.set(b.key, e.target.value)} />
    : <input className="ax-line" type={b.type ?? "text"} {...common} onChange={(e) => o.set(b.key, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onEnter?.(); } }} />;
}

/** Màn xác nhận dùng chung. */
export function Done({ o }: { o: Order }) {
  const [copied, setCopied] = useState(false);
  const d = o.done!;
  const full = `Mã đơn: ${d.code}\n${d.text}`;
  const copy = async () => { try { await navigator.clipboard.writeText(full); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* bỏ qua */ } };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([`${full}\n${d.at}\n`], { type: "text/plain;charset=utf-8" }));
    a.download = `${d.code}.txt`; a.click(); URL.revokeObjectURL(a.href);
  };
  return (
    <div className="ax-done" role="status">
      <span className="mono-label">ĐÃ GHI NHẬN ĐƠN</span>
      <h3>Mã đơn {d.code}</h3>
      <pre>{d.text}</pre>
      <p>Đây là bản trình diễn: đơn được lưu trên trình duyệt này và chưa tự gửi tới iKova. Khi có kênh nhận đơn chính thức (email / WhatsApp), nút gửi sẽ nối vào đây. Hiện có thể sao chép hoặc tải đơn để gửi trực tiếp.</p>
      <div className="ax-actions">
        <button type="button" className="ax-go" onClick={copy}>{copied ? "Đã sao chép ✓" : "Sao chép đơn"}</button>
        <button type="button" className="ax-ghost" onClick={download}>Tải đơn (.txt)</button>
        <button type="button" className="ax-ghost" onClick={o.reset}>Sửa đơn</button>
      </div>
    </div>
  );
}
export const NOTE = "Lựa chọn trên đây là gợi ý; iKova xác nhận lại chất liệu, thời gian và chi phí khi báo đơn.";
