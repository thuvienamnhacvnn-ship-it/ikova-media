import { useEffect, useRef } from "react";

/** Nền công nghệ trừu tượng lặp trong bức tường cuối (dựng bằng _w-agent/nen-tech/render.py). Dừng khi tạm dừng chuyển động hoặc bị che. */
export default function SpaceLoop({ playing }: { playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (playing) v.play().catch(() => { /* trình duyệt chặn tự phát: còn ảnh bìa */ });
    else v.pause();
  }, [playing]);
  return <video ref={ref} className="space-loop" src="/assets/video/nen-tech.mp4" poster="/assets/video/nen-tech.jpg" muted loop playsInline preload="auto" disablePictureInPicture tabIndex={-1} />;
}
