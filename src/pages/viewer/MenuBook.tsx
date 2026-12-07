import { useEffect, useRef, useState } from "react";
import { menuOf, type Book } from "../../content/pools";
import { PRODUCTS } from "../../content/products";
import { useMotionPaused } from "../../lib/motionStore";
import TechLabel from "../../components/tech/TechLabel";
import { CircuitRail, TraceFrame } from "../../components/tech/TraceFrame";
import "./book.css";

/**
 * Menu 3D: xoay xem hai mặt bìa (kéo hoặc để tự xoay), bấm mở bìa để xem hai trang bên trong, đóng lại.
 * Bìa là ảnh cắt nền trong suốt nên giữ đúng hình dáng (vòm, bát giác, vát góc…); độ dày dựng bằng nhiều lớp.
 */
const SLICES = 9;
type Mode = "close" | "open";

export default function MenuBook({ book, name, sample }: { book: Book; name: string; sample: string }) {
  const [mode, setMode] = useState<Mode>("close");
  const [turn, setTurn] = useState(false);
  const [ry, setRy] = useState(-24);
  const [rx, setRx] = useState(4);
  const [spin, setSpin] = useState(true);
  const paused = useMotionPaused();
  const canTurn = Math.abs(book.ratio - book.page) <= .4;
  const drag = useRef<{ x: number; y: number; ry: number; rx: number; moved: boolean } | null>(null);

  useEffect(() => { setMode("close"); setRy(-24); setRx(4); setSpin(true); }, [book.front]);
  useEffect(() => {
    if (!spin || paused || mode === "open") return;
    let id = 0, last = performance.now();
    const tick = (t: number) => { setRy((a) => a + (t - last) * 0.018); last = t; id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [spin, paused, mode]);

  const face = (deg: number) => { setSpin(false); setMode("close"); setRy((a) => Math.round((a - deg) / 360) * 360 + deg); };
  const openBook = () => { if (!canTurn) return; setSpin(false); setRy((a) => Math.round(a / 360) * 360); setRx(0); setTurn(!paused && canTurn); setMode("open"); };
  useEffect(() => { if (paused) setTurn(false); }, [paused]);

  const down = (e: React.PointerEvent) => { if (!e.isPrimary || e.button !== 0 || mode === "open" || (e.target as HTMLElement).closest(".mb-bar")) return; drag.current = { x: e.clientX, y: e.clientY, ry, rx, moved: false }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent) => { const g = drag.current; if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; if (Math.abs(dx) + Math.abs(dy) > 4) { g.moved = true; setSpin(false); } setRy(g.ry + dx * 0.55); setRx(Math.max(-18, Math.min(22, g.rx - dy * 0.2))); };
  const up = () => { const g = drag.current; drag.current = null; if (g && !g.moved) openBook(); };

  const angle = ((Math.round(ry) % 360) + 360) % 360;
  const side = angle > 90 && angle < 270 ? "Bìa sau" : "Bìa trước";
  const w = book.ratio;
  const menu = menuOf(sample);
  const fields = menu && PRODUCTS[menu.service]?.fields;
  const radians = (ry - 90) * Math.PI / 180;
  const facing = Math.abs(Math.sin(radians));
  const reflection = side === "Bìa sau" ? book.back : book.front;

  return (
    <div className="mb-exhibit">
    <div className="mb-space">
    <div className={`mb mode-${mode}`} style={{ "--r": w, "--facing": facing } as React.CSSProperties} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}>
      <div className="mb-wall" aria-hidden="true" />
      <div className="mb-floor" aria-hidden="true" />
      <div className="mb-light" aria-hidden="true" />
      <div className="mb-plinth" aria-hidden="true">
        <div className="mb-arc"><i style={{ left: `${50 + Math.cos(radians) * 50}%`, top: `${50 + Math.sin(radians) * 50}%` }} /></div>
        <span className="mb-tick zero">0°</span><span className="mb-tick quarter">90°</span><span className="mb-tick half">180°</span><span className="mb-tick three-quarters">270°</span><span className="mb-tick full">360°</span>
      </div>
      <div className="mb-contact" aria-hidden="true" />
      {mode === "close" && <div className="mb-reflection" aria-hidden="true"><img src={reflection} alt="" draggable={false} style={{ rotate: `y ${side === "Bìa sau" ? ry - 180 : ry}deg` }} /></div>}
      <TraceFrame />
      {mode === "close" ? (
        <div className="mb-scene">
          <div className="mb-book" style={{ transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }} role="img" aria-label={`${name} — ${side}`}>
            <img className="mb-face front" src={book.front} alt="" draggable={false} />
            {Array.from({ length: SLICES }, (_, i) => <img key={i} className="mb-edge" src={book.front} alt="" draggable={false} style={{ transform: `translateZ(calc(var(--t) * ${(((i + 1) / (SLICES + 1) - 0.5) * 0.86).toFixed(3)}))` }} />)}
            <img className="mb-face back" src={book.back} alt="" draggable={false} />
            {/* mặt gáy và mặt cạnh giấy: nhìn ngang vẫn là một cuốn menu đặc */}
            <span className="mb-spine" style={{ top: `${book.spine.top * 100}%`, height: `${book.spine.h * 100}%`, backgroundImage: `url("${book.spine.img}")` }} />
            <span className="mb-fore" style={{ top: `${(book.edge.top + book.edge.h * 0.02) * 100}%`, height: `${book.edge.h * 96}%` }} />
          </div>
        </div>
      ) : (
        <div className="mb-scene">
          <div className={`mb-spread${turn ? "" : " no-leaf"}${canTurn ? "" : " fold-wide"}`} style={{ ["--p" as string]: book.page }}>
            <div className="mb-page left"><img src={book.left} alt={`${name} — trang chào`} /></div>
            <div className="mb-page right"><img src={book.right} alt={`${name} — trang món`} /></div>
            {/* tờ bìa lật từ phải sang trái để mở sách */}
            {turn && !paused && <div className="mb-leaf" aria-hidden="true" onAnimationEnd={() => setTurn(false)}><img className="f" src={book.front} alt="" /><img className="b" src={book.left} alt="" /></div>}
          </div>
        </div>
      )}
      <div className="mb-bar" role="group" aria-label="Điều khiển menu 3D">
        <button className={mode === "close" && side === "Bìa trước" ? "on" : ""} onClick={() => face(0)}>Bìa trước</button>
        <button className={mode === "close" && side === "Bìa sau" ? "on" : ""} onClick={() => face(180)}>Bìa sau</button>
        {canTurn && <button className={`go${mode === "open" ? " on" : ""}`} onClick={() => (mode === "open" ? face(0) : openBook())}>{mode === "open" ? "Gấp lại" : "Mở xem bên trong"}</button>}
        {mode === "close" && <button aria-pressed={spin} className={spin ? "on" : ""} onClick={() => setSpin(!spin)}>{spin ? "Dừng xoay" : "Tự xoay"}</button>}
      </div>
      <p className="mb-hint">{mode === "close" ? (canTurn ? "Kéo để xoay · bấm vào cuốn menu để mở" : "Kéo để xoay hai mặt bìa · cuốn khổ ngang này chưa có bản dựng trang trong") : "Trang trong là bản dựng minh họa — nội dung, ảnh món làm theo quán của bạn"}</p>
    </div>
    </div>
    {menu && <aside className="mb-spec" aria-label="Thông số cuốn menu">
      <TechLabel>Thông số mẫu</TechLabel><CircuitRail />
      <strong>{menu.brand}</strong>
      <dl>
        <div><dt>Mã mẫu</dt><dd>{menu.code}</dd></div>
        <div><dt>Loại menu</dt><dd>{menu.service}</dd></div>
        <div><dt>Tỉ lệ ảnh bìa</dt><dd>{new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 }).format(w)} : 1</dd></div>
        <div><dt>Góc · mặt đang xem</dt><dd>{angle}° · {mode === "open" ? "Hai trang trong" : side}</dd></div>
        <div><dt>Mặt xem được</dt><dd>{canTurn ? "4 · 2 bìa, 2 trang" : "2 · bìa trước, bìa sau"}</dd></div>
      </dl>
      <p>{menu.desc}</p>
      {!!fields?.length && <details><summary>Tùy chọn của dịch vụ</summary><dl>{fields.map((f) => <div key={f.key}><dt>{f.label}</dt><dd>{f.options.join(" · ")}</dd></div>)}</dl></details>}
      <small>Phòng trưng bày mô phỏng</small>
    </aside>}
    </div>
  );
}
