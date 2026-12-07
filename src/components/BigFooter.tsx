import { useNavigate } from "react-router-dom";
import { ASSETS } from "../lib/assets";
import { PORTALS } from "../lib/portals";
import { PAGES } from "../content/services";
import { slug } from "../content/pools";
import { PortalIcon } from "./PageFrame";

/** Chân trang lớn: toàn bộ dịch vụ của bốn nền tảng. Chưa có địa chỉ / số liên hệ thật của iKova nên không ghi. */
export default function BigFooter({ cta, onCta }: { cta: string; onCta: () => void }) {
  const nav = useNavigate();
  return (
    <footer className="bf">
      <div className="bf-top">
        <h2>Một đầu mối cho hình ảnh, website, ấn phẩm và không gian quán.</h2>
        <button className="gh-order" onClick={onCta}>{cta}</button>
      </div>
      <div className="bf-cols">
        {PORTALS.map((p) => (
          <div key={p.id}>
            <h3><PortalIcon id={p.id} />{p.short}</h3>
            {PAGES[p.id].services.map((s) => <button key={s.title} onClick={() => nav(`${p.path}?sp=${slug(s.title)}`)}>{s.title}</button>)}
          </div>
        ))}
      </div>
      <div className="bf-end"><img src={ASSETS.logo} alt="iKova" /><span>Ảnh “mẫu tạm” dùng nội bộ để dựng khuôn, sẽ thay bằng sản phẩm thật của iKova.</span></div>
    </footer>
  );
}
