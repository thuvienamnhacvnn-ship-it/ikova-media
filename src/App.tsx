import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { animate, useMotionValue, useMotionValueEvent, useTransform, motion } from "motion/react";
import Home from "./components/Home";
import MotionToggle from "./components/MotionToggle";
import { computeGeometry, lerpRegion, polygon, type PortalId } from "./lib/geometry";
import { byId, byPath } from "./lib/portals";
import { modalStack, motionStore, useUserPaused } from "./lib/motionStore";

// Trang con tải chậm: chỉ tải khi mở
const pages: Record<PortalId, React.LazyExoticComponent<() => JSX.Element>> = {
  marketing: lazy(() => import("./pages/AutoMarketing")),
  webapp: lazy(() => import("./pages/WebApp")),
  print: lazy(() => import("./pages/Print")),
  design: lazy(() => import("./pages/DesignBuild")),
};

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
  const geo = computeGeometry(W, H);
  const active: PortalId | null = byPath(loc.pathname)?.id ?? null;
  useEffect(() => { if (!active && loc.pathname !== "/") nav("/", { replace: true }); }, [active, loc.pathname, nav]);

  const p = useMotionValue(active ? 1 : 0); // tiến độ mở portal 0..1
  const [shown, setShown] = useState<PortalId | null>(active);
  const [ready, setReady] = useState(!!active);
  const [covered, setCovered] = useState(!!active);
  const geoRef = useRef(geo); geoRef.current = geo;
  const shownRef = useRef(shown); shownRef.current = shown;
  const userPaused = useUserPaused();

  const clip = useTransform(p, (v) => (v >= 0.999 || !shownRef.current ? "none" : polygon(lerpRegion(shownRef.current, geoRef.current, v))));
  const homeDim = useTransform(p, [0, 1], [1, 0.25]);

  useMotionValueEvent(p, "change", (v) => {
    if (active && v > 0.5 && !ready) setReady(true);
    setCovered(v >= 0.999);
  });

  // Mở / đóng theo route (cũng chạy khi Back/Forward)
  useEffect(() => {
    let ctl: ReturnType<typeof animate> | undefined;
    if (active) {
      setShown(active);
      document.title = `${byId(active).short} — iKova`;
      ctl = animate(p, 1, { duration: motionStore.reduced() ? 0.01 : 0.95, ease: [0.65, 0, 0.2, 1] });
      ctl.then(() => requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-page-title]")?.focus({ preventScroll: true })));
    } else {
      document.title = "iKova — Ideas · Spaces · Solutions";
      const last = shownRef.current;
      ctl = animate(p, 0, { duration: motionStore.reduced() ? 0.01 : 0.85, ease: [0.65, 0, 0.2, 1] });
      ctl.then(() => {
        setShown(null); setReady(false);
        requestAnimationFrame(() => last && document.querySelector<HTMLElement>(`[data-portal="${last}"]`)?.focus({ preventScroll: true }));
      });
    }
    return () => ctl?.stop();
  }, [active]);

  // Escape: đóng modal trước, rồi mới đóng trang
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || modalStack.depth() > 0) return;
      if (active) nav("/");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, nav]);

  const Page = shown ? pages[shown] : null;

  return (
    <>
      <motion.div className="home-wrap" style={{ opacity: homeDim }}>
        <Home geo={geo} selected={active} covered={covered} onOpen={(_id, path) => nav(path)} />
      </motion.div>

      {Page && (
        <motion.div className="overlay" data-ready={ready ? "1" : "0"} style={{ clipPath: clip }}>
          <Suspense fallback={<div className="overlay-fallback" aria-busy="true" />}>
            <Page />
          </Suspense>
        </motion.div>
      )}

      {!shown && <MotionToggle />}
    </>
  );
}
