import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import type { LbItem } from "../Lightbox";
import { bookOf } from "../../content/pools";
import MenuBook from "../viewer/MenuBook";
import TechLabel from "../../components/tech/TechLabel";
import { CircuitRail, TraceFrame } from "../../components/tech/TraceFrame";
import { useMotionPaused } from "../../lib/motionStore";

export interface StageProps { items: LbItem[]; title: string; line: string; tag: string; open: (i: number) => void; actions: ReactNode }

/** Tiêu đề chạy chữ: từng từ trồi lên. */
function Kinetic({ text }: { text: string }) {
  const still = useMotionPaused();
  return (
    <h1 className="st-h1" data-page-title tabIndex={-1} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="st-w" aria-hidden="true">
          <motion.span initial={still ? false : { y: "105%" }} animate={{ y: 0 }} transition={still ? { duration: 0 } : { duration: 0.7, delay: 0.08 + i * 0.055, ease: [0.2, 0.7, 0.2, 1] }}>{w}</motion.span>
        </span>
      ))}
    </h1>
  );
}
const Head = ({ p, children }: { p: StageProps; children?: ReactNode }) => (
  <div className="st-head">
    <TechLabel className="mono-label">{p.tag}</TechLabel>
    <Kinetic text={p.title} />
    <p>{p.line}</p>
    {children}
    <div className="st-actions">{p.actions}</div>
  </div>
);

function StageFacts({ count, item, at }: { count: number; item?: LbItem; at?: number }) {
  const kind = item?.real ? "Web đã làm" : item?.demo ? "Mẫu minh họa" : "Ảnh mẫu tạm";
  return <div className="stage-facts">
    <CircuitRail />
    <span>{at === undefined ? `${count} mẫu trong kho` : `Mẫu ${at + 1} / ${count}`}</span>
    {item && <span>{item.client && `${item.client} · `}{kind}</span>}
  </div>;
}

/* ===== Marketing: ba dải lookbook trôi ngược chiều ===== */
export function RibbonStage(p: StageProps) {
  const rows = useMemo(() => {
    const src = p.items.slice(0, 24).map((it, i) => ({ it, i }));
    const per = Math.ceil(src.length / (src.length >= 15 ? 3 : src.length >= 8 ? 2 : 1));
    return Array.from({ length: Math.ceil(src.length / Math.max(1, per)) }, (_, r) => src.slice(r * per, (r + 1) * per));
  }, [p.items]);
  return (
    <section className="st st-ribbon">
      <Head p={p} />
      <div className="rb exhibition-panel">
        <TraceFrame />
        {rows.map((row, r) => (
          <div className={`rb-row${r % 2 ? " rev" : ""}`} key={r}>
            <div className="rb-track" style={{ animationDuration: `${Math.max(28, row.length * 7) + r * 6}s` }}>
              {[0, 1].map((copy) => row.map(({ it, i }) => (
                <button key={`${copy}-${it.src}`} onClick={() => p.open(i)} tabIndex={-1} aria-hidden={copy ? true : undefined} aria-label={`Xem mẫu ${i + 1}`}><img src={it.src} alt="" draggable={false} /></button>
              )))}
            </div>
          </div>
        ))}
        <StageFacts count={p.items.length} />
      </div>
    </section>
  );
}

/* ===== In ấn: xấp mẫu 3D, kéo hoặc lật ===== */
export function DeckStage(p: StageProps) {
  const list = p.items.slice(0, 14);
  const n = list.length;
  const [at, setAt] = useState(0);
  const down = useRef<number | null>(null);
  const dragged = useRef(false);
  useEffect(() => setAt(0), [p.title]);
  const go = (d: number) => setAt((a) => (a + d + n) % n);
  const rel = (i: number) => { let d = i - at; if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d; };
  return (
    <section className="st st-deck">
      <Head p={p} />
      <div className="dk exhibition-panel" tabIndex={0} aria-roledescription="xấp ảnh" aria-label="Xấp mẫu, dùng phím trái phải để lật"
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
        onPointerDown={(e) => { down.current = e.clientX; dragged.current = false; }}
        onPointerUp={(e) => { if (down.current === null) return; const dx = e.clientX - down.current; down.current = null; if (Math.abs(dx) > 40) { dragged.current = true; go(dx < 0 ? 1 : -1); } }}
        onPointerCancel={() => { down.current = null; }}>
        <TraceFrame />
        {list.map((it, i) => {
          const d = rel(i);
          if (Math.abs(d) > 3) return null;
          return (
            <button key={it.src} className={`dk-card${d === 0 ? " top" : ""}`} tabIndex={d === 0 ? 0 : -1} aria-label={d === 0 ? "Xem ảnh lớn" : `Đưa mẫu ${i + 1} ra giữa`}
              style={{ transform: `translate(-50%,-50%) translateX(${d * 34}%) translateZ(${-Math.abs(d) * 150}px) rotateY(${d * -17}deg)`, zIndex: 10 - Math.abs(d), opacity: Math.abs(d) === 3 ? 0 : 1 }}
              onClick={() => { if (dragged.current) { dragged.current = false; return; } if (d === 0) p.open(i); else setAt(i); }}>
              <img src={it.src} alt="" draggable={false} />
            </button>
          );
        })}
        <div className="dk-nav" onPointerDown={(e) => e.stopPropagation()}>
          <button onClick={() => go(-1)} aria-label="Mẫu trước">←</button>
          <span>{String(at + 1).padStart(2, "0")} — {String(n).padStart(2, "0")} · kéo để lật</span>
          <button onClick={() => go(1)} aria-label="Mẫu sau">→</button>
        </div>
        <div className="dk-facts"><StageFacts count={n} item={list[at]} at={at} /></div>
      </div>
    </section>
  );
}

/* ===== Website: cửa sổ trình duyệt + thanh lệnh chọn ngành ===== */
export function BrowserStage(p: StageProps) {
  const demos = p.items.map((it, i) => ({ it, i })).filter((x) => x.it.demo);
  const list = (demos.length ? demos : p.items.map((it, i) => ({ it, i }))).slice(0, 8);
  const [at, setAt] = useState(0);
  const [q, setQ] = useState("");
  const [miss, setMiss] = useState(false);
  useEffect(() => { setAt(0); setQ(""); setMiss(false); }, [p.title]);
  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();
  const nameOf = (it: LbItem, k: number) => it.brand ?? `Mẫu ${k + 1}`;
  const find = (text: string) => {
    setQ(text);
    const t = norm(text.trim()); if (!t) { setMiss(false); return; }
    const k = list.findIndex((x, j) => norm(`${nameOf(x.it, j)} ${x.it.client ?? ""}`).includes(t));
    if (k >= 0) setAt(k);
    setMiss(k < 0);
  };
  const cur = list[Math.min(at, list.length - 1)];
  return (
    <section className="st st-browser">
      <Head p={p}>
        {demos.length > 0 ? (
          <>
            <label className="br-prompt">
              <span aria-hidden="true">›</span>
              <input value={q} onChange={(e) => find(e.target.value)} placeholder="Gõ ngành của bạn: nail, nhà hàng, spa…" aria-label="Tìm mẫu theo ngành" />
            </label>
            {miss && <small className="br-miss" role="status">Chưa có mẫu cho ngành này — chọn mẫu gần nhất bên dưới hoặc ghi trong đơn.</small>}
            <div className="br-chips">{list.map((x, k) => <button key={x.it.src} className={k === at ? "on" : ""} aria-pressed={k === at} onClick={() => setAt(k)}>{nameOf(x.it, k)}</button>)}</div>
          </>
        ) : (
          <div className="br-thumbs">{list.map((x, k) => <button key={x.it.src} className={k === at ? "on" : ""} aria-pressed={k === at} aria-label={`Xem thử mẫu ${k + 1}`} onClick={() => setAt(k)}><img src={x.it.src} alt="" /></button>)}</div>
        )}
      </Head>
      <div className="br exhibition-panel">
        <TraceFrame />
        <div className="br-bar"><i /><i /><i /><span>xem thử · {cur?.it.client ?? p.title}</span></div>
        <button className="br-view" onClick={() => cur && p.open(cur.i)} aria-label="Xem ảnh lớn">
          {cur && <img key={cur.it.src} src={cur.it.src} alt={cur.it.client ?? p.title} />}
        </button>
        <StageFacts count={list.length} item={cur?.it} at={at} />
        <p>Bấm vào ảnh để soi chi tiết hoặc cuộn ảnh dài trong phòng xem.</p>
      </div>
    </section>
  );
}

/* ===== Quảng cáo & không gian: tường trưng bày nhiều khung ===== */
export function MonitorStage(p: StageProps) {
  const list = p.items.slice(0, 7);
  const [at, setAt] = useState(0);
  useEffect(() => setAt(0), [p.title]);
  return (
    <section className="st st-mon">
      <div className="mn">
        <div className="mn-brief"><Head p={p} /></div>
        <div className="mn-main-shell exhibition-panel">
          <TraceFrame />
          <button className="mn-main" onClick={() => p.open(at)} aria-label="Xem ảnh lớn">
            {list[at] && <img key={list[at].src} src={list[at].src} alt={p.title} />}
          </button>
          <StageFacts count={list.length} item={list[at]} at={at} />
        </div>
        <div className="mn-side">
          {list.map((it, i) => (
            <button key={it.src} className={i === at ? "on" : ""} aria-pressed={i === at} onClick={() => setAt(i)}>
              <img src={it.src} alt="" /><span>MẪU {String(i + 1).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ===== Menu có bản 3D: cuốn menu xoay hai mặt, mở lật xem bên trong ===== */
export function BookStage(p: StageProps) {
  const books = p.items.map((it, i) => ({ it, i, book: bookOf(it.src) })).filter((x) => x.book);
  const [at, setAt] = useState(0);
  useEffect(() => setAt(0), [p.title]);
  const cur = books[Math.min(at, books.length - 1)];
  if (!cur) return <DeckStage {...p} />;
  return (
    <section className={`st st-book${cur.book!.ratio > 1.5 ? " wide-book" : ""}`}>
      <Head p={p}>
        <div className="st-book-pick" role="group" aria-label="Chọn cuốn menu 3D">
          {books.map((b, k) => <button key={b.it.src} className={k === at ? "on" : ""} aria-pressed={k === at} onClick={() => setAt(k)}><img src={b.it.src} alt="" />{b.it.client}</button>)}
        </div>
        <button className="ax-ghost" onClick={() => p.open(cur.i)}>Vào phòng xem mẫu này</button>
      </Head>
      <div className="st-book-stage"><MenuBook key={cur.it.src} book={cur.book!} name={cur.it.client ?? p.title} sample={cur.it.src} /></div>
    </section>
  );
}

/* ===== Video quảng cáo: thước phim xem thử dựng từ khung hình ===== */
export function ReelStage(p: StageProps) {
  const list = p.items.slice(0, 8);
  const [at, setAt] = useState(0);
  const [play, setPlay] = useState(true);
  const [tall, setTall] = useState(false);
  const still = useMotionPaused();
  useEffect(() => setAt(0), [p.title]);
  useEffect(() => {
    if (!play || still || list.length < 2) return;
    const t = setTimeout(() => setAt((a) => (a + 1) % list.length), 3600);
    return () => clearTimeout(t);
  }, [at, play, still, list.length]);
  const cur = list[at];
  return (
    <section className="st st-book">
      <Head p={p}>
        <div className="st-book-pick" role="group" aria-label="Chọn cảnh">
          {list.map((it, k) => <button key={it.src} className={k === at ? "on" : ""} aria-pressed={k === at} onClick={() => { setAt(k); setPlay(false); }}><img src={it.src} alt="" />{it.client}</button>)}
        </div>
      </Head>
      <div className={`reel exhibition-panel${tall ? " tall" : ""}${play && !still ? " run" : ""}`}>
        <TraceFrame />
        <button className="reel-screen" onClick={() => p.open(at)} aria-label="Vào phòng xem cảnh này">
          {cur && <img key={cur.src} className={`k${at % 4}`} src={cur.src} alt={cur.client ?? p.title} />}
        </button>
        <div className="reel-line" aria-hidden="true">{list.map((it, k) => <i key={it.src} className={k < at ? "done" : k === at ? "now" : ""}><b /></i>)}</div>
        <div className="reel-bar" role="group" aria-label="Điều khiển thước phim">
          <button onClick={() => setPlay(!play)} aria-pressed={play}>{play ? "❚❚ Tạm dừng" : "▶ Phát"}</button>
          <button className={!tall ? "on" : ""} onClick={() => setTall(false)}>Ngang 16:9</button>
          <button className={tall ? "on" : ""} onClick={() => setTall(true)}>Dọc 9:16</button>
        </div>
        <StageFacts count={list.length} item={cur} at={at} />
        <p>Xem thử nhịp dựng từ khung hình minh họa — chưa phải video đã quay.</p>
      </div>
    </section>
  );
}
