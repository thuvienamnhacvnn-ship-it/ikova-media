import { useEffect, useRef, useState } from "react";
import type { ProductInfo } from "../../content/products";
import { denied, DISCLOSURE, normalize } from "../../agent/brain";
import { openAgent } from "../../agent/bridge";
import { CircuitRail } from "../../components/tech/TraceFrame";
import TechLabel from "../../components/tech/TechLabel";

/**
 * Agent tư vấn chạy trên trình duyệt: trả lời từ dữ liệu của dịch vụ, hỏi từng câu để chọn cấu hình,
 * và gọi công cụ so tông màu. Không phải mô hình ngôn ngữ trực tuyến — giao diện nói rõ điều này.
 */
export type Picks = Record<string, string | string[]>;
interface Msg { who: "agent" | "me"; text: string; options?: { label: string; run: () => void }[] }

const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

export default function Agent({ service, sample, line, points, info, picks, setPicks, onSimilar, onOrder }: {
  service: string; sample: string; line: string; points: string[]; info: ProductInfo; picks: Picks; setPicks: (f: (p: Picks) => Picks) => void;
  onSimilar: () => void; onOrder: () => void;
}) {
  const hello = (): Msg => ({ who: "agent", text: `Tôi hỗ trợ cho “${service}”.\n\nTrong gói:\n• ${points.join("\n• ")}${info.fit.length ? `\n\nPhù hợp với:\n• ${info.fit.join("\n• ")}` : ""}\n\nChọn một việc bên dưới hoặc gõ câu hỏi.` });
  const [log, setLog] = useState<Msg[]>([hello()]);
  const [q, setQ] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { setLog([hello()]); }, [service]);
  useEffect(() => { const el = end.current?.parentElement; if (el) el.scrollTop = el.scrollHeight; }, [log]);

  const say = (m: Omit<Msg, "who">) => setLog((l) => [...l, { who: "agent", ...m }]);
  const me = (text: string) => setLog((l) => [...l, { who: "me", text }]);
  const fields = info.fields;

  // hỏi lần lượt từng tuỳ chọn rồi đưa vào đơn
  const guide = (i: number) => {
    if (i >= fields.length) { say({ text: "Đã chọn xong. Tôi đưa các lựa chọn này vào đơn nhé?", options: [{ label: "Đưa vào đơn →", run: onOrder }, { label: "Chọn lại", run: () => guide(0) }] }); return; }
    const f = fields[i];
    say({
      text: `${i + 1}/${fields.length}. ${f.label}?`,
      options: [...f.options.map((o) => ({ label: o, run: () => { me(o); setPicks((p) => ({ ...p, [f.key]: f.type === "multi" ? [o] : o })); guide(i + 1); } })), { label: "Bỏ qua", run: () => { me("Bỏ qua"); guide(i + 1); } }],
    });
  };

  // Chỉ khớp theo CỤM từ rõ nghĩa: "gia đình" không phải hỏi giá, "hộp đèn" không phải "hợp".
  const topics: { label: string; keys: string[]; run: () => void }[] = [
    { label: "Chọn cấu hình giúp tôi", keys: ["chon cau hinh", "chon giup", "cau hinh", "tu van"], run: () => (fields.length ? guide(0) : say({ text: "Dịch vụ này chưa có tuỳ chọn sẵn; bạn mô tả nhu cầu trong phần ghi chú của đơn.", options: [{ label: "Mở đơn →", run: onOrder }] })) },
    { label: "Tìm mẫu cùng tông màu", keys: ["mau tuong tu", "tuong tu", "mau giong", "giong mau", "tong mau", "cung mau", "cung tong", "mau khac", "mau nao khac", "xem them mau", "them mau"], run: () => { onSimilar(); say({ text: "Tôi đang so bố cục màu của mẫu đang xem với các mẫu khác. Kết quả hiện ở dải “Mẫu cùng tông” dưới ảnh." }); } },
    { label: "Gói này gồm gì?", keys: ["gom gi", "gom nhung gi", "co nhung gi", "trong goi", "chuc nang", "lam duoc gi", "goi nay"], run: () => say({ text: `${line}\n• ${points.join("\n• ")}` }) },
    { label: "Hợp với ai?", keys: ["phu hop", "hop voi", "hop cho", "hop quan", "danh cho ai", "cho ai"], run: () => say({ text: info.fit.length ? `Phù hợp với:\n• ${info.fit.join("\n• ")}` : "Dịch vụ này làm theo yêu cầu từng nơi." }) },
    { label: "Cần chuẩn bị gì?", keys: ["chuan bi", "can gui", "can gi", "gui gi"], run: () => say({ text: `Khi đặt bạn nên có:\n• ${[...(info.brand ? ["Logo và tên quán / thương hiệu"] : []), `${info.sizeLabel} (${info.sizeHint || "theo yêu cầu"})`, info.qtyLabel, ...fields.map((f) => f.label)].join("\n• ")}` }) },
    { label: "Quy trình thế nào?", keys: ["quy trinh", "cac buoc", "may buoc", "bao lau", "thoi gian", "khi nao"], run: () => say({ text: `${info.steps.map((s, i) => `${i + 1}. ${s.t}: ${s.d}`).join("\n")}\n\nThời gian cụ thể iKova báo khi xác nhận đơn.` }) },
    { label: "Giá bao nhiêu?", keys: ["gia bao nhieu", "bao nhieu tien", "gia ca", "bang gia", "bao gia", "chi phi", "gia the nao", "gia sao", "gia tien", "hoi gia"], run: () => say({ text: "Giá chưa công bố trên web. Bạn có thể chọn cấu hình và lưu đơn trên trình duyệt.", options: [{ label: "Mở đơn →", run: onOrder }] }) },
  ];
  const has = (n: string, k: string) => new RegExp(`(^|[^a-z0-9])${k}([^a-z0-9]|$)`).test(n);

  /** Câu gõ tay KHÔNG bao giờ tự chuyển trang: muốn đặt thì Agent đưa nút để khách tự bấm. */
  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    me(t); setQ("");
    const n = norm(t).replace(/[?!.,]/g, " ").replace(/\s+/g, " ").trim();
    const refuse = denied(normalize(t));
    const topic = topics.find((x) => x.keys.some((k) => has(n, k)) || (x.label === "Giá bao nhiêu?" && n === "gia"));
    const field = fields.find((f) => has(n, norm(f.label)) || f.options.some((o) => norm(o).length > 4 && has(n, norm(o))));
    if (refuse) say({ text: "Được, tôi không chuyển bạn đi đâu cả. Bạn cứ xem tiếp, cần gì thì hỏi tôi." });
    else if (/^(xin chao|chao|hello|hi|alo)( |$)/.test(n)) say({ text: `Chào bạn. Tôi trả lời được về gói “${service}”: gồm gì, hợp với ai, cần chuẩn bị gì, quy trình, hoặc chọn cấu hình giúp bạn.` });
    else if (/(^| )(cam on|thanks|thank you)( |$)/.test(n)) say({ text: "Không có gì. Bạn cần xem thêm mẫu hay chọn cấu hình thì cứ nói." });
    else if (topic) topic.run();
    else if (has(n, "muon dat") || has(n, "dat hang") || has(n, "dat lam") || has(n, "dat mua") || /^dat( |$)/.test(n)) say({ text: "Bạn muốn đặt? Bấm nút dưới đây để mở đơn; tôi mang theo mẫu đang xem và các mục đã chọn.", options: [{ label: "Mở đơn →", run: onOrder }] });
    else if (field) say({ text: `${field.label} có các lựa chọn:\n• ${field.options.join("\n• ")}` });
    else say({ text: "Câu này tôi chưa có dữ liệu để trả lời chắc chắn. Bạn ghi vào ghi chú của đơn để iKova trả lời trực tiếp.", options: [{ label: "Mở đơn →", run: onOrder }] });
  };

  return (
    <div className="ag">
      <div className="ag-head"><TechLabel>iKova Agent</TechLabel><button onClick={() => openAgent("", service, sample)}>Thanh lệnh</button></div>
      <CircuitRail active />
      <div className="ag-log" aria-live="polite">
        {log.map((m, k) => (
          <div key={k} className={`ag-msg ${m.who}`}>
            <p>{m.text}</p>
            {m.options && k === log.length - 1 && <div className="ag-opts">{m.options.map((o) => <button key={o.label} onClick={o.run}>{o.label}</button>)}</div>}
          </div>
        ))}
        <div ref={end} />
      </div>
      <div className="ag-chips">{topics.map((t) => <button key={t.label} onClick={() => { me(t.label); t.run(); }}>{t.label}</button>)}</div>
      <div className="ag-bar">
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") ask(q); }} placeholder="Hỏi Agent về dịch vụ này…" aria-label="Câu hỏi cho Agent" />
        <button onClick={() => ask(q)} aria-label="Gửi câu hỏi">↵</button>
      </div>
      <small>{DISCLOSURE}{Object.keys(picks).length > 0 ? ` Đã chọn ${Object.keys(picks).length} mục.` : ""}</small>
    </div>
  );
}
