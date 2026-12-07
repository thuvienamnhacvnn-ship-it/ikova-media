import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import IntroHub from "./IntroHub";
import { useMotionPaused } from "../lib/motionStore";
import { polygon, type Geometry, type PortalId } from "../lib/geometry";
import { PORTALS } from "../lib/portals";
import Tiles3D from "./space/Tiles3D";
import OfficeScene from "./space/OfficeScene";
import "../styles/office.css";
import Logo3D from "./space/Logo3D";

/** mỗi cổng gắn nhãn vào một mép màn hình */
const EDGE: Record<PortalId, "top" | "left" | "right" | "bottom"> = { marketing: "top", webapp: "left", print: "right", design: "bottom" };

interface Props {
  geo: Geometry;
  selected: PortalId | null;
  covered: boolean;
  onOpen: (id: PortalId, path: string) => void;
  onHover: (id: PortalId | null) => void;
}

/** Trang chủ: không gian 3D bốn mặt = bốn cổng, logo iKova 3D ở tâm. Không menu/header/footer. Mọi tọa độ lấy từ `geo`. */
export default function Home({ geo, selected, covered, onOpen, onHover }: Props) {
  const root = useRef<HTMLElement>(null);
  const paused = useMotionPaused();
  const [hot, setHot] = useState<PortalId | null>(null);
  const hover = (id: PortalId | null) => { setHot(id); onHover(id); };
  const { core, regions, W, H, portrait } = geo;
  // phòng phim giới thiệu nằm trên địa chỉ /?phim=<mã> nên nút Back đóng được
  const loc = useLocation();
  const nav = useNavigate();
  const film = loc.pathname === "/" ? new URLSearchParams(loc.search).get("phim") : null;
  const openFilm = () => nav("/?phim=tat-ca", { state: { phim: true } });
  // phòng văn phòng 3D là trang chủ mới; ?phong=cu giữ bản bốn mặt cũ
  if (loc.pathname === "/" && new URLSearchParams(loc.search).get("phong") !== "cu" && !film) return <section data-home hidden={covered}><OfficeScene active={!covered} /></section>;

  return (
    <nav ref={root} className={`home space${selected ? " is-open" : ""}${portrait ? " is-portrait" : ""}${paused || covered ? " is-still" : ""}${film ? " has-hub" : ""}`} hidden={covered} aria-label="Dịch vụ iKova" data-home>
      <Tiles3D geo={geo} active={!covered && !film} />
      {PORTALS.map((m, i) => {
        return (
          <a
            key={m.id}
            href={m.path}
            data-portal={m.id}
            className={`portal portal-${m.id}${hot === m.id || selected === m.id ? " is-sel" : ""}${selected && selected !== m.id ? " is-dim" : ""}`}
            style={{ clipPath: polygon(regions[m.id]) }}
            aria-label={`${m.short}: ${m.sub} — mở`}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") hover(m.id); }}
            onPointerLeave={() => hover(null)}
            onFocus={() => hover(m.id)}
            onBlur={() => hover(null)}
            onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); onOpen(m.id, m.path); }}
          >
            <span className={`portal-label pl-dock at-${EDGE[m.id]}`}>
              <span className="pl-in">
                <span className="pl-no" aria-hidden="true">0{i + 1}</span>
                <span className="pl-txt">
                  <b>{m.label}</b>
                  <small>{m.sub}</small>
                </span>
                <u className="pl-go" aria-hidden="true">→</u>
              </span>
            </span>
          </a>
        );
      })}

      <div className="core" style={{ left: core.x, top: core.y, width: core.w, height: core.h }} aria-hidden="true" />
      {/* logo nằm gọn trong tường cuối: khung = 84% bề ngang tường, không cao quá 78% tường */}
      <Logo3D cx={core.cx} cy={core.cy} cw={Math.min(core.w * 0.84, core.h * 1.9) * (portrait ? 0.86 : 0.67)} ch={Math.min(core.w * 0.34, core.h * 0.76) * (portrait ? 0.86 : 0.67)} wallW={core.w} wallH={core.h} active={!covered && !film} onOpen={openFilm} />

      <button type="button" className="space-play" style={{ left: core.cx, top: core.b + 14 }} onClick={openFilm} aria-haspopup="dialog">
        <i aria-hidden="true">▶</i> Xem các dịch vụ của iKova
      </button>
      <IntroHub
        geo={geo}
        film={film}
        onPick={(id) => nav(`/?phim=${id}`, { replace: true, state: loc.state })}
        onClose={() => { if ((loc.state as { phim?: boolean } | null)?.phim) nav(-1); else nav("/", { replace: true }); }}
        onGo={(path) => nav(path)}
      />
      <h1 className="sr-only">iKova — Marketing và thiết kế, Website và app thông minh, In ấn và menu, Quảng cáo và không gian.</h1>
    </nav>
  );
}
