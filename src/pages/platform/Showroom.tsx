import { useEffect, useRef, useState } from "react";
import { useMotionPaused } from "../../lib/motionStore";
import Lightbox from "../Lightbox";
import { PRODUCTS, DEFAULT_PRODUCT } from "../../content/products";
import Peek from "./Peek";
import TechLabel from "../../components/tech/TechLabel";
import { TraceFrame } from "../../components/tech/TraceFrame";
import { openAgent } from "../../agent/bridge";
import { matte, useServiceItems, type PlatformProps } from "./shared";

/* ================= IN ẤN & MENU — "Phòng trưng bày xoay": vòng mẫu 3D + kệ chất liệu ================= */
const MAX = 12;

export default function Showroom({ d, open, library }: PlatformProps) {
  const svc = useServiceItems(d);
  const [at, setAt] = useState(0);
  const s = svc[at];
  const ring = s.items.slice(0, MAX);
  const n = Math.max(ring.length, 3);
  const step = 360 / Math.max(n, 6);
  const [angle, setAngle] = useState(0);
  const [lb, setLb] = useState<number | null>(null);
  const [hold, setHold] = useState(false);
  const paused = useMotionPaused();
  const drag = useRef<{ x: number; a: number; moved: boolean } | null>(null);
  const swallow = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(300);

  useEffect(() => {
    const el = stage.current!;
    const ro = new ResizeObserver(() => setW(Math.round(Math.max(170, Math.min(480, el.clientWidth * (el.clientWidth < 600 ? 0.58 : 0.36), (el.clientHeight - 96) / 1.34)))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { setAngle(0); }, [at]);
  // tự xoay từng nấc khi không ai chạm
  useEffect(() => {
    if (paused || hold || lb !== null || ring.length < 2) return;
    const t = setInterval(() => setAngle((a) => a - step), 3800);
    return () => clearInterval(t);
  }, [paused, hold, lb, step, ring.length]);

  const count = ring.length;
  const front = (() => { const k = Math.round(-angle / step); const m = Math.max(count, 6); const i = ((k % m) + m) % m; return i < count ? i : -1; })();
  const turn = (dir: number) => setAngle((a) => a - dir * step);
  const radius = Math.round((w / 2) / Math.tan(Math.PI / Math.max(n, 6)) + 34);

  return (
    <div className="sr">
      <aside className="sr-shelf" aria-label="Kệ chất liệu">
        <span className="cap">Kệ chất liệu</span>
        {svc.map((x, i) => (
          <button key={x.title} className={i === at ? "on" : ""} aria-pressed={i === at} onClick={() => setAt(i)}>
            <img src={x.items[0]?.src} alt="" /><span>{x.title}<em>{x.items.length} mẫu</em></span>
          </button>
        ))}
      </aside>

      <div className="sr-mid">
      <header className="sr-top" key={"t" + s.title}>
        <b>{s.title}</b>
        <span>{String(at + 1).padStart(2, "0")} / {String(svc.length).padStart(2, "0")} · {s.items.length} mẫu</span>
      </header>
      <div className="sr-stage tick" ref={stage} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}
        onClick={(e) => {
          // Trình duyệt dò điểm bấm 3D không ổn định ở vài góc xoay: bấm trúng nền thì tìm thẻ nằm dưới ngón tay.
          if ((e.target as HTMLElement).closest(".sr-card, .sr-ctl")) return;
          const hit = [".sr-card.front", ".sr-card:not(.front)"].flatMap((q) => [...stage.current!.querySelectorAll<HTMLButtonElement>(q)])
            .find((c) => { const r = c.getBoundingClientRect(); return c.style.visibility !== "hidden" && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
          hit?.click();
        }}
        tabIndex={0} aria-label="Vòng trưng bày, dùng phím trái phải để xoay"
        onKeyDown={(e) => { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); }}
        onPointerDown={(e) => { if ((e.target as HTMLElement).closest(".sr-ctl")) return; drag.current = { x: e.clientX, a: angle, moved: false }; swallow.current = false; }}
        onPointerMove={(e) => { const g = drag.current; if (!g) return; const dx = e.clientX - g.x; if (!g.moved && Math.abs(dx) < 6) return; if (!g.moved) { g.moved = true; stage.current!.setPointerCapture(e.pointerId); } setAngle(g.a + dx * 0.28); }}
        onPointerUp={() => { const g = drag.current; drag.current = null; if (g?.moved) { swallow.current = true; setAngle((a) => Math.round(a / step) * step); } }}
        onPointerCancel={() => { drag.current = null; }}>
        <TraceFrame />
        <div className="sr-world" style={{ transform: `translateZ(${3 - radius}px)` }}>
          <div className="sr-ring" style={{ transform: `rotateY(${angle}deg)` }}>
            {ring.map((it, i) => {
              const rel = ((((i * step + angle) % 360) + 540) % 360) - 180;
              const far = Math.abs(rel) > 100;
              return (
                <button key={s.title + it.src} className={`sr-card${i === front ? " front" : ""}`} tabIndex={i === front ? 0 : -1} aria-hidden={far || undefined}
                  style={{ width: w, height: Math.round(w * 1.3), marginLeft: -w / 2, transform: `rotateY(${i * step}deg) translateZ(${radius}px)`, visibility: far ? "hidden" : "visible" }}
                  aria-label={i === front ? "Xem lớn mẫu đang ở giữa" : `Đưa mẫu ${i + 1} ra giữa`}
                  onClick={() => { if (swallow.current) { swallow.current = false; return; } if (i === front) setLb(i); else setAngle((a) => a - rel); }}>
                  <img src={it.src} alt="" draggable={false} onLoad={matte} />
                </button>
              );
            })}
          </div>
        </div>
        <div className="sr-ctl">
          <button onClick={() => turn(-1)} aria-label="Xoay sang trái">←</button>
          <span>Kéo để xoay · bấm mẫu giữa để xem lớn</span>
          <button onClick={() => turn(1)} aria-label="Xoay sang phải">→</button>
        </div>
      </div>
      <div className="sr-film" aria-label="Toàn bộ mẫu của chất liệu này">
        {s.items.slice(0, 40).map((it, i) => (
          <button key={it.src} className={i === front ? "on" : ""} aria-label={`Mẫu ${i + 1}`} onClick={() => { if (i < count) setAngle(-i * step); else setLb(i); }}><img src={it.src} alt="" loading="lazy" /></button>
        ))}
        {s.items.length > 40 && <button className="more" onClick={library}>+{s.items.length - 40}<small>xem hết</small></button>}
      </div>
      </div>

      <section className="sr-plate" key={s.title}>
        <div className="col-body">
        <TechLabel className="cap">{d.tag}</TechLabel>
        <h1 data-page-title tabIndex={-1}>{s.title}</h1>
        <p>{s.line}</p>
        <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
        <span className="cap">Từ yêu cầu đến giao hàng</span>
        <ol>{(PRODUCTS[s.title] ?? DEFAULT_PRODUCT).steps.map((st, i) => <li key={st.t}><b>{i + 1}</b>{st.t}</li>)}</ol>
        <Peek items={s.items} onPick={setLb} />
        </div>
        <div className="col-foot">
        <button className="agent-launch" onClick={() => openAgent("Chọn cấu hình", s.title, s.items[front]?.src, true)}>✦ Chọn cấu hình với Agent</button>
        <div className="sr-btns">
          <button className="ax-go" onClick={() => open(s.title)}>Vào xưởng &amp; lập phiếu →</button>
          <button className="ax-ghost" onClick={library}>Thư viện mẫu</button>
        </div>
        </div>
      </section>

      <Lightbox items={s.items} index={lb} onIndex={setLb} onClose={() => setLb(null)} />
    </div>
  );
}
