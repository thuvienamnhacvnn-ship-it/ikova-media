import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Geometry } from "../lib/geometry";
import { modalStack } from "../lib/motionStore";
import "./intro-hub.css";

/** Danh sách phim đọc lúc chạy từ public/assets/gioi-thieu/videos.json: đội video chỉ việc thêm file, không sửa mã. */
interface Film { id: string; title: string; short: string; path: string; points: string[]; file: string | null; poster: string | null; captions: string | null }

/** ảnh khung chờ cho từng mảng khi phim chưa có ảnh bìa riêng */
const COVER: Record<string, string> = {
  "website-agent": "/assets/work/sora2.jpg",
  menu: "/assets/menu/sora-ca-chep.jpg",
  "thiet-ke-in-an": "/assets/an-pham/03-poster.webp",
  "anh-phim": "/assets/studio/video-1.jpg",
  "noi-that": "/assets/studio/noithat-3.jpg",
  "nhan-dien": "/assets/studio/bien3d-1.jpg",
};
const OVERVIEW = "tong-quan";

interface Props { geo: Geometry; film: string | null; onPick: (id: string) => void; onClose: () => void; onGo: (path: string) => void }

/** Bấm logo: các khung video dịch vụ hiện ngay giữa không gian vũ trụ ở tường cuối. `film` = "tat-ca" hoặc mã một phim. */
export default function IntroHub({ geo, film, onPick, onClose, onGo }: Props) {
  const [list, setList] = useState<Film[] | null>(null);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLElement>(null);
  const open = film !== null;
  useEffect(() => {
    if (!open) return;
    let live = true;
    setFailed(false);
    fetch("/assets/gioi-thieu/videos.json", { cache: "no-store" })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((data: Film[]) => { if (live) setList(data); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [open]);

  const now = list?.find((f) => f.id === film);

  // đưa tiêu điểm vào khung khi mở / đổi màn; đóng thì trả về nút mở
  useEffect(() => { if (open) box.current?.focus({ preventScroll: true }); }, [open, now?.id]);
  const was = useRef(open);
  useEffect(() => {
    if (was.current && !open) document.querySelector<HTMLElement>(".space-play")?.focus({ preventScroll: true });
    was.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || modalStack.depth() > 0) return;
      e.preventDefault();
      if (now) onPick("tat-ca"); else onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, now, onPick, onClose]);

  if (!open) return null;

  const { core, W, H, portrait } = geo;
  // tường cuối quá nhỏ (điện thoại, cửa sổ hẹp) thì khung nới ra ngoài tường cho đủ đọc
  let rect: CSSProperties;
  if (portrait) rect = { left: 10, top: 66, width: W - 20, height: H - 200 };
  else {
    const w = Math.max(core.w - 20, Math.min(W - 130, 700)), h = Math.max(core.h - 20, Math.min(H - 150, 390));
    rect = { left: core.cx - w / 2, top: core.cy - h / 2, width: w, height: h };
  }
  const over = list?.find((f) => f.id === OVERVIEW);

  return (
    <section ref={box} className={`hub${portrait ? " is-portrait" : ""}`} style={rect} aria-label="Xem các dịch vụ của iKova" tabIndex={-1}>
      <header className="hub-top">
        {now && <button type="button" className="hub-btn" onClick={() => onPick("tat-ca")}>← Các dịch vụ</button>}
        <h2>{now ? now.title : "Xem các dịch vụ của iKova"}</h2>
        {!now && over && <button type="button" className="hub-btn is-gold" onClick={() => onPick(over.id)}>▶ Phim tổng quan</button>}
        <button type="button" className="hub-btn hub-x" onClick={onClose} aria-label="Đóng, trở về logo">×</button>
      </header>

      {!list ? <p className="hub-wait">{failed ? "Chưa tải được danh sách phim. Bạn đóng rồi mở lại." : "Đang mở…"}</p>
        : !now ? (
          <ul className="hub-grid">
            {list.filter((f) => f.id !== OVERVIEW).map((f) => (
              <li key={f.id}>
                <button type="button" className="hub-tile" onClick={() => onPick(f.id)}>
                  <span className="hub-shot">
                    <img src={f.poster ?? COVER[f.id] ?? "/assets/img/logo-ikova-clean.webp"} alt="" draggable={false} />
                    <i aria-hidden="true">▶</i>
                  </span>
                  <b>{f.title}</b>
                  {!f.file && <small>Phim đang được dựng</small>}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="hub-play">
            <div className="hub-screen">
              {now.file
                ? <video key={now.file} src={now.file} poster={now.poster ?? undefined} controls autoPlay playsInline>
                    {now.captions && <track kind="captions" srcLang="vi" label="Tiếng Việt" src={now.captions} default />}
                  </video>
                : <div className="hub-soon">
                    <img src="/assets/img/logo-ikova-clean.webp" alt="iKova" />
                    <span>Phim đang được dựng</span>
                  </div>}
            </div>
            <div className="hub-info">
              <ul>{now.points.map((p) => <li key={p}>{p}</li>)}</ul>
              {now.path !== "/" && <button type="button" className="hub-btn is-gold" onClick={() => onGo(now.path)}>Vào mục dịch vụ →</button>}
            </div>
          </div>
        )}
    </section>
  );
}