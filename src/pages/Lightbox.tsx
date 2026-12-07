import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { modalStack } from "../lib/motionStore";
import { PAGES, type Service } from "../content/services";
import { DEFAULT_PRODUCT, PRODUCTS } from "../content/products";
import { bookOf, poolOf, slug } from "../content/pools";
import MenuBook from "./viewer/MenuBook";
import { byPath, PORTALS } from "../lib/portals";
import type { PortalId } from "../lib/geometry";
import { PortalIcon, PRODUCT_NAME } from "../components/PageFrame";
import Agent, { type Picks } from "./viewer/Agent";
import { analyse, similar, type Look } from "./viewer/vision";
import { putDraft, readSaved, writeSaved } from "./viewer/draft";
import { CLOSE_ROOM_EVENT, openAgent } from "../agent/bridge";
import { Reveal } from "../components/tech/Transit";
import { TraceFrame } from "../components/tech/TraceFrame";
import "./viewer/viewer.css";

export interface LbItem {
  src: string; title: string; line: string; note?: string; url?: string; client?: string; brand?: string; demo?: boolean; real?: boolean; service?: string; cat?: string;
}

const ALL = () => (Object.keys(PAGES) as PortalId[]).flatMap((id) => PAGES[id].services.map((s) => ({ id, s })));
const toLb = (s: Service): LbItem[] => poolOf(s.title, s.imgs).map((p) => ({ src: p.src, title: p.client ?? s.title, line: p.real ? p.note : s.line, note: p.note, client: p.client, brand: p.brand, demo: p.demo, real: p.real, url: p.url, service: s.title }));
const kind = (it: LbItem) => (it.real || it.url ? "Web đã làm" : it.demo ? "Mẫu minh họa" : "Ảnh mẫu tạm");

/**
 * Phòng xem mẫu: không phải ngõ cụt. Đổi dịch vụ, duyệt toàn bộ mẫu, phóng và kéo, so hai mẫu, lưu mẫu,
 * hỏi Agent, chọn tuỳ chọn rồi đưa thẳng vào đơn, đi sang mẫu liên quan / dịch vụ / nền tảng khác.
 */
export default function Lightbox(p: { items: LbItem[]; index: number | null; onIndex: (i: number) => void; onClose: () => void; initialPin?: LbItem }) {
  if (p.index === null || !p.items[p.index]) return null;
  return createPortal(<Room items={p.items} start={p.index} initialPin={p.initialPin} onIndex={p.onIndex} onClose={p.onClose} />, document.body);
}

function Room({ items, start, initialPin, onIndex, onClose }: { items: LbItem[]; start: number; initialPin?: LbItem; onIndex: (i: number) => void; onClose: () => void }) {
  const nav = useNavigate();
  const loc = useLocation();
  const first = items[start];
  const found = ALL().find((a) => a.s.title === (first.service || first.cat)) ?? ALL().find((a) => a.s.title === first.title);
  const portal: PortalId = found?.id ?? byPath(loc.pathname)?.id ?? "marketing";

  const [svcTitle, setSvcTitle] = useState(found?.s.title ?? PAGES[portal].services[0].title);
  const service = PAGES[portal].services.find((s) => s.title === svcTitle) ?? PAGES[portal].services[0];
  const info = PRODUCTS[service.title] ?? DEFAULT_PRODUCT;
  const list = useMemo(() => toLb(service), [service]);
  const [src, setSrc] = useState(first.src);
  const at = list.findIndex((x) => x.src === src);
  // ảnh không thuộc kho dịch vụ (vd. web đã làm) vẫn xem được, đứng riêng
  const it: LbItem = at >= 0 ? list[at] : (items.find((x) => x.src === src) ?? list[0]);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [pin, setPin] = useState<LbItem | null>(initialPin ?? null);
  const [tab, setTab] = useState<"agent" | "opts" | "info">("agent");
  const [picks, setPicks] = useState<Picks>({});
  const [saved, setSaved] = useState<string[]>(readSaved);
  const [look, setLook] = useState<Look | null>(null);
  const [near, setNear] = useState<LbItem[] | null>(null);
  const [comparingColors, setComparingColors] = useState(false);
  const colorRun = useRef(0);
  const [onlySaved, setOnlySaved] = useState(false);
  const [wide, setWide] = useState(true);
  const [photo, setPhoto] = useState(false);
  const [toast, setToast] = useState("");
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);

  // Nút Back của trình duyệt (và vuốt lùi trên điện thoại) chỉ đóng phòng xem, không rời trang.
  const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    if (!window.history.state?.vw) window.history.pushState({ ...window.history.state, vw: 1 }, "");
    const pop = () => { if (!window.history.state?.vw) closeRef.current(); };
    const dismiss = () => closeRef.current();
    window.addEventListener("popstate", pop);
    window.addEventListener(CLOSE_ROOM_EVENT, dismiss);
    return () => { window.removeEventListener("popstate", pop); window.removeEventListener(CLOSE_ROOM_EVENT, dismiss); };
  }, []);
  const close = () => { if (window.history.state?.vw) window.history.back(); else closeRef.current(); };
  const closeFn = useRef(close); closeFn.current = close;
  /** rời phòng sang trang khác: thay luôn nấc lịch sử của phòng xem */
  const leave = (to: string) => { closeRef.current(); nav(to, { replace: true }); };

  const rows = onlySaved ? list.filter((x) => saved.includes(x.src)) : list;
  const go = (x: LbItem) => { setSrc(x.src); const i = items.findIndex((y) => y.src === x.src); if (i >= 0) onIndex(i); };
  const step = (d: number) => { const base = rows.length ? rows : list; const i = base.findIndex((x) => x.src === src); go(base[(i + d + base.length) % base.length]); };
  const stepRef = useRef(step); stepRef.current = step;
  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(""), 2000); };

  useEffect(() => {
    colorRun.current++;
    setZoom(1); setPan({ x: 0, y: 0 }); setNear(null); setComparingColors(false); setWide(true); setPhoto(false);
    let live = true;
    analyse(it.src).then((l) => { if (live) setLook(l); });
    const on = rail.current?.querySelector<HTMLElement>("[aria-current='true']");
    const box = rail.current;
    if (on && box) { box.scrollTop = on.offsetTop - box.clientHeight / 2; box.scrollLeft = on.offsetLeft - box.clientWidth / 2; }
    return () => { live = false; };
  }, [it.src]);

  useEffect(() => {
    modalStack.push();
    const back = document.activeElement as HTMLElement | null;
    if (!document.querySelector(".agent-modal")) room.current?.focus();
    const k = (e: KeyboardEvent) => {
      if (document.querySelector(".agent-modal")) return;
      if (e.key === "Escape") closeFn.current();
      if (e.key === "Tab") {
        const f = [...room.current!.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], input")].filter((el) => el.offsetParent !== null);
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (f.length && (i < 0 || (e.shiftKey && i === 0) || (!e.shiftKey && i === f.length - 1))) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
      }
      if ((e.target as HTMLElement).closest?.("input, textarea")) return;
      if (e.key === "ArrowRight") stepRef.current(1);
      if (e.key === "ArrowLeft") stepRef.current(-1);
      if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(4, z + 0.5));
      if (e.key === "-") setZoom((z) => Math.max(1, z - 0.5));
    };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); modalStack.pop(); if (!document.querySelector(".agent-modal")) back?.focus?.({ preventScroll: true }); };
  }, []);
  useEffect(() => { if (zoom === 1) setPan({ x: 0, y: 0 }); }, [zoom]);

  const findSimilar = () => {
    const run = ++colorRun.current;
    setNear([]);
    setComparingColors(true);
    similar(it.src, list.map((x) => x.src), 8).then((s) => {
      if (run === colorRun.current) setNear(s.map((u) => list.find((x) => x.src === u)!));
    }).finally(() => { if (run === colorRun.current) setComparingColors(false); });
  };
  const toggleSave = () => setSaved((v) => { const n = v.includes(it.src) ? v.filter((x) => x !== it.src) : [...v, it.src]; writeSaved(n); return n; });
  const mine = list.filter((x) => saved.includes(x.src));
  const name = (x: LbItem) => x.client ?? (list.some((y) => y.src === x.src) ? `Mẫu ${String(list.findIndex((y) => y.src === x.src) + 1).padStart(3, "0")}` : x.title);
  const ref = (x: LbItem) => `${name(x)} (${x.src.split("/").pop()})`;

  const order = () => {
    const chosen = [it, ...mine.filter((x) => x.src !== it.src)];
    putDraft(service.title, { fields: picks, note: `Làm theo mẫu: ${chosen.map(ref).join("; ")}` });
    leave(`${PORTALS.find((x) => x.id === portal)!.path}?sp=${slug(service.title)}`);
  };
  const goService = () => leave(`${PORTALS.find((x) => x.id === portal)!.path}?sp=${slug(service.title)}`);
  const switchService = (s: Service) => { const l = toLb(s); setSvcTitle(s.title); setPicks({}); setPin(null); setOnlySaved(false); setSrc(l[0]?.src ?? src); };
  const pick = (key: string, o: string, multi: boolean) => setPicks((s) => {
    const cur = s[key];
    const arr = Array.isArray(cur) ? cur : [];
    const next = multi ? (arr.includes(o) ? arr.filter((x) => x !== o) : [...arr, o]) : (cur === o ? "" : o);
    const n = { ...s, [key]: next };
    if (!next.length) delete n[key];
    return n;
  });
  const copy = async (t: string, done: string) => { try { await navigator.clipboard.writeText(t); flash(done); } catch { flash(t); } };

  // chỉ giao diện web dạng dọc mới mở sẵn "vừa ngang + cuộn"; ảnh sản phẩm luôn hiện trọn
  const tall = !!look && look.h / look.w > 1.25 && !!(it.demo || it.real);
  const wideOn = wide && tall && zoom === 1;
  /** ba vùng phóng sẵn: bấm để soi đúng chỗ đó trên sân khấu */
  const SPOTS = [[22, 24], [78, 50], [40, 78]] as const;
  const spot = (x: number, y: number) => {
    const el = room.current?.querySelector<HTMLElement>(".vw-fig");
    if (!el || !look) return;
    const k = Math.min(el.clientWidth / look.w, el.clientHeight / look.h);
    setWide(false); setZoom(2.6); setPan({ x: (0.5 - x / 100) * look.w * k * 2.6, y: (0.5 - y / 100) * look.h * k * 2.6 });
  };
  const book = bookOf(it.src);
  const show3d = !!book && !photo && !pin;
  const nextOne = list[(Math.max(0, at) + 1) % list.length];

  const down = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false }; if (zoom > 1) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent) => { if (wideOn) return; const g = drag.current; if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; if (Math.abs(dx) + Math.abs(dy) > 6) g.moved = true; if (zoom > 1 && g.moved) setPan({ x: g.px + dx, y: g.py + dy }); };
  const up = (e: React.PointerEvent) => {
    const g = drag.current; drag.current = null; if (!g || wideOn) return;
    if (!g.moved) {
      if (zoom > 1) { setZoom(1); return; }
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setZoom(2.2); setPan({ x: (r.width / 2 - (e.clientX - r.left)) * 1.2, y: (r.height / 2 - (e.clientY - r.top)) * 1.2 });
    } else if (zoom === 1 && Math.abs(e.clientX - g.x) > 60) step(e.clientX < g.x ? 1 : -1);
  };

  const ordered = list.filter((x) => x.src !== it.src);
  const strip = near ?? [...ordered.slice(Math.max(0, at)), ...ordered.slice(0, Math.max(0, at))].slice(0, 14);

  return (
    <div className="vw" role="dialog" aria-modal="true" aria-label={`Phòng xem mẫu: ${service.title}`} data-service={service.title} data-sample={it.src} ref={room} tabIndex={-1}>
      <Reveal title={`Phòng xem mẫu → ${service.title}`} />
      <header className="vw-top">
        <button className="vw-back" onClick={close} aria-label="Quay lại">←<span> Quay lại</span></button>
        <div className="vw-crumb"><PortalIcon id={portal} /><span>{PRODUCT_NAME[portal]}</span><b>{service.title}</b></div>
        <nav className="vw-svc" aria-label="Đổi dịch vụ">
          {PAGES[portal].services.map((s) => <button key={s.title} className={s.title === service.title ? "on" : ""} aria-pressed={s.title === service.title} onClick={() => switchService(s)}>{s.title}</button>)}
        </nav>
        <button className="agent-launch" aria-haspopup="dialog" onClick={() => openAgent("", service.title, it.src)}>✦ Agent</button>
        <button className="vw-x" onClick={close} aria-label="Đóng phòng xem mẫu">×</button>
      </header>

      <div className="vw-body">
        <aside className="vw-rail" aria-label="Toàn bộ mẫu">
          <div className="vw-filter">
            <button className={!onlySaved ? "on" : ""} onClick={() => setOnlySaved(false)}>Tất cả {list.length}</button>
            <button className={onlySaved ? "on" : ""} onClick={() => setOnlySaved(true)}>♥ {mine.length}</button>
          </div>
          <div className="vw-thumbs" ref={rail}>
            {rows.map((x) => (
              <button key={x.src} aria-current={x.src === it.src ? "true" : undefined} className={x.src === it.src ? "on" : ""} onClick={() => go(x)} aria-label={name(x)}>
                <img src={x.src} alt="" loading="lazy" />{bookOf(x.src) && <u aria-hidden="true">3D</u>}{saved.includes(x.src) && <i aria-hidden="true">♥</i>}
              </button>
            ))}
            {!rows.length && <p>Chưa lưu mẫu nào. Bấm “Lưu mẫu” ở mẫu bạn thích.</p>}
          </div>
        </aside>

        <section className="vw-main">
          <div className="vw-tools">
            <div><b>{name(it)}</b><span>{at >= 0 ? `${at + 1} / ${list.length}` : "ngoài kho"} · {kind(it)}{look ? ` · ${look.w}×${look.h}` : ""}</span>
              {zoom > 1 && !show3d && <span className="vw-coordinate">X {Math.round(pan.x)} · Y {Math.round(pan.y)} px</span>}
            </div>
            <div role="group" aria-label="Công cụ xem">
              {book && !pin && <button aria-pressed={show3d} className={show3d ? "on" : ""} onClick={() => setPhoto(!photo)}>{show3d ? "Xem ảnh chụp" : "◧ Menu 3D · 2 mặt"}</button>}
              <button onClick={() => setZoom((z) => Math.max(1, z - 0.5))} disabled={zoom <= 1 || show3d} aria-label="Thu nhỏ">−</button>
              <em title={`Tọa độ kéo X ${Math.round(pan.x)} · Y ${Math.round(pan.y)} px`}>{Math.round(zoom * 100)}%</em>
              <button onClick={() => setZoom((z) => Math.min(4, z + 0.5))} disabled={zoom >= 4 || show3d} aria-label="Phóng to">+</button>
              {tall && <button aria-pressed={wideOn} className={wideOn ? "on" : ""} onClick={() => { setZoom(1); setWide(!wideOn); }}>{wideOn ? "Vừa khung" : "Vừa ngang + cuộn"}</button>}
              <button aria-pressed={!!pin} className={pin ? "on" : ""} onClick={() => setPin(pin ? null : it)}>{pin ? "Tắt so sánh" : "So sánh"}</button>
              <button aria-pressed={saved.includes(it.src)} className={saved.includes(it.src) ? "on" : ""} onClick={toggleSave}>{saved.includes(it.src) ? "♥ Đã lưu" : "♡ Lưu mẫu"}</button>
              <button onClick={() => copy(`${service.title} — ${ref(it)}`, "Đã chép mã mẫu")}>Chép mã mẫu</button>
              {it.url && <a href={it.url} target="_blank" rel="noopener noreferrer">Mở web thật ↗</a>}
            </div>
          </div>

          <div className={`vw-stage${pin ? " two" : ""}${show3d ? " book" : ""}`}>
            {show3d && <div className="vw-book"><MenuBook book={book} name={name(it)} sample={it.src} /></div>}
            {pin && <figure className="vw-pin"><img src={pin.src} alt={`Mẫu ghim: ${pin.title}`} /><figcaption>Mẫu ghim · {name(pin)} — chọn mẫu khác để so</figcaption></figure>}
            {!show3d && <figure className={`vw-fig${zoom > 1 ? " zoomed" : ""}${wideOn ? " wide" : ""}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }}>
              <img key={it.src} src={it.src} alt={it.title} draggable={false} style={wideOn ? undefined : { transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }} />
              <TraceFrame />
              {pin && <figcaption>Đang xem · {name(it)}</figcaption>}
            </figure>}
            {!pin && !show3d && (
              <div className="vw-detail" aria-label="Soi chi tiết">
                {SPOTS.map(([x, y], i) => <button key={i} onClick={() => spot(x, y)} aria-label={`Phóng vùng chi tiết ${i + 1}`} style={{ backgroundImage: `url("${it.src}")`, backgroundPosition: `${x}% ${y}%` }}><span>Chi tiết {i + 1}</span></button>)}
                {nextOne && nextOne.src !== it.src && <button className="next" onClick={() => go(nextOne)} aria-label={`Mẫu kế tiếp: ${name(nextOne)}`}><img src={nextOne.src} alt="" /><span>Kế tiếp · {name(nextOne)}</span></button>}
              </div>
            )}
            <button className="vw-arrow l" onClick={() => step(-1)} aria-label="Mẫu trước">←</button>
            <button className="vw-arrow r" onClick={() => step(1)} aria-label="Mẫu sau">→</button>
            {toast && <p className="vw-toast" role="status">{toast}</p>}
          </div>

          <div className="vw-near">
            <div><b>{near ? "Mẫu cùng tông" : "Xem tiếp"}</b><button onClick={near ? () => { colorRun.current++; setNear(null); setComparingColors(false); } : findSimilar}>{near ? "Quay lại thứ tự" : "✦ Agent tìm mẫu cùng tông"}</button></div>
            <ul>
              {near && !near.length && (comparingColors ? <li className="wait">Đang so màu…</li> : <li>Chưa có ảnh khác để đối chiếu.</li>)}
              {strip.map((x) => <li key={x.src}><button onClick={() => go(x)} aria-label={name(x)}><img src={x.src} alt="" loading="lazy" /><span>{name(x)}</span></button></li>)}
            </ul>
          </div>
        </section>

        <aside className="vw-side">
          <div className="vw-tabs" role="tablist" aria-label="Bảng bên">
            {([["agent", "✦ Agent"], ["opts", `Tuỳ chọn${Object.keys(picks).length ? ` (${Object.keys(picks).length})` : ""}`], ["info", "Thông tin"]] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}
          </div>
          <div className="vw-pane">
            <div hidden={tab !== "agent"} className="vw-agent"><Agent service={service.title} sample={it.src} line={service.line} points={service.points} info={info} picks={picks} setPicks={setPicks} onSimilar={findSimilar} onOrder={order} /></div>
            {tab === "opts" && (
              <div className="vw-opts">
                {info.fields.map((f) => (
                  <fieldset key={f.key}><legend>{f.label}{f.type === "multi" ? " · chọn nhiều" : ""}</legend>
                    <div>{f.options.map((o) => { const c = picks[f.key]; const on = Array.isArray(c) ? c.includes(o) : c === o; return <button type="button" key={o} className={on ? "on" : ""} aria-pressed={on} onClick={() => pick(f.key, o, f.type === "multi")}>{o}</button>; })}</div>
                  </fieldset>
                ))}
                {!info.fields.length && <p>Dịch vụ này làm theo yêu cầu; mô tả trong đơn.</p>}
              </div>
            )}
            {tab === "info" && (
              <div className="vw-info">
                <h2>{service.title}</h2>
                <p>{it.line}</p>
                <h3>Trong gói</h3><ul>{service.points.map((x) => <li key={x}>{x}</li>)}</ul>
                <h3>Quy trình</h3><ol>{info.steps.map((x) => <li key={x.t}><b>{x.t}</b>{x.d}</li>)}</ol>
                {info.fit.length > 0 && (<><h3>Phù hợp với</h3><ul>{info.fit.map((x) => <li key={x}>{x}</li>)}</ul></>)}
              </div>
            )}
          </div>
          {look && (
            <div className="vw-pal">
              <div><b>Bảng màu của mẫu</b><span>đọc từ ảnh · bấm để chép</span></div>
              <ul>{look.palette.map((c) => <li key={c.hex}><button onClick={() => copy(c.hex, `Đã chép ${c.hex}`)} aria-label={`Màu ${c.hex}, ${c.share}%`}><i style={{ background: c.hex }} /><span>{c.hex}</span></button></li>)}</ul>
            </div>
          )}
          <div className="vw-buy">
            <button onClick={order}>{info.cta}{mine.length ? ` · kèm mẫu đã lưu` : " theo mẫu này"} →</button>
            <button className="ghost" onClick={goService}>Mở trang sản phẩm đầy đủ</button>
          </div>
        </aside>
      </div>

      <footer className="vw-more" aria-label="Đi tiếp">
        <div className="vw-others">
          <span>Dịch vụ khác</span>
          {PAGES[portal].services.filter((s) => s.title !== service.title).map((s) => <button key={s.title} onClick={() => switchService(s)}><img src={poolOf(s.title, s.imgs)[0]?.src} alt="" loading="lazy" />{s.title}</button>)}
        </div>
        <div className="vw-portals">
          <span>Nền tảng</span>
          {PORTALS.filter((x) => x.id !== portal).map((x) => <button key={x.id} onClick={() => leave(x.path)} aria-label={x.short} title={x.short}><PortalIcon id={x.id} /><em>{x.short}</em></button>)}
        </div>
      </footer>
    </div>
  );
}
