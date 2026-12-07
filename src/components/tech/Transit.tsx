import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useMotionPaused } from "../../lib/motionStore";

export function Reveal({ outline = false }: { title?: string; outline?: boolean }) {
  const paused = useMotionPaused();
  const [done, setDone] = useState(paused);
  useEffect(() => {
    if (paused) setDone(true);
    const timer = window.setTimeout(() => setDone(true), 520);
    return () => clearTimeout(timer);
  }, [paused]);
  if (paused || done) return null;
  return <div className={`tech-transit${outline ? " outline" : ""}`} aria-hidden="true" />;
}

/** Mờ em khi đổi trang trong; về/từ trang chủ đã có chuyển động mở cổng nên không phủ gì thêm. */
export default function Transit() {
  const { pathname, search } = useLocation();
  const signature = pathname + search;
  const previous = useRef({ signature, pathname });
  const [transition, setTransition] = useState<{ key: string; outline: boolean }>();
  const paused = useMotionPaused();
  useEffect(() => {
    if (previous.current.signature === signature) return;
    const from = previous.current.pathname;
    previous.current = { signature, pathname };
    if (paused || from === "/" || pathname === "/") { setTransition(undefined); return; } // về/từ trang chủ đã có hiệu ứng riêng của phòng 3D
    setTransition({ key: signature, outline: from === "/" || pathname === "/" });
  }, [signature, pathname, paused]);
  return transition ? <Reveal key={transition.key} outline={transition.outline} /> : null;
}
