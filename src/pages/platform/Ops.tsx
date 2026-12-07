import { useEffect, useState } from "react";
import { PRODUCTS, DEFAULT_PRODUCT } from "../../content/products";
import Lightbox from "../Lightbox";
import Peek from "./Peek";
import { useServiceItems, type PlatformProps } from "./shared";
import TechLabel from "../../components/tech/TechLabel";
import { CircuitRail, TraceFrame } from "../../components/tech/TraceFrame";
import { openAgent } from "../../agent/bridge";

/* ================= QUẢNG CÁO & KHÔNG GIAN — "Xưởng không gian": thanh hạng mục, tường trưng bày đổi bố cục, bảng thông tin ================= */
const LAYOUTS = [1, 4] as const;
const ICON = ["▶", "◉", "✦", "▭", "✂", "⌂"];

export default function Ops({ d, open, library }: PlatformProps) {
  const svc = useServiceItems(d);
  const [at, setAt] = useState(0);
  const [lay, setLay] = useState<(typeof LAYOUTS)[number]>(4);
  const [page, setPage] = useState(0);
  const [focus, setFocus] = useState(0);
  const [lb, setLb] = useState<number | null>(null);
  const s = svc[at];
  const pages = Math.max(1, Math.ceil(s.items.length / lay));
  const shown = s.items.slice(page * lay, page * lay + lay);

  useEffect(() => { setPage(0); setFocus(0); }, [at, lay]);
  const info = PRODUCTS[s.title] ?? DEFAULT_PRODUCT;

  return (
    <div className="op">
      <nav className="op-side" aria-label="Hạng mục">
        <b>iKova<small>XƯỞNG KHÔNG GIAN</small></b>
        {svc.map((x, i) => (
          <button key={x.title} className={i === at ? "on" : ""} aria-pressed={i === at} onClick={() => setAt(i)}><i aria-hidden="true">{ICON[i % ICON.length]}</i><span>{x.title}</span></button>
        ))}
        <button onClick={library}><i aria-hidden="true">▦</i><span>Thư viện mẫu</span></button>
      </nav>

      <div className="op-main">
        <div className="op-kpi" key={"k" + s.title}>
          <article className="mx"><span>Hạng mục đang xem</span><b>{String(at + 1).padStart(2, "0")}<small>/ {String(svc.length).padStart(2, "0")}</small></b></article>
          <article className="mx"><span>Mẫu trưng bày</span><b>{s.items.length}</b></article>
          <article className="mx"><span>Phần việc trong gói</span><b>{s.points.length}</b></article>
          <article className="mx"><span>Bước thực hiện</span><b>{info.steps.length}</b></article>
        </div>
        <div className="op-bar">
          <span>TƯỜNG TRƯNG BÀY · {s.items.length} MẪU</span>
          <div role="group" aria-label="Bố cục tường trưng bày">{LAYOUTS.map((l) => <button key={l} className={l === lay ? "on" : ""} aria-pressed={l === lay} onClick={() => setLay(l)}>{l} ô</button>)}</div>
          <div>
            <button onClick={() => { setPage((p) => (p - 1 + pages) % pages); setFocus(0); }} aria-label="Trang mẫu trước">←</button>
            <em>{page + 1}/{pages}</em>
            <button onClick={() => { setPage((p) => (p + 1) % pages); setFocus(0); }} aria-label="Trang mẫu sau">→</button>
          </div>
        </div>
        <div className={`op-wall n${lay}`}>
          <TraceFrame />
          {Array.from({ length: lay }, (_, k) => shown[k]).map((it, k) => (it ? (
            <button key={it.src} className={`op-cell${k === focus ? " on" : ""}`} onClick={() => { if (k === focus) setLb(page * lay + k); else setFocus(k); }}
              onDoubleClick={() => setLb(page * lay + k)} aria-label={k === focus ? `Xem lớn mẫu ${page * lay + k + 1}` : `Chọn mẫu ${page * lay + k + 1}`}>
              <img src={it.src} alt="" />
              <span>{s.items[page * lay + k]?.client ?? "MẪU"} · {String(page * lay + k + 1).padStart(2, "0")}</span>
            </button>
          ) : <div key={`x${k}`} className="op-cell empty" aria-hidden="true">TRỐNG</div>))}
        </div>
        <div className="op-deck">
          <section className="op-flow mx">
            <h2 className="cap"><TechLabel>Quy trình thực hiện</TechLabel></h2>
            <CircuitRail />
            <ol>{info.steps.map((st, i) => <li key={st.t}><b>{i + 1}</b><span><strong>{st.t}</strong><em>{st.d}</em></span></li>)}</ol>
          </section>
        </div>
      </div>

      <aside className="op-panel" key={s.title}>
        <div className="col-body">
        <TechLabel className="cap">{d.tag}</TechLabel>
        <h1 data-page-title tabIndex={-1}>{s.title}</h1>
        <p>{s.line}</p>
        <h2 className="cap">Trong gói</h2>
        <ul>{s.points.map((p) => <li key={p}><i aria-hidden="true" />{p}</li>)}</ul>
        {info.fit.length > 0 && (<><h2 className="cap">Phù hợp với</h2><div className="op-fit">{info.fit.map((p) => <span key={p}>{p}</span>)}</div></>)}
        <Peek items={s.items} onPick={setLb} />
        </div>
        <div className="col-foot">
        <button className="agent-launch" onClick={() => openAgent("Gói này gồm gì?", s.title, shown[focus]?.src, true)}>✦ Hỏi Agent về hạng mục</button>
        <button className="ax-go" onClick={() => open(s.title)}>Lập dự án &amp; đặt →</button>
        {shown[focus] && <button className="ax-ghost" onClick={() => setLb(page * lay + focus)}>Xem lớn mẫu đang chọn</button>}
        </div>
      </aside>

      <Lightbox items={s.items} index={lb} onIndex={setLb} onClose={() => setLb(null)} />
    </div>
  );
}
