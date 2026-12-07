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
        const f = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled),[href],input:not(:disabled),select,textarea,summary,[tabindex]:not([tabindex="-1"])')].filter((node) => node.getClientRects().length);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (!box.current.contains(document.activeElement) || document.activeElement === box.current) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        e.stopPropagation();
      }
    };
    document.addEventListener("keydown", onKey, true);
    const target = box.current?.querySelector<HTMLElement>("[data-agent-focus], [data-autofocus]:not(.modal-x)") ?? box.current?.querySelector<HTMLElement>("[data-autofocus]") ?? box.current;
    target?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey, true);
      modalStack.pop();
      const room = document.querySelector<HTMLElement>(".vw");
      const back = room && !room.contains(opener.current) ? room : opener.current;
      if (back?.isConnected) back.focus({ preventScroll: true });
      else document.querySelector<HTMLElement>("[data-page-title], .home-agent")?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="modal-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className={`modal glass ${className}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        <button className="modal-x" onClick={onClose} aria-label={className === "agent-modal" ? "Đóng thanh lệnh" : "Close dialog"} data-autofocus>×</button>
        {children}
      </div>
    </div>,
    document.body,
  );
}
