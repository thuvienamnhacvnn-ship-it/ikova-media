import { useSyncExternalStore } from "react";

/** Trạng thái chuyển động toàn cục: người dùng tạm dừng, hoặc hệ thống yêu cầu giảm chuyển động. */
const mq = typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
let paused = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function apply() {
  if (typeof document === "undefined") return;
  document.body.classList.toggle("motion-paused", paused || !!mq?.matches);
}
apply();
mq?.addEventListener?.("change", () => { apply(); emit(); });

export const motionStore = {
  isPaused: () => paused || !!mq?.matches,
  userPaused: () => paused,
  reduced: () => !!mq?.matches,
  toggle() { paused = !paused; apply(); emit(); },
  subscribe(f: () => void) { subs.add(f); return () => subs.delete(f); },
};

export const useMotionPaused = () => useSyncExternalStore(motionStore.subscribe, motionStore.isPaused, () => false);
export const useUserPaused = () => useSyncExternalStore(motionStore.subscribe, motionStore.userPaused, () => false);

/** Ngăn xếp modal: Escape đóng modal trước khi đóng trang */
let modalDepth = 0;
export const modalStack = { push: () => { modalDepth++; }, pop: () => { modalDepth = Math.max(0, modalDepth - 1); }, depth: () => modalDepth };
