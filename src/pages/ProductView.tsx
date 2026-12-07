import { useEffect, useMemo, useRef, useState } from "react";
import { PAGES, type Service } from "../content/services";
import { DEFAULT_PRODUCT, PRODUCTS, type ProductInfo } from "../content/products";
import { bookOf, poolOf } from "../content/pools";
import type { PortalId } from "../lib/geometry";
import { modalStack, motionStore } from "../lib/motionStore";
import BigFooter from "../components/BigFooter";
import Lightbox, { type LbItem } from "./Lightbox";
import AgentStrip from "../agent/AgentStrip";
import { filterWall, useRoomRequest, useWallFilter } from "../agent/bridge";
import { resetTilt, tiltCard } from "../components/tech/interaction";
import { CircuitRail } from "../components/tech/TraceFrame";
import TechLabel from "../components/tech/TechLabel";
import { DRAFT_EVENT, takeDraft, type Draft } from "./viewer/draft";
import { useOrder } from "./product/useOrder";
import { Chat, Console, Sentence, Ticket } from "./product/Composers";
import { BookStage, ReelStage, BrowserStage, DeckStage, MonitorStage, RibbonStage } from "./product/Stages";
import "./product.css";

/** Mỗi cổng một kiểu: mở trang, tường mẫu, cách đặt hàng đều khác nhau. */
const LOOK = {
  marketing: { Stage: RibbonStage, Composer: Sentence, wall: "masonry", wallH: "Lật lookbook", orderH: "Đặt hàng bằng một câu", orderP: "Bấm vào từng chỗ trống trong câu để chọn." },
  print: { Stage: DeckStage, Composer: Ticket, wall: "masonry", wallH: "Bàn mẫu của xưởng", orderH: "Lập phiếu xưởng", orderP: "Chọn từng bước, phiếu bên cạnh tự điền theo." },
  webapp: { Stage: BrowserStage, Composer: Chat, wall: "frames", wallH: "Kho giao diện", orderH: "Kể nhu cầu như đang nhắn tin", orderP: "Trả lời từng câu, câu nào cũng sửa lại được." },
  design: { Stage: MonitorStage, Composer: Console, wall: "rows", wallH: "Toàn bộ mẫu", orderH: "Lập dự án của bạn", orderP: "Chọn những gì cần, tóm tắt dự án hiện ngay bên cạnh." },
} as const;

const STEP = 24;
const SECTIONS = [["mau", "Mẫu"], ["goi", "Trong gói"], ["quy-trinh", "Quy trình"], ["dat-hang", "Đặt hàng"]] as const;

/** Tường xếp hàng: ghi tỉ lệ thật của ảnh vào ô để các ảnh cùng hàng cao bằng nhau mà không bị cắt. */
const fit = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const im = e.currentTarget;
  im.closest<HTMLElement>(".gl-item")?.style.setProperty("--r", (im.naturalWidth / im.naturalHeight).toFixed(3));
};

const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: motionStore.isPaused() ? "instant" : "smooth", block: "start" });

function OrderBlock({ id, title, info, note, onNote, preset }: { id: PortalId; title: string; info: ProductInfo; note: string; onNote: (v: string) => void; preset?: Draft["fields"] }) {
  const o = useOrder(title, info, note, onNote, preset);
  const { Composer } = LOOK[id];
  const missing = [!o.show("_who") && "Tên người đặt", !o.show("_phone") && !o.show("_mail") && "Điện thoại / WhatsApp hoặc email"].filter(Boolean);
  return <>
    <AgentStrip service={title} prompts={["Chọn cấu hình", "Cần chuẩn bị gì?"]} hint={missing.length ? `Còn thiếu ${missing.join(" · ")}` : "Có thể kiểm tra và lưu đơn trên trình duyệt."} />
    <Composer o={o} title={title} cta={info.cta} />
  </>;
}

/** Trang sản phẩm chuyên sâu của một dịch vụ: mở trang, tường mẫu, nội dung gói, quy trình, đặt hàng. */
export default function ProductView({ id, service, onBack, onOpen }: { id: PortalId; service: Service; onBack: () => void; onOpen: (title: string) => void }) {
  const d = PAGES[id];
  const look = LOOK[id];
  const info = PRODUCTS[service.title] ?? DEFAULT_PRODUCT;
  const pool = useMemo(() => poolOf(service.title, service.imgs), [service]);
  const Stage = pool.some((p) => bookOf(p.src)) ? BookStage : service.title.startsWith("Video") ? ReelStage : look.Stage;
  const [lb, setLb] = useState<number | null>(null);
  const [roomPreset, setRoomPreset] = useState<{ pin?: LbItem; key: number }>();
  const filter = useWallFilter(service.title);
  const [count, setCount] = useState(STEP);
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState<Draft["fields"]>();
  const [here, setHere] = useState("");
  const [atTop, setAtTop] = useState(true);
  const lbRef = useRef<number | null>(null); lbRef.current = lb;
  const root = useRef<HTMLDivElement>(null);

  // Nhận lựa chọn từ phòng xem mẫu (cả khi đang ở đúng trang này lẫn khi vừa chuyển tới) rồi cuộn tới đơn.
  useEffect(() => {
    let timer: number | undefined;
    const apply = () => {
      const d = takeDraft(service.title);
      if (!d) return;
      setNote((n) => (n.includes(d.note) ? n : `${n ? n + "\n" : ""}${d.note}`));
      setDraft(d.fields);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => jump("dat-hang"), motionStore.isPaused() ? 0 : 420);
    };
    apply();
    window.addEventListener(DRAFT_EVENT, apply);
    return () => { window.removeEventListener(DRAFT_EVENT, apply); window.clearTimeout(timer); };
  }, [service.title]);
  // Esc: đóng ảnh lớn trước; không còn ảnh thì quay lại trang dịch vụ. modalStack chặn App đóng cả trang.
  useEffect(() => {
    modalStack.push();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && lbRef.current === null && !document.querySelector(".agent-modal")) onBack(); };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); modalStack.pop(); };
  }, [onBack]);
  // Thanh nổi: tô mục đang xem.
  useEffect(() => {
    const els = SECTIONS.map(([k]) => root.current?.querySelector(`#${k}`)).filter(Boolean) as Element[];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setHere(e.target.id); else setHere((h) => (h === e.target.id ? "" : h)); }), { rootMargin: "-45% 0px -45% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [service.title]);

  // Thanh nổi chỉ hiện khi đã cuộn qua phần mở trang, để không che nút ở đó.
  useEffect(() => {
    const box = root.current?.closest(".page-scroll");
    if (!box) return;
    const f = () => setAtTop(box.scrollTop < 260);
    f(); box.addEventListener("scroll", f, { passive: true });
    return () => box.removeEventListener("scroll", f);
  }, [service.title]);

  const items = useMemo(() => pool.map((p) => ({ src: p.src, title: p.client ?? service.title, line: service.line, note: p.note, client: p.client, brand: p.brand, demo: p.demo, real: p.real, url: p.url, service: service.title })), [pool, service]);
  const wall = items.map((item, index) => ({ item, index })).filter(({ item }) => !filter || filter.srcs.has(item.src));
  const closeRoom = () => { setLb(null); setRoomPreset(undefined); };
  useRoomRequest(service.title, (request) => {
    const index = items.findIndex((item) => item.src === request.src);
    if (index < 0) return false;
    setRoomPreset((previous) => ({ pin: request.pin, key: (previous?.key ?? 0) + 1 }));
    setLb(index);
    return true;
  });
  const same = d.services.filter((s) => s.title !== service.title);
  // ảnh minh họa cho khối "trong gói" và quy trình: lấy từ cuối kho để không lặp ảnh vừa thấy ở đầu trang
  const art = (k: number) => items[Math.max(0, items.length - 1 - k) % Math.max(1, items.length)];

  return (
    <div className={`pv pv-${id}`} ref={root}>
      <nav className="pv-crumb" aria-label="Đường dẫn">
        <button onClick={onBack}>← {d.tag}</button><span aria-hidden="true">/</span><span>{service.title}</span>
      </nav>

      <Stage key={service.title} items={items} title={service.title} line={service.line} tag={d.tag} open={setLb}
        actions={<><button className="ax-go" onClick={() => jump("dat-hang")}>{info.cta} ↓</button><button className="ax-ghost" onClick={() => jump("mau")}>Xem {items.length} mẫu</button></>} />

      <section className="pv-sec" id="mau">
        <header className="pv-sh"><h2><TechLabel>{look.wallH}</TechLabel></h2><p>{wall.length} mẫu. Bấm vào mẫu để vào phòng xem: phóng chi tiết, so sánh, hỏi Agent và đặt theo mẫu.</p></header>
        <AgentStrip service={service.title} search prompts={["Tìm mẫu tông nâu", "So hai mẫu"]} />
        {filter && <div className="agent-filter" role="status"><span>{filter.label} · {wall.length}/{items.length} mẫu</span><button onClick={() => filterWall(service.title)}>Bỏ lọc Agent</button></div>}
        <div className={`gl gl-${look.wall}`}>
          {wall.slice(0, count).map(({ item: p, index: i }) => (
            <button key={p.src} className={`gl-item${p.demo ? "" : " whole"}`} onPointerMove={tiltCard} onPointerLeave={resetTilt} onClick={() => setLb(i)} aria-label={`Xem mẫu ${i + 1}`}>
              {look.wall === "frames" && <span className="gl-chrome" aria-hidden="true"><i /><i /><i /></span>}
              <span className="gl-pic"><img src={p.src} alt="" loading="lazy" draggable={false} onLoad={look.wall === "rows" ? fit : undefined} /></span>
              <span className="gl-cap"><b>{p.client ?? `Mẫu ${String(i + 1).padStart(3, "0")}`}</b><em>{bookOf(p.src) ? "◧ Xem 3D 2 mặt" : p.real ? "Web đã làm" : p.demo ? "Mẫu minh họa" : "Ảnh mẫu tạm"}</em></span>
            </button>
          ))}
        </div>
        {wall.length > count && <button className="ax-ghost gl-more" onClick={() => setCount((c) => c + STEP)}>Mở thêm {Math.min(STEP, wall.length - count)} mẫu · còn {wall.length - count}</button>}
      </section>

      <section className="pv-sec" id="goi">
        <header className="pv-sh"><h2><TechLabel>Trong gói có gì</TechLabel></h2></header>
        <AgentStrip service={service.title} prompts={["Gói này gồm gì?", "Phù hợp với ai?"]} />
        <div className={`bn bn-n${service.points.length}`}>
          {service.points.map((p, i) => (
            <article key={p} className="bn-pt">
              <button className="bn-art" onClick={() => setLb(items.indexOf(art(i)))} aria-label={`Xem ảnh minh họa: ${p}`}><img src={art(i)?.src} alt="" loading="lazy" /></button>
              <div><b>{String(i + 1).padStart(2, "0")}</b><h3>{p}</h3></div>
            </article>
          ))}
          {info.fit.length > 0 && <article className="bn-fit"><TechLabel className="mono-label">PHÙ HỢP VỚI</TechLabel><ul>{info.fit.map((p) => <li key={p}>{p}</li>)}</ul></article>}
        </div>
      </section>

      <section className="pv-sec" id="quy-trinh">
        <header className="pv-sh"><h2><TechLabel>Từ yêu cầu đến khi nhận hàng</TechLabel></h2></header>
        <CircuitRail active />
        <ol className="tl">{info.steps.map((s, i) => <li key={s.t} className="mx tick"><b>{String(i + 1).padStart(2, "0")}</b><h3>{s.t}</h3><p>{s.d}</p></li>)}</ol>
      </section>

      <section className="pv-sec" id="dat-hang">
        <header className="pv-sh"><h2><TechLabel>{look.orderH}</TechLabel></h2><p>{look.orderP}</p></header>
        {draft && note && <p className="pv-picked" role="status">Đơn đã nhận từ phòng xem mẫu: {note.split("\n").pop()}</p>}
        <OrderBlock id={id} title={service.title} info={info} note={note} onNote={setNote} preset={draft} />
      </section>

      {same.length > 0 && (
        <section className="pv-sec">
          <header className="pv-sh"><h2>Dịch vụ cùng nhóm</h2></header>
          <div className="pv-same">
            {same.map((s) => (
              <button key={s.title} onClick={() => onOpen(s.title)}><img src={poolOf(s.title, s.imgs)[0]?.src} alt="" loading="lazy" /><span>{s.title}</span></button>
            ))}
          </div>
        </section>
      )}

      <BigFooter cta={info.cta} onCta={() => jump("dat-hang")} />

      <nav className={`dock${atTop || here === "dat-hang" ? " away" : ""}`} aria-label="Đi nhanh trong trang">
        {SECTIONS.map(([k, label]) => <button key={k} className={here === k ? "on" : ""} aria-current={here === k ? "true" : undefined} onClick={() => jump(k)}>{label}</button>)}
      </nav>

      <Lightbox key={roomPreset?.key ?? 0} items={items} index={lb} initialPin={roomPreset?.pin} onIndex={setLb} onClose={closeRoom} />
    </div>
  );
}
