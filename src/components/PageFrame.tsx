import { useNavigate } from "react-router-dom";
import { ASSETS } from "../lib/assets";
import { byId } from "../lib/portals";
import type { PortalId } from "../lib/geometry";
import Contours from "./Contours";
import MotionToggle from "./MotionToggle";

/**
 * Khung chung cho 4 trang chuyên ngành: header tối giản (nhận diện trang + CLOSE / HOME), vùng cuộn tự nhiên.
 * Mỗi trang tự quyết định layout bên trong `children`. Phần tử nhập cảnh dùng class `rv` + style {"--i": n}.
 * Tiêu đề h1 phải có data-page-title để quản lý focus sau chuyển cảnh.
 */
export default function PageFrame({ id, children, seed = 1 }: { id: PortalId; children: React.ReactNode; seed?: number }) {
  const nav = useNavigate();
  const meta = byId(id);
  return (
    <div className={`page page-${id}`} data-portal-page={id}>
      <Contours seed={seed} opacity={0.35} />
      <header className="page-head">
        <a className="page-logo" href="/" onClick={(e) => { e.preventDefault(); nav("/"); }} aria-label="iKova — home">
          <img src={ASSETS.logo} alt="iKova" />
        </a>
        <span className="page-sep" aria-hidden="true" />
        <span className="mono-label page-tag">{meta.pageTag}</span>
        <span className="page-spacer" />
        <MotionToggle inline />
        <button className="pill page-close" onClick={() => nav("/")} aria-label="Close and return to home">
          <span aria-hidden="true">×</span> CLOSE / HOME
        </button>
      </header>
      <div className="page-scroll" tabIndex={-1}>
        <main className="page-main">{children}</main>
      </div>
    </div>
  );
}
