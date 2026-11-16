import { useEffect, useRef, useState } from "react";
import { useMotionPaused } from "../lib/motionStore";

interface Props { src: string; poster: string; className?: string; style?: React.CSSProperties; alt?: string }

/**
 * Video loop muted/autoplay/playsInline. Tự dừng khi ngoài màn hình, tab bị ẩn, người dùng tạm dừng
 * hoặc prefers-reduced-motion. Video lỗi/thiếu → rơi về ảnh poster có chuyển động CSS rất chậm.
 */
export default function PortalVideo({ src, poster, className, style, alt = "" }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const paused = useMotionPaused();
  const visible = useRef(true);

  const sync = () => {
    const v = ref.current;
    if (!v) return;
    const shouldPlay = !paused && visible.current && !document.hidden;
    if (shouldPlay) v.play().catch(() => {});
    else v.pause();
  };

  useEffect(sync, [paused]);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; sync(); }, { threshold: 0.01 });
    io.observe(v);
    const vis = () => sync();
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, [failed]);

  if (failed) return <img className={`${className ?? ""} kenburns`} style={style} src={poster} alt={alt} draggable={false} />;
  return (
    <video
      ref={ref} className={className} style={style} src={src} poster={poster}
      muted loop playsInline autoPlay preload="metadata" aria-hidden={alt ? undefined : true}
      onError={() => setFailed(true)} disablePictureInPicture
    />
  );
}
