import { useState } from "react";
import data from "../content/bang-gia.json";
import { openAgent } from "../agent/bridge";
import "./baogia.css";

interface Muc { ma: string; ten: string; tu: number | null; den: number | null; dv: string; gom: string[]; agent: string[] }
interface Nhom { ten: string; muc: Muc[] }
interface Mang { id: string; ten: string; ghi_chu: string; nhom: Nhom[] }
const MANG = data.mang as Mang[];

const eur = (n: number) => `${n.toLocaleString("de-DE")} €`;
function price(m: Muc) {
  if (m.tu == null || m.den == null) return { big: "Báo giá theo mẫu", small: "Cần chọn khổ, số lượng, vật liệu" };
  if (m.tu === 0 && m.den === 0) return { big: "Miễn phí", small: m.dv };
  return { big: m.tu === m.den ? eur(m.tu) : `${eur(m.tu)} – ${eur(m.den)}`, small: m.dv };
}
const TIER: Record<string, string> = { "binh-dan": "Bình dân", "trung-binh": "Trung bình", "cao-cap": "Cao cấp" };

/** Ảnh minh họa: mỗi mảng một ảnh đại diện (thanh menu + đầu trang), mỗi nhóm giá một ảnh sản phẩm thật của iKova. */
const A = "/assets/";
const HERO: Record<string, string> = {
  website: `${A}work/rangdong.jpg`, app: `${A}svc/web-agent-3.jpg`, "thiet-ke": `${A}home-tiles/an-pham-moi-08-nhan-dien-lotus.webp`,
  "in-an": `${A}home-tiles/an-pham-moi-02-danh-thiep-sakura.webp`, menu: `${A}svc/menu-da3d-1.jpg`, social: `${A}svc/mk-social-1.jpg`,
  "google-business": `${A}work/hoang-beauty.jpg`, "quang-cao": `${A}svc/mk-social-2.jpg`, "anh-video": `${A}studio/mon-1.jpg`,
};
const T = `${A}home-tiles/an-pham-`;
const GROUP: Record<string, string> = {
  "Website doanh nghiệp": `${A}work/sora-menu.jpg`, "Webapp / tự động hóa": `${A}work/lucky-booking.jpg`,
  "Logo": `${T}moi-08-nhan-dien-lotus.webp`, "Nhận diện thương hiệu": `${T}09-bo-van-phong.webp`, "Thiết kế thực đơn": `${T}moi-01-brochure-lotus.webp`,
  "Thiết kế standee / roll-up": `${T}08-standee.webp`, "Thiết kế voucher": `${T}04-voucher.webp`, "Profile A4": `${T}12-ho-so.webp`, "Thiết kế banner": `${T}16-poster-ngang.webp`,
  "Danh thiếp": `${T}moi-02-danh-thiep-sakura.webp`, "Tờ rơi A6 hai mặt": `${T}moi-06-to-roi-pho-corner.webp`, "Thẻ tích điểm": `${T}moi-09-the-tich-diem-bella.webp`,
  "In voucher A6": `${T}moi-05-voucher-bella.webp`, "Tem nhãn 5 cm": `${T}moi-11-tem-cuon-lotus.webp`, "Banner PVC theo số tấm": `${T}03-poster.webp`, "Backdrop sự kiện": `${T}13-backdrop.webp`,
  "Menu in A4 có cán": `${T}07-bang-gia.webp`, "Menu gỗ khắc laser": `${A}svc/menu-dago-1.jpg`, "Menu khảm (gỗ hoặc xà cừ)": `${A}svc/menu-kham-3.jpg`,
  "Bìa da logo nổi 3D": `${A}svc/menu-da3d-3.jpg`, "Menu da + gỗ": `${A}svc/menu-khac-3.jpg`, "Menu điện tử QR": `${A}svc/menu-dt-1.jpg`,
  "Chăm kênh và sản xuất nội dung": `${A}svc/mk-social-1.jpg`, "Tạo, tối ưu và chăm hồ sơ Google": `${A}work/hoang-beauty.jpg`, "Tạo hoặc tối ưu hồ sơ hiện có": `${A}work/hoang-termin.jpg`,
  "Quản lý Google Ads": `${A}svc/mk-social-2.jpg`, "Quản lý Facebook / Instagram Ads": `${A}svc/mk-social-1.jpg`,
  "Gói chụp ảnh món": `${A}studio/mon-1.jpg`, "Gói ảnh món và video quảng cáo": `${A}studio/video-1.jpg`,
};

/** Bảng báo giá tham khảo: 9 mảng × 3 mức, gói cao cấp kèm Agent. Dữ liệu từ _w-agent/bao-gia/bang-gia.json (xuat-web.py). */
export default function BaoGia({ onBack }: { onBack: () => void }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState("");
  const m = MANG[i];
  const ymd = data.ngay;
  return (
    <div className="bq">
      <header className="bq-top">
        <button className="ax-ghost bq-back" onClick={onBack} aria-label="Quay lại">← <span>Quay lại</span></button>
        <div className="bq-title">
          <h1 data-page-title tabIndex={-1}>Bảng giá dịch vụ iKova</h1>
          <p>Ba mức từ bình dân đến cao cấp. Giá bằng euro, <b>{data.mwst}</b> thuế MwSt, tham khảo đến {ymd.split("-").reverse().join("/")}.</p>
        </div>
        <a className="ax-ghost bq-pdf" href="/assets/bao-gia/iKova-bao-gia-tong.pdf" download>PDF tổng</a>
        <a className="ax-ghost bq-pdf" href={`/assets/bao-gia/iKova-bao-gia-${m.id}.pdf`} download>PDF mảng này</a>
      </header>

      <nav className="bq-menu" aria-label="Các mảng dịch vụ">
        {MANG.map((x, n) => (
          <button key={x.id} className={n === i ? "on" : ""} aria-current={n === i ? "true" : undefined} onClick={() => { setI(n); setOpen(""); }}>
            <img src={HERO[x.id]} alt="" loading="lazy" />
            <span><i>{String(n + 1).padStart(2, "0")}</i>{x.ten}</span>
          </button>
        ))}
      </nav>

      <main className="bq-main" key={m.id}>
        <section className="bq-hero">
          <img src={HERO[m.id]} alt="" />
          <div><span className="kick">Mảng {String(i + 1).padStart(2, "0")} / {MANG.length}</span><h2>{m.ten}</h2></div>
        </section>
        <div className="bq-board">
          <div className="bq-cols" aria-hidden="true"><span>Dịch vụ</span>{Object.values(TIER).map((t) => <span key={t}>{t}</span>)}</div>
          {m.nhom.map((g) => {
            const key = `${m.id}|${g.ten}`;
            const on = open === key || m.nhom.length === 1;
            return (
              <div key={g.ten} className={`bq-row${on ? " on" : ""}`}>
                <button className="bq-line" aria-expanded={on} onClick={() => setOpen(on ? "" : key)}>
                  <span className="nm"><img src={GROUP[g.ten] ?? HERO[m.id]} alt="" loading="lazy" /><b>{g.ten}</b><em>{on ? "Thu gọn −" : "Chi tiết +"}</em></span>
                  {g.muc.map((t) => { const p = price(t); return (
                    <span key={t.ma} className={`pr ${t.ma}`}><small className="lb">{TIER[t.ma]}</small><b>{p.big}</b><small className="u">{p.small}</small>{t.gom[0] && <small className="k">{t.gom[0]}</small>}</span>
                  ); })}
                </button>
                {on && (
                  <div className="bq-det">
                    <figure><img src={GROUP[g.ten] ?? HERO[m.id]} alt={g.ten} /></figure>
                    {g.muc.map((t) => (
                      <div key={t.ma} className={`bq-col ${t.ma}`}>
                        <h4>{TIER[t.ma]}</h4>
                        <ul>{t.gom.map((x) => <li key={x}>{x}</li>)}</ul>
                        {t.agent.length > 0 && <p className="ag"><strong>✦ Agent tự động hóa:</strong> {t.agent.join(" ")}</p>}
                        <button className="ax-ghost" onClick={() => openAgent(`Báo giá ${g.ten} mức ${TIER[t.ma]}`, m.ten, undefined, true)}>Nhận báo giá</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <p className="bq-note">{m.ghi_chu}</p>
        <p className="bq-end">Nội thất và biển hiệu báo giá riêng theo từng công trình, không có trong bảng này.</p>
      </main>
      <div className="bq-dock">
        <button type="button" onClick={() => openAgent(`Báo giá ${m.ten}`, m.ten, undefined, true)}>Nhận báo giá mảng này</button>
      </div>
    </div>
  );
}
