import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ASSETS } from "../lib/assets";
import { byId, PORTALS } from "../lib/portals";
import type { PortalId } from "../lib/geometry";
import { PAGES } from "../content/services";
import { poolOf, slug } from "../content/pools";
import Contours from "./Contours";
import MotionToggle from "./MotionToggle";
import { openAgent } from "../agent/bridge";
import AgentStrip from "../agent/AgentStrip";
import { PLATFORMS, PORTAL_PROMPTS } from "../agent/brain";
import "../styles/corp.css";
import "../styles/header.css";

/** Tên nền tảng của từng cổng + biểu tượng nét mảnh. */
export const PRODUCT_NAME: Record<PortalId, string> = PLATFORMS;
const ICON: Record<PortalId, string> = {
  marketing: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
  webapp: "M3 5h18v12H3zM3 9h18M9 21h6M12 17v4",
  print: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  design: "M4 20V9l8-5 8 5v11zM9 20v-6h6v6M7 10.5h10",
};
export const PortalIcon = ({ id }: { id: PortalId }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[id]} /></svg>;

/** Số thật đếm từ dữ liệu của cổng (không bịa số liệu). */
export function portalCounts(id: PortalId) {
  const d = PAGES[id];
  return { services: d.services.length, samples: d.services.reduce((n, s) => n + poolOf(s.title, s.imgs).length, 0) };
}

/**
 * Khung chung cho 4 nền tảng: thanh điều hướng toàn hệ (chuyển giữa 4 nền tảng, đặt hàng), vùng nội dung, thanh trạng thái.
 * Tiêu đề h1 phải có data-page-title để quản lý focus sau chuyển cảnh.
 */
export default function PageFrame({ id, children, seed = 1, mode = "" }: { id: PortalId; children: React.ReactNode; seed?: number; mode?: string }) {
  const nav = useNavigate();
  const meta = byId(id);
  const d = PAGES[id];
  const c = portalCounts(id);
  const tabs = useRef<HTMLElement>(null);
  // màn hẹp: đưa nền tảng đang xem vào giữa thanh cuộn ngang (không cuộn trang)
  useEffect(() => {
    const center = () => {
      const bar = tabs.current, on = bar?.querySelector<HTMLElement>("a.on");
      if (bar && on) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
    };
    center();
    let live = true;
    document.fonts?.ready.then(() => { if (live) center(); }); // font tải xong thì bề rộng các tab mới đúng
    const watch = new ResizeObserver(center);
    if (tabs.current) [tabs.current, ...tabs.current.children].forEach((el) => watch.observe(el));
    return () => { live = false; watch.disconnect(); };
  }, [id]);
  return (
    <div className={`page page-${id}`} data-portal-page={id}>
      <Contours seed={seed} opacity={0.35} tone="199,170,113" />
      <header className="gh">
        <a className="gh-logo" href="/" onClick={(e) => { e.preventDefault(); nav("/"); }} aria-label="iKova — trang chủ">
          <img src="/assets/img/logo-ikova-mark.webp" alt="iKova" />
        </a>
        <nav ref={tabs} className="gh-tabs" aria-label="Bốn nền tảng">
          {PORTALS.map((p) => (
            <a key={p.id} href={p.path} className={p.id === id ? "on" : ""} aria-current={p.id === id ? "page" : undefined} onClick={(e) => { e.preventDefault(); nav(p.path); }}>
              <PortalIcon id={p.id} />
              <span><b>{p.short}</b><small>{PRODUCT_NAME[p.id]}</small></span>
            </a>
          ))}
        </nav>
        <div className="gh-end">
          <button className="agent-launch" aria-haspopup="dialog" aria-label="Mở iKova Agent" onClick={() => openAgent()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" /></svg>
            <span>Agent</span>
            <kbd aria-hidden="true">Ctrl K</kbd>
          </button>
          <MotionToggle inline />
          <button className="gh-home" onClick={() => nav("/")} aria-label="Về trang chủ" title="Về trang chủ"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7M6 10v10h12V10" /></svg></button>
          <button className="ax-ghost" onClick={() => nav(`${meta.path}?xem=bao-gia`)}>Bảng giá</button>
          <button className="gh-order" onClick={() => nav(`${meta.path}?sp=${slug(d.services[0].title)}`)}>Đặt hàng</button>
        </div>
      </header>
      {mode && <AgentStrip prompts={PORTAL_PROMPTS[id]} />}
      <div className={`page-scroll ${mode}`} tabIndex={-1}>
        <main className="page-main">{children}</main>
      </div>
      <footer className="gs">
        <b>iKova</b>
        <span className="gs-where">{PRODUCT_NAME[id]}</span>
        <ul>{d.services.map((s) => <li key={s.title}><button onClick={() => nav(`${meta.path}?sp=${slug(s.title)}`)}>{s.title}</button></li>)}</ul>
        <span className="gs-count">{c.services} dịch vụ · {c.samples} mẫu xem được</span>
      </footer>
    </div>
  );
}
