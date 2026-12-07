import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { animate, useMotionValue, useMotionValueEvent, useTransform, motion } from "motion/react";
import Home from "./components/Home";
import MotionToggle from "./components/MotionToggle";
import { computeGeometry, lerpRegion, polygon, type PortalId } from "./lib/geometry";
import { byId, byPath } from "./lib/portals";
import { modalStack, useMotionPaused } from "./lib/motionStore";
import AgentConsole from "./agent/AgentConsole";
import Transit from "./components/tech/Transit";
import { useButtonFeedback } from "./components/tech/interaction";

// Bỏ hiệu ứng mở/đóng hình tam giác của cổng cũ: chuyển trang do phòng 3D và chữ iKova bay ra đảm nhiệm
const INSTANT = true;

// Trang dịch vụ tải chậm: chỉ tải khi mở
const ServicePage = lazy(() => import("./pages/ServicePage"));

function useViewport() {
  const [s, set] = useState(() => ({ W: window.innerWidth, H: window.innerHeight }));
  useEffect(() => {
    const f = () => set({ W: window.innerWidth, H: window.innerHeight });
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return s;
}

export default function App() {
  const loc = useLocation();
  const nav = useNavigate();
  const { W, H } = useViewport();
  const [hov, setHov] = useState<PortalId | null>(null);
  const geo = computeGeometry(W, H, hov);
  const active: PortalId | null = byPath(loc.pathname)?.id ?? null;
  useEffect(() => { if (!active && loc.pathname !== "/") nav(loc.pathname.startsWith("/may-camera-ai") ? "/quang-cao-khong-gian" : "/", { replace: true }); }, [active, loc.pathname, nav]);

  const p = useMotionValue(active ? 1 : 0); // tiến độ mở portal 0..1
  const [shown, setShown] = useState<PortalId | null>(active);
  const [ready, setReady] = useState(!!active);
  const [covered, setCovered] = useState(!!active);
  const geoRef = useRef(geo); geoRef.current = geo;
  const shownRef = useRef(shown); shownRef.current = shown;
  const paused = useMotionPaused();
  useButtonFeedback();

  const clip = useTransform(p, (v) => (v >= 0.999 || !shownRef.current ? "none" : polygon(lerpRegion(shownRef.current, geoRef.current, v))));
  const homeDim = useTransform(p, [0, 1], [1, 0.25]);

  useMotionValueEvent(p, "change", (v) => {
    if (active && v > 0.5 && !ready) setReady(true);
    setCovered(v >= 0.999);
  });

  // Mở / đóng theo route (cũng chạy khi Back/Forward)
  useEffect(() => {
    let ctl: ReturnType<typeof animate> | undefined;
    let activeEffect = true;
    if (active) {
      setShown(active);
      document.title = `${byId(active).short} — iKova`;
      if (p.get() >= .999 || paused || INSTANT) { p.set(1); setReady(true); setCovered(true); return; }
      ctl = animate(p, 1, { duration: 0.95, ease: [0.65, 0, 0.2, 1] });
      ctl.then(() => requestAnimationFrame(() => {
        if (activeEffect && modalStack.depth() === 0) document.querySelector<HTMLElement>("[data-page-title]")?.focus({ preventScroll: true });
      }));
    } else {
      document.title = "iKova — Marketing · Website · In ấn · Quảng cáo & Không gian";
      const last = shownRef.current;
      if (paused || INSTANT || p.get() === 0) { p.set(0); setShown(null); setReady(false); setCovered(false); return; }
      ctl = animate(p, 0, { duration: 0.85, ease: [0.65, 0, 0.2, 1] });
      ctl.then(() => {
        if (!activeEffect) return;
        setShown(null); setReady(false);
        requestAnimationFrame(() => last && document.querySelector<HTMLElement>(`[data-portal="${last}"]`)?.focus({ preventScroll: true }));
      });
    }
    return () => { activeEffect = false; ctl?.stop(); };
  }, [active, paused, p]);

  // Escape: đóng modal trước, rồi mới đóng trang
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || modalStack.depth() > 0) return;
      if (active) nav("/");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, nav]);

  return (
    <>
      <motion.div className="home-wrap" style={{ opacity: homeDim }}>
        <Home geo={geo} selected={active} covered={covered} onHover={setHov} onOpen={(_id, path) => nav(path)} />
      </motion.div>

      {shown && (
        <motion.div className="overlay" data-ready={ready ? "1" : "0"} style={{ clipPath: clip }}>
          <Suspense fallback={<div className="overlay-fallback" aria-busy="true" />}>
            <ServicePage id={shown} />
          </Suspense>
        </motion.div>
      )}

      {!shown && <MotionToggle />}
      <Transit />
      <AgentConsole />
    </>
  );
}
