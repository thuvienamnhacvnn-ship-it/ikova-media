import { useEffect, useRef } from "react";
import { ASSETS } from "../lib/assets";
import { polygon, type Geometry, type PortalId } from "../lib/geometry";
import { PORTALS } from "../lib/portals";
import Contours from "./Contours";
import PortalVideo from "./PortalVideo";

interface Props {
  geo: Geometry;
  selected: PortalId | null;
  covered: boolean;
  onOpen: (id: PortalId, path: string) => void;
}

/** Trang chủ: bốn portal đối xứng quanh lõi logo, không menu/header/footer. Mọi tọa độ lấy từ `geo`. */
export default function Home({ geo, selected, covered, onOpen }: Props) {
  const root = useRef<HTMLElement>(null);
  const raf = useRef(0);

  // Parallax nhẹ theo con trỏ (chỉ đổi biến CSS, transform ở lớp art)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        el.style.setProperty("--px", String(((e.clientX / geo.W) * 2 - 1).toFixed(3)));
        el.style.setProperty("--py", String(((e.clientY / geo.H) * 2 - 1).toFixed(3)));
      });
    };
    const leave = () => { el.style.setProperty("--px", "0"); el.style.setProperty("--py", "0"); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf.current); };
  }, [geo.W, geo.H]);

  const { core, regions, labels, art, W, H, portrait } = geo;
  const diag: [number, number, number, number][] = [[0, 0, core.l, core.t], [W, 0, core.r, core.t], [0, H, core.l, core.b], [W, H, core.r, core.b]];

  return (
    <nav ref={root} className={`home${selected ? " is-open" : ""}${portrait ? " is-portrait" : ""}`} hidden={covered} aria-label="iKova disciplines" data-home>
      <div className="home-bg" aria-hidden="true">
        <img className="home-bg-img" src="/assets/img/home-bg.jpg" alt="" draggable={false} />
        <Contours seed={3} opacity={0.55} />
      </div>

      {PORTALS.map((m) => {
        const a = art[m.id];
        const l = labels[m.id];
        const side = m.id === "webapp" || m.id === "print";
        const vertical = portrait && side;
        return (
          <a
            key={m.id}
            href={m.path}
            data-portal={m.id}
            className={`portal portal-${m.id}${selected === m.id ? " is-sel" : ""}${selected && selected !== m.id ? " is-dim" : ""}`}
            style={{ clipPath: polygon(regions[m.id]) }}
            aria-label={`${m.short} — open`}
            onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); onOpen(m.id, m.path); }}
          >
            <div className="portal-sheen" />
            <div className="portal-art" style={{ left: a.cx - a.w / 2, top: a.cy - a.h / 2, width: a.w, height: a.h }}>
              <PortalVideo className="portal-media" src={ASSETS.video[m.id].src} poster={ASSETS.video[m.id].poster} />
            </div>
            <span
              className={`portal-label${vertical ? ` is-vertical is-${m.id}` : ""}`}
              style={{ left: l[0], top: l[1] }}
            >
              <i className="portal-play" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M6 4.2v7.6L12 8z" /></svg></i>
              <b>{m.label}</b>
            </span>
          </a>
        );
      })}

      {/* đường chia: bốn đường chéo từ góc màn hình tới góc lõi + khung lõi */}
      <svg className="home-lines" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          {diag.map(([x1, y1, x2, y2], i) => (
            <linearGradient key={i} id={`gline${i}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
              <stop offset="0" stopColor="#e7e6dc" stopOpacity="0.04" /><stop offset="1" stopColor="#e7e6dc" stopOpacity="0.6" />
            </linearGradient>
          ))}
        </defs>
        {diag.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={`url(#gline${i})`} strokeWidth="1" />
        ))}
      </svg>

      <div className="core" style={{ left: core.x, top: core.y, width: core.w, height: core.h }} aria-hidden="true">
        <img src={ASSETS.logo} alt="" draggable={false} />
        <span className="core-rim" />
      </div>
      <h1 className="sr-only">iKova — Ideas, Spaces, Solutions. Choose a discipline: Auto Marketing, Web App, Print, Design and Build.</h1>
    </nav>
  );
}
