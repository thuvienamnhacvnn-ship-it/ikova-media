import { useMemo, useRef, useState } from "react";
import { PAGES, type Work } from "../content/services";
import { poolOf, slug } from "../content/pools";
import type { PortalId } from "../lib/geometry";
import Lightbox, { type LbItem } from "./Lightbox";
import { byId } from "../lib/portals";
import AgentStrip from "../agent/AgentStrip";
import { filterWall, useWallFilter } from "../agent/bridge";
import { resetTilt, tiltCard } from "../components/tech/interaction";
import TechLabel from "../components/tech/TechLabel";

interface Item extends LbItem { cat: string; work?: Work }

/** Thư viện mẫu: lọc theo dịch vụ + tường ảnh + xem lớn. `onOpenProduct` mở trang sản phẩm để đặt hàng. */
export default function Wall({ id, onOpenProduct }: { id: PortalId; onOpenProduct: (title: string) => void }) {
  const d = PAGES[id];
  const [cat, setCat] = useState("all");
  const [open, setOpen] = useState<number | null>(null);
  const key = byId(id).path;
  const filter = useWallFilter(key);
  const ref = useRef<HTMLElement>(null);

  const all = useMemo(() => {
    const per = d.services.map((s) => poolOf(s.title, s.imgs).map((e): Item => ({ src: e.src, cat: s.title, title: s.title, line: s.line, note: e.note, client: e.client, brand: e.brand, demo: e.demo })));
    per.push(d.works.filter((w) => w.img).map((w): Item => ({ src: w.img!, cat: "Đã làm", title: w.name, line: w.note, url: w.url, work: w })));
    const out: Item[] = [];
    for (let i = 0; per.some((p) => i < p.length); i++) per.forEach((p) => p[i] && out.push(p[i]));
    return out;
  }, [d]);

  const cats = [...d.services.map((s) => s.title), "Đã làm"].filter((c) => all.some((a) => a.cat === c));
  const list = all.filter((a) => (cat === "all" || a.cat === cat) && (!filter || filter.srcs.has(a.src)));
  const pick = (c: string) => { setCat(c); setOpen(null); };

  return (
    <section ref={ref} className="sw" id="thu-vien" aria-label="Thư viện mẫu">
      <div className="sw-bar">
        <h2 className="sw-h1"><TechLabel>THƯ VIỆN MẪU</TechLabel></h2>
        <div className="sw-chips" role="tablist" aria-label="Lọc theo dịch vụ">
          <button role="tab" aria-selected={cat === "all"} className={`sw-chip${cat === "all" ? " on" : ""}`} onClick={() => pick("all")}>Tất cả <i>{all.length}</i></button>
          {cats.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} className={`sw-chip${cat === c ? " on" : ""}`} onClick={() => pick(c)}>
              {c} <i>{all.filter((a) => a.cat === c).length}</i>
            </button>
          ))}
        </div>
      </div>
      <AgentStrip search prompts={["Tìm mẫu tông kem", "So hai mẫu", "Mở mẫu đã lưu"]} />
      {filter && <div className="agent-filter" role="status"><span>{filter.label} · {list.length} mẫu</span><button onClick={() => { setOpen(null); filterWall(key); }}>Bỏ lọc Agent</button></div>}
      {!list.length && <p>Mục này chưa có ảnh theo bộ lọc. Chọn “Tất cả” hoặc bỏ lọc Agent.</p>}
      <div className="sw-wall">
        {list.map((x, i) => (
          <button key={x.cat + x.src} className="sw-tile" onPointerMove={tiltCard} onPointerLeave={resetTilt} onClick={() => setOpen(i)} aria-label={`${x.title} — xem lớn`}>
            <img src={x.src} alt="" loading="lazy" draggable={false} />
            <span className="sw-cap"><b>{x.work ? x.work.name : x.client ?? x.cat}</b><em>{x.work ? "Web thật · xem trực tiếp" : x.demo ? "Mẫu minh họa" : "Ảnh mẫu tạm"}</em></span>
          </button>
        ))}
      </div>
      <Lightbox items={list} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      <p className="sw-foot">Ảnh “mẫu tạm” lấy từ các đơn vị chuyên ngành để dựng khuôn; sẽ thay bằng sản phẩm thật của iKova.</p>
    </section>
  );
}

export { slug };
