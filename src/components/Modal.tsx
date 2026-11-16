import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { modalStack } from "../lib/motionStore";

interface Props { open: boolean; onClose: () => void; label: string; children: React.ReactNode; className?: string }

/** Modal có trap focus, Escape đóng modal TRƯỚC khi trang đóng, trả focus về nút mở. */
export default function Modal({ open, onClose, label, children, className = "" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement;
    modalStack.push();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopImmediatePropagation(); e.preventDefault(); onClose(); }
      if (e.key === "Tab" && box.current) {
        const f = box.current.querySelectorAll<HTMLElement>('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey, true);
    const t = setTimeout(() => box.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus() ?? box.current?.focus(), 30);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      clearTimeout(t);
      modalStack.pop();
      opener.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="modal-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className={`modal glass ${className}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        <button className="modal-x" onClick={onClose} aria-label="Close dialog" data-autofocus>×</button>
        {children}
      </div>
    </div>,
    document.body,
  );
}
