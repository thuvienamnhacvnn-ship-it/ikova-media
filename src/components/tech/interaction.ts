import { useEffect } from "react";
import { motionStore } from "../../lib/motionStore";

const KEY = "button:not(:disabled):not(.portal), a.go, a.gh-order, a.ax-go";
const FLAT = ".gl-item, .sw-tile, .dk-card, .sr-card, .op-cell, .cv-frame button, .bn-art, .br-view, .mn-main, .reel-screen, .os-shot, .os-device, .mb, .modal-scrim";

/** Nảy nhẹ sau khi thả: nút nhìn trực diện nên chỉ co giãn tại chỗ, không nhấc lên. */
function bounce(el: HTMLElement) {
  if (motionStore.isPaused() || el.matches(FLAT) || !el.animate) return;
  el.animate(
    [{ scale: "0.972" }, { scale: "1.018", offset: 0.45 }, { scale: "0.995", offset: 0.74 }, { scale: "1" }],
    { duration: 360, easing: "ease-out" },
  );
}

export function useButtonFeedback() {
  useEffect(() => {
    let button: HTMLElement | null = null;
    const clear = () => { button?.removeAttribute("data-pressed"); button = null; };
    const release = () => { const b = button; clear(); if (b?.isConnected) bounce(b); };
    const press = (target: EventTarget | null) => {
      const el = target instanceof Element ? target.closest<HTMLElement>(KEY) : null;
      if (!el) return;
      clear();
      button = el;
      el.setAttribute("data-pressed", "");
    };
    const down = (e: KeyboardEvent) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) press(e.target); };
    const up = (e: KeyboardEvent) => { if (e.key === " " || e.key === "Enter") release(); };
    const pdown = (e: PointerEvent) => { if (e.button === 0) press(e.target); };
    document.addEventListener("keydown", down, true);
    document.addEventListener("keyup", up, true);
    document.addEventListener("pointerdown", pdown, true);
    document.addEventListener("pointerup", release, true);
    document.addEventListener("pointercancel", clear, true);
    document.addEventListener("blur", clear, true);
    window.addEventListener("blur", clear);
    return () => {
      clear();
      document.removeEventListener("keydown", down, true);
      document.removeEventListener("keyup", up, true);
      document.removeEventListener("pointerdown", pdown, true);
      document.removeEventListener("pointerup", release, true);
      document.removeEventListener("pointercancel", clear, true);
      document.removeEventListener("blur", clear, true);
      window.removeEventListener("blur", clear);
    };
  }, []);
}

export function tiltCard(e: React.PointerEvent<HTMLButtonElement>) {
  if (e.pointerType !== "mouse" || motionStore.isPaused()) return;
  const card = e.currentTarget;
  const area = card.getBoundingClientRect();
  card.style.setProperty("--tilt-x", `${(0.5 - (e.clientY - area.top) / area.height) * 5}deg`);
  card.style.setProperty("--tilt-y", `${((e.clientX - area.left) / area.width - 0.5) * 5}deg`);
}

export function resetTilt(e: React.PointerEvent<HTMLButtonElement>) {
  e.currentTarget.style.removeProperty("--tilt-x");
  e.currentTarget.style.removeProperty("--tilt-y");
}
