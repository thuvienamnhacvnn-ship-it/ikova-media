import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PRODUCTS, DEFAULT_PRODUCT } from "../../content/products";
import Lightbox from "../Lightbox";
import { ASSETS } from "../../lib/assets";
import Peek from "./Peek";
import TechLabel from "../../components/tech/TechLabel";
import { TraceFrame } from "../../components/tech/TraceFrame";
import { openAgent } from "../../agent/bridge";
import { useServiceItems, type Item, type PlatformProps } from "./shared";

/* ================= MARKETING & THIẾT KẾ — "Studio Canvas": bảng vẽ vô tận, kéo – phóng – bay tới khung ================= */
interface View { x: number; y: number; k: number; fly?: boolean }
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const PER = 20;

export default function Canvas({ d, open, library }: PlatformProps) {
  const svc = useServiceItems(d);
  const done = useMemo<Item[]>(() => d.works.filter((w) => w.img).map((w) => ({ src: w.img!, title: w.name, line: w.note, url: w.url, client: w.name, real: true, service: "" })), [d]);
  const frames = useMemo(() => [
    ...svc.map((s) => ({ key: s.title, name: s.title, line: s.line, total: s.items.length, items: s.items.slice(0, PER), service: s.title })),
    { key: "done", name: "Đã làm cho khách", line: "Ảnh chụp website đã thực hiện — bấm để xem mẫu.", total: done.length, items: done, service: "" },
  ], [svc, done]);
  const flat = useMemo(() => frames.flatMap((f) => f.items), [frames]);

  const port = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const [v, setV] = useState<View>({ x: 0, y: 0, k: 0.4 });
  const vr = useRef(v); vr.current = v;
  const [cur, setCur] = useState("all");
  const [lb, setLb] = useState<number | null>(null);
  const [peek, setPeek] = useState<number | null>(null);
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(0);
  const touched = useRef(false);

  const fit = useCallback((key: string, smooth = true) => {
    const p = port.current, w = world.current;
    if (!p || !w) return;
    const el = key === "all" ? w : w.querySelector<HTMLElement>(`[data-frame="${CSS.escape(key)}"]`);
    if (!el) return;
    const narrow = p.clientWidth < 800;
    const wide = p.clientWidth >= 1180;
    const padL = narrow ? 12 : 296, padT = narrow ? 12 : 14, padR = narrow ? 12 : wide ? 324 : 14, padB = narrow ? 150 : 72;
    const W = p.clientWidth - padL - padR, H = p.clientHeight - padT - padB;
    const ex = key === "all" ? 0 : el.offsetLeft, ey = key === "all" ? 0 : el.offsetTop;
    // một khung: vừa bề ngang và neo mép trên, để ảnh đủ lớn mà xem
    const k = key === "all" ? Math.min(W / el.offsetWidth, H / el.offsetHeight) : Math.min(1, W / el.offsetWidth);
    const x = padL + (W - el.offsetWidth * k) / 2 - ex * k;
    const y = key === "all" ? padT + (H - el.offsetHeight * k) / 2 : padT - ey * k;
    setCur(key); setV({ x, y, k, fly: smooth });
  }, []);

  // Mở trang: khung dịch vụ đầu tiên. Ảnh tải xong thì kích thước đổi -> căn lại nếu người dùng chưa tự kéo.
  useLayoutEffect(() => {
    const first = frames[0].key;
    fit(first, false);
    const ro = new ResizeObserver(() => { if (!touched.current) fit(first, false); });
    if (world.current) ro.observe(world.current);
    if (port.current) ro.observe(port.current);
    return () => ro.disconnect();
  }, [fit, frames]);

  const zoomAt = useCallback((factor: number, cx: number, cy: number) => setV((s) => {
    const k = clamp(s.k * factor, 0.08, 2.2);
    return { k, x: cx - ((cx - s.x) / s.k) * k, y: cy - ((cy - s.y) / s.k) * k };
  }), []);
  useEffect(() => {
    const p = port.current!;
    const wheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest(".cv-panel, .cv-tools, .cv-info")) return;
      e.preventDefault(); touched.current = true;
      const r = p.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top);
      else setV((s) => ({ k: s.k, x: s.x - (e.shiftKey ? e.deltaY : e.deltaX), y: s.y - (e.shiftKey ? 0 : e.deltaY) }));
    };
    p.addEventListener("wheel", wheel, { passive: false });
    return () => p.removeEventListener("wheel", wheel);
  }, [zoomAt]);

  const down = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest(".cv-panel, .cv-tools, .cv-info")) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.current.size === 1) moved.current = 0;
  };
  const move = (e: React.PointerEvent) => {
    const prev = pts.current.get(e.pointerId);
    if (!prev) return;
    const now = { x: e.clientX, y: e.clientY };
    const other = [...pts.current.entries()].find(([id]) => id !== e.pointerId)?.[1];
    pts.current.set(e.pointerId, now);
    moved.current += Math.abs(now.x - prev.x) + Math.abs(now.y - prev.y);
    if (moved.current < 6) return;
    touched.current = true;
    if (!port.current!.hasPointerCapture(e.pointerId)) port.current!.setPointerCapture(e.pointerId);
    if (other) {
      const r = port.current!.getBoundingClientRect();
      const a = Math.hypot(prev.x - other.x, prev.y - other.y), b = Math.hypot(now.x - other.x, now.y - other.y);
      if (a > 0) zoomAt(b / a, (now.x + other.x) / 2 - r.left, (now.y + other.y) / 2 - r.top);
    } else setV((s) => ({ k: s.k, x: s.x + now.x - prev.x, y: s.y + now.y - prev.y }));
  };
  const up = (e: React.PointerEvent) => { pts.current.delete(e.pointerId); };
  const centerZoom = (f: number) => { touched.current = true; zoomAt(f, port.current!.clientWidth / 2, port.current!.clientHeight / 2); };

  const sel = svc.find((s) => s.title === cur) ?? svc[0];
  const info = PRODUCTS[sel.title] ?? DEFAULT_PRODUCT;

  return (
    <div className="cv" ref={port} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onClickCapture={(e) => { if (moved.current >= 6) { e.stopPropagation(); e.preventDefault(); moved.current = 0; } }}
      style={{ backgroundPosition: `${v.x}px ${v.y}px`, backgroundSize: `${48 * v.k}px ${48 * v.k}px` }}>
      <div ref={world} className={`cv-world${v.fly ? " fly" : ""}`} style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.k})` }}>
        {frames.map((f) => (
          <section key={f.key} className={`cv-frame${f.key === "done" ? " done" : ""}`} data-frame={f.key}>
            {cur === f.key && <TraceFrame />}
            <header>
              <div><h2>{f.name}</h2><p>{f.line}</p></div>
              {f.service && <button onClick={() => open(f.service)}>Mở trang sản phẩm · {f.total} mẫu →</button>}
            </header>
            <div className="cv-grid">
              {f.items.map((it) => (
                <button key={it.src} onClick={() => setLb(flat.indexOf(it))} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) { touched.current = true; fit(f.key); } }} aria-label={`Xem lớn: ${it.title}`}>
                  <img src={it.src} alt="" draggable={false} />
                  {it.real && <span>{it.client}</span>}
                </button>
              ))}
            </div>
          </section>
        ))}
        <section className="cv-frame brand" data-frame="brand">
          <img src={ASSETS.logo} alt="iKova" />
          <h2>Một bảng, đủ mọi ấn phẩm của quán</h2>
          <ol>{(PRODUCTS[svc[0].title] ?? DEFAULT_PRODUCT).steps.map((st, i) => <li key={st.t}><b>{String(i + 1).padStart(2, "0")}</b><span><strong>{st.t}</strong>{st.d}</span></li>)}</ol>
        </section>
      </div>

      <div className="cv-rail l" aria-hidden="true" />
      <div className="cv-rail r" aria-hidden="true" />

      <aside className="cv-info mx tick" aria-label="Thông tin lớp đang xem">
        <div className="col-body">
        <TechLabel className="cap">Lớp đang chọn</TechLabel>
        <h2>{sel.title}</h2>
        <p>{sel.line}</p>
        <ul>{sel.points.map((p) => <li key={p}>{p}</li>)}</ul>
        <span className="cap">Quy trình</span>
        <ol>{info.steps.map((st) => <li key={st.t}>{st.t}</li>)}</ol>
        <Peek items={sel.items} onPick={(i) => setPeek(i)} />
        </div>
        <div className="col-foot">
        <button className="agent-launch" onClick={() => openAgent("Gói này gồm gì?", sel.title, undefined, true)}>✦ Hỏi Agent về lớp này</button>
        <button className="ax-go" onClick={() => open(sel.title)}>{info.cta} →</button>
        </div>
      </aside>

      <aside className="cv-panel mx tick">
        <TechLabel className="cap">Studio Canvas</TechLabel>
        <h1 data-page-title tabIndex={-1}>Marketing &amp; Thiết kế</h1>
        <p>{d.sub}</p>
        <nav aria-label="Lớp trên bảng vẽ">
          {frames.map((f, i) => (
            <button key={f.key} className={cur === f.key ? "on" : ""} aria-current={cur === f.key ? "true" : undefined} onClick={() => { touched.current = true; fit(f.key); }}>
              <i>{String(i + 1).padStart(2, "0")}</i><span>{f.name}</span><em>{f.total}</em>
            </button>
          ))}
        </nav>
        <small className="cv-help">Kéo để di chuyển · cuộn để lướt · Ctrl + cuộn để phóng</small>
        <button className="ax-ghost" onClick={library}>Thư viện mẫu (xem dạng lưới)</button>
      </aside>

      <div className="cv-tools">
        <button onClick={() => centerZoom(1 / 1.3)} aria-label="Thu nhỏ">−</button>
        <span>{Math.round(v.k * 100)}%</span>
        <button onClick={() => centerZoom(1.3)} aria-label="Phóng to">+</button>
        <button className="wide" onClick={() => { touched.current = true; fit("all"); }}>Cả bảng</button>
        <button className="wide only-narrow" onClick={library}>Thư viện</button>
      </div>

      <Lightbox items={sel.items} index={peek} onIndex={setPeek} onClose={() => setPeek(null)} />
      <Lightbox items={flat} index={lb} onIndex={setLb} onClose={() => setLb(null)} />
    </div>
  );
}
