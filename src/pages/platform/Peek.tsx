import type { Item } from "./shared";

/** Ô ảnh lấp phần còn trống của cột thông tin: 4 mẫu lấy từ cuối kho (không lặp ảnh đang hiện trên sân khấu). */
export default function Peek({ items, onPick }: { items: Item[]; onPick: (i: number) => void }) {
  const pick = [1, 2, 3, 4].map((k) => items.length - k).filter((i) => i >= 0);
  return (
    <div className={`peek n${pick.length}`}>
      {pick.map((i) => <button key={items[i].src} onClick={() => onPick(i)} aria-label={`Xem lớn mẫu ${i + 1}`}><img src={items[i].src} alt="" loading="lazy" /></button>)}
    </div>
  );
}
