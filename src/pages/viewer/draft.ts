/** Chuyển lựa chọn từ phòng xem mẫu sang biểu mẫu đặt hàng của đúng dịch vụ. */
export interface Draft { fields: Record<string, string | string[]>; note: string }
const box = new Map<string, Draft>();
export const DRAFT_EVENT = "ikova:draft";
export const putDraft = (title: string, d: Draft) => { box.set(title, d); window.dispatchEvent(new CustomEvent(DRAFT_EVENT, { detail: title })); };
/** Đọc bản nháp. Xoá trễ một nhịp vì React có thể chạy hiệu ứng hai lần khi dựng trang (StrictMode). */
export const takeDraft = (title: string): Draft | undefined => { const d = box.get(title); if (d) setTimeout(() => { if (box.get(title) === d) box.delete(title); }, 800); return d; };

/** Danh sách mẫu đã lưu (mỗi trình duyệt một danh sách). */
const KEY = "ikova.saved";
export const readSaved = (): string[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((value) => typeof value === "string") : [];
  } catch { return []; }
};
export const writeSaved = (v: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(v.slice(0, 200))); } catch { /* trình duyệt chặn lưu */ } };
