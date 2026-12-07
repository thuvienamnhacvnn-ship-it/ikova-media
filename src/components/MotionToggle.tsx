import { motionStore, useUserPaused } from "../lib/motionStore";

/** Tạm dừng / tiếp tục chuyển động toàn trang. `inline` = nằm trong header trang (không đè nội dung). */
export default function MotionToggle({ inline = false }: { inline?: boolean }) {
  const paused = useUserPaused();
  return (
    <button className={`motion-toggle${inline ? " is-inline" : ""}`} onClick={() => motionStore.toggle()} aria-pressed={paused} aria-label={paused ? "Bật chuyển động" : "Tắt chuyển động"}>
      <svg viewBox="0 0 16 16" aria-hidden="true">{paused ? <path d="M5 3.5v9l7.5-4.5z" /> : <path d="M4.5 3h2.6v10H4.5zM8.9 3h2.6v10H8.9z" />}</svg>
      <span>{paused ? "Chuyển động tắt" : "Chuyển động bật"}</span>
    </button>
  );
}
