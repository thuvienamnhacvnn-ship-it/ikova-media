import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { SITES, type Work } from "../../content/services";
import { PRODUCTS, DEFAULT_PRODUCT } from "../../content/products";
import { modalStack } from "../../lib/motionStore";
import Lightbox from "../Lightbox";
import TechLabel from "../../components/tech/TechLabel";
import { TraceFrame } from "../../components/tech/TraceFrame";
import { host, useServiceItems, type PlatformProps } from "./shared";

/* ================= WEBSITE & APP — "iKova OS": không gian làm việc xếp ô kín màn, cửa sổ kéo được ================= */
type Id = "welcome" | "services" | "viewer" | "phone" | "demos";
interface Win { id: Id; x: number; y: number; w: number; h: number; z: number; max?: boolean }
const sites = SITES.filter((s) => s.img);
/** Màn hẹp hoặc thấp: gộp "Dịch vụ" vào cửa sổ chào mừng để không ô nào bị cắt chữ. */
const isCompact = () => typeof window !== "undefined" && window.innerWidth > 860 && (window.innerWidth < 1300 || window.innerHeight < 760);
const COMPACT: Win[] = [
  { id: "welcome", x: 0, y: 0, w: 31, h: 100, z: 1 },
  { id: "viewer", x: 31, y: 0, w: 48, h: 66, z: 2 },
  { id: "demos", x: 31, y: 66, w: 48, h: 34, z: 1 },
  { id: "phone", x: 79, y: 0, w: 21, h: 100, z: 1 },
];
/** Bố cục mặc định lát kín mặt bàn (đơn vị %). */
const FULL: Win[] = [
  { id: "welcome", x: 0, y: 0, w: 27, h: 52, z: 1 },
  { id: "services", x: 0, y: 52, w: 27, h: 48, z: 1 },
  { id: "viewer", x: 27, y: 0, w: 52, h: 70, z: 2 },
  { id: "demos", x: 27, y: 70, w: 52, h: 30, z: 1 },
  { id: "phone", x: 79, y: 0, w: 21, h: 100, z: 1 },
];

export default function Desktop({ d, open, library }: PlatformProps) {
  const svc = useServiceItems(d);
  const demos = useMemo(() => svc.flatMap((s) => s.items).filter((i) => i.demo), [svc]);
  const area = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(isCompact);
  const LAYOUT = compact ? COMPACT : FULL;
  const [wins, setWins] = useState<Win[]>(LAYOUT);
  useEffect(() => {
    const f = () => setCompact(isCompact());
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  useEffect(() => { setWins(compact ? COMPACT : FULL); }, [compact]);
  const siteItems = useMemo(() => svc[0].items.filter((i) => i.real), [svc]);
  const [siteLb, setSiteLb] = useState<number | null>(null);
  const look = () => { const i = siteItems.findIndex((x) => x.src === cur.img); if (i >= 0) setSiteLb(i); };
  const [cur, setCur] = useState<Work>(sites[3] ?? sites[0]);
  const [lb, setLb] = useState<number | null>(null);
  const [pal, setPal] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);

  const top = Math.max(0, ...wins.map((w) => w.z));
  const show = useCallback((id: Id) => setWins((ws) => {
    const z = Math.max(0, ...ws.map((w) => w.z)) + 1;
    if (ws.some((w) => w.id === id)) return ws.map((w) => (w.id === id ? { ...w, z } : w));
    const base = (isCompact() ? COMPACT : FULL).find((w) => w.id === id) ?? FULL.find((w) => w.id === id)!;
    return [...ws, { ...base, z }];
  }), []);
  const openSite = useCallback((s: Work) => { setCur(s); show("viewer"); }, [show]);
  const close = (id: Id) => setWins((ws) => ws.filter((w) => w.id !== id));
  const patch = (id: Id, p: Partial<Win>) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, ...p } : w)));
  const tidy = () => setWins(LAYOUT);

  const drag = (id: Id) => (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    const box = area.current!.getBoundingClientRect();
    const w = wins.find((x) => x.id === id)!;
    if (w.max) return;
    const sx = e.clientX, sy = e.clientY;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const move = (m: PointerEvent) => patch(id, { x: Math.max(-w.w / 2, Math.min(100 - w.w / 2, w.x + ((m.clientX - sx) / box.width) * 100)), y: Math.max(0, Math.min(88, w.y + ((m.clientY - sy) / box.height) * 100)) });
    const up = () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up);
  };

  const cmds = useMemo(() => [
    ...d.services.map((s) => ({ group: "Dịch vụ", name: s.title, run: () => open(s.title) })),
    ...sites.map((w) => ({ group: "Web đã làm", name: w.name, run: () => openSite(w) })),
    { group: "Mở", name: "Mẫu giao diện theo ngành", run: () => show("demos") },
    { group: "Mở", name: "Thư viện mẫu", run: library },
    { group: "Mở", name: "Sắp xếp lại cửa sổ", run: tidy },
  ], [d, open, library, show, openSite]);
  const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();
  const found = cmds.filter((c) => norm(`${c.group} ${c.name}`).includes(norm(q)));

  useEffect(() => {
    if (!pal) return;
    modalStack.push();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setPal(false); };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); modalStack.pop(); };
  }, [pal]);
  const run = (i: number) => { const c = found[i]; if (!c) return; setPal(false); c.run(); };

  const TITLE: Record<Id, string> = { welcome: "Chào mừng.ikova", services: "Dịch vụ", viewer: host(cur.url), phone: "Bản điện thoại", demos: "Mẫu giao diện theo ngành" };
  const body = (id: Id) => {
    if (id === "welcome") return (
      <div className="os-welcome">
        <TechLabel className="cap">iKova OS</TechLabel>
        <h1 data-page-title tabIndex={-1}>Website có Agent và app chạy việc thay người</h1>
        <p>{d.sub}</p>
        {compact && <div className="os-mini">{d.services.map((s) => <button key={s.title} onClick={() => open(s.title)}><b>{s.title}</b><i>Xem mẫu &amp; đặt hàng →</i></button>)}</div>}
        <dl>
          <div><dt>Web đã làm</dt><dd>{sites.length}</dd></div>
          <div><dt>Mẫu ngành</dt><dd>{demos.length}</dd></div>
          <div><dt>Dịch vụ</dt><dd>{d.services.length}</dd></div>
        </dl>
      </div>
    );
    if (id === "services") return (
      <div className="os-apps">
        {svc.map((s) => {
          const steps = (PRODUCTS[s.title] ?? DEFAULT_PRODUCT).steps;
          return (
            <button key={s.title} onClick={() => open(s.title)}>
              <img src={s.items.find((i) => !i.real && !i.demo)?.src ?? s.items[0]?.src} alt="" />
              <span><b>{s.title}</b><em>{s.points.slice(0, 3).join(" · ")}</em><i>{s.items.length} mẫu · {steps.length} bước · đặt hàng →</i></span>
            </button>
          );
        })}
      </div>
    );
    if (id === "demos") return (
      <div className="os-demos">
        {demos.map((m, i) => <button key={m.src} onClick={() => setLb(i)}><img src={m.src} alt={m.client ?? ""} /><span>{m.brand ?? m.client}</span></button>)}
      </div>
    );
    if (id === "phone") return (
      <div className="os-phone">
        <button className="os-device" onClick={look} aria-label={`Vào phòng xem ${cur.name}`}>{cur.imgM && <img key={cur.imgM} src={cur.imgM} alt={`Bản điện thoại của ${cur.name}`} draggable={false} />}</button>
        <b>{cur.name}</b>
        <span>Ảnh chụp trên khổ điện thoại</span>
      </div>
    );
    return (
      <div className="os-site">
        <button className="os-shot" onClick={look} aria-label={`Vào phòng xem ${cur.name}`}><img key={cur.img} src={cur.img!} alt={`Ảnh chụp web ${cur.name}`} draggable={false} /><span>Bấm để vào phòng xem</span></button>
        <div className="os-meta">
          <div><b>{cur.name}</b><span>{cur.kind}</span><p>{cur.note}</p></div>
          {cur.url && <a className="ax-go" href={cur.url} target="_blank" rel="noopener noreferrer">Mở web thật ↗</a>}
        </div>
      </div>
    );
  };

  return (
    <div className="os">
      <div className="os-menu">
        <b>iKova OS</b><span>{d.tag}</span><i />
        <button onClick={tidy}>Sắp xếp lại</button>
        <button onClick={() => { setPal(true); setQ(""); setSel(0); }}>Tìm &amp; lệnh</button>
        <button onClick={library}>Thư viện mẫu</button>
      </div>
      <div className="os-area">
        <div className="os-files">
          <h2 className="cap">Web đang chạy</h2>
          <ul className="os-icons">
            {sites.map((s) => (
              <li key={s.name}><button className={cur.name === s.name ? "on" : ""} aria-pressed={cur.name === s.name} onClick={() => openSite(s)}><img src={s.img!} alt="" /><span><b>{s.name}</b><em>{s.kind}</em></span></button></li>
            ))}
          </ul>
        </div>
        <div className="os-desk" ref={area}>
          {wins.map((w) => (
            <section key={w.id} className={`os-win k-${w.id}${w.z === top ? " top" : ""}${w.max ? " max" : ""}`} style={{ left: `${w.x}%`, top: `${w.y}%`, width: `${w.w}%`, height: `${w.h}%`, zIndex: w.z }} aria-label={TITLE[w.id]} onPointerDownCapture={() => w.z !== top && show(w.id)}>
              <div className="os-box mx">
                <header onPointerDown={drag(w.id)} onDoubleClick={() => patch(w.id, { max: !w.max })}>
                  <button className="os-x" onClick={() => close(w.id)} aria-label={`Đóng cửa sổ ${TITLE[w.id]}`}>×</button>
                  <button className="os-m" onClick={() => patch(w.id, { max: !w.max })} aria-label={w.max ? "Thu nhỏ cửa sổ" : "Phóng to cửa sổ"}>{w.max ? "❐" : "□"}</button>
                  <span>{TITLE[w.id]}</span>
                </header>
                <div className="os-body">{body(w.id)}</div>
                {w.z === top && <TraceFrame />}
              </div>
            </section>
          ))}
          {!wins.length && <button className="ax-go os-reset" onClick={tidy}>Mở lại các cửa sổ</button>}
        </div>
      </div>
      <nav className="os-dock" aria-label="Dock">
        {(["welcome", ...(compact ? [] : ["services"]), "viewer", "phone", "demos"] as Id[]).map((id) => (
          <button key={id} className={wins.some((w) => w.id === id) ? "on" : ""} onClick={() => show(id)}>{id === "viewer" ? "Trình xem web" : id === "welcome" ? "Chào mừng" : id === "demos" ? "Mẫu giao diện" : TITLE[id]}</button>
        ))}
        <i aria-hidden="true" />
        {d.services.map((s, k) => <button key={s.title} className="go" onClick={() => open(s.title)}>{k ? "Đặt app" : "Đặt website"} →</button>)}
      </nav>
      {pal && (
        <div className="os-pal" onClick={() => setPal(false)}>
          <div role="dialog" aria-modal="true" aria-label="Tìm và chạy lệnh" onClick={(e) => e.stopPropagation()}>
            <input autoFocus value={q} placeholder="Gõ tên web, dịch vụ…" aria-label="Lệnh" onChange={(e) => { setQ(e.target.value); setSel(0); }}
              onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setSel((x) => Math.min(found.length - 1, x + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setSel((x) => Math.max(0, x - 1)); } if (e.key === "Enter") run(sel); }} />
            <ul>
              {found.map((c, i) => <li key={c.group + c.name}><button className={i === sel ? "on" : ""} onMouseEnter={() => setSel(i)} onClick={() => run(i)}><span>{c.name}</span><em>{c.group}</em></button></li>)}
              {!found.length && <li className="os-none">Không có kết quả.</li>}
            </ul>
          </div>
        </div>
      )}
      <Lightbox items={siteItems} index={siteLb} onIndex={setSiteLb} onClose={() => setSiteLb(null)} />
      <Lightbox items={demos} index={lb} onIndex={setLb} onClose={() => setLb(null)} />
    </div>
  );
}
