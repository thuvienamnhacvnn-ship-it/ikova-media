import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { openAgent } from "../../agent/bridge";
import { ASSETS } from "../../lib/assets";
import type { PlatformProps } from "./shared";
import MkVault from "./MkVault";
import { CHANNELS, GROUPS, SEGMENTS } from "./mkData";
import "./marketing.css";

/* ================= MARKETING — trang chủ dịch vụ: bản đồ kênh · nhu cầu & lỗ hổng · dịch vụ đầy đủ · két quy trình · đã làm ================= */
export default function Campaign({ d, open, library }: PlatformProps) {
  const [, setQs] = useSearchParams();
  const [ch, setCh] = useState(0);
  const [seg, setSeg] = useState(0);
  const [grp, setGrp] = useState(0);
  const [hotRow, setHotRow] = useState(-1);
  const c = CHANNELS[ch];
  const sg = SEGMENTS[seg];
  const g = GROUPS[grp];
  const todo = d.services[0].title;
  const total = useMemo(() => GROUPS.reduce((n, x) => n + x.items.length, 0), []);
  const ring = useMemo(() => CHANNELS.map((x, i) => ({ x, a: (i / CHANNELS.length) * 360 })), []);

  return (
    <div className="mkt">
      {/* ---------- 1 · BẢN ĐỒ KÊNH ---------- */}
      <section className="mkt-hero" aria-labelledby="mkt-h1">
        <div className="mkt-hero-copy">
          <span className="mkt-tag">iKova Marketing</span>
          <h1 id="mkt-h1" data-page-title tabIndex={-1}>Một đầu mối cho <em>mọi nơi</em> khách tìm thấy quán của bạn</h1>
          <p className="mkt-lead">Google Maps, Facebook, Instagram, TikTok, YouTube, WhatsApp, website đặt bàn, quảng cáo, đánh giá, khách quay lại. {total} việc cụ thể, làm cùng một bộ nhận diện, đo cùng một cách.</p>
          <article className="mkt-chan" key={c.id} aria-live="polite">
            <header><b>{c.name}</b><em>{String(ch + 1).padStart(2, "0")} / {CHANNELS.length}</em></header>
            <p>{c.does}</p>
            <ul>{c.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
            <small><b>Đo bằng:</b> {c.measure}</small>
            <div className="mkt-cta">
              <button className="ax-go" onClick={() => open(c.svc)}>Đặt dịch vụ này →</button>
              <button className="agent-launch" onClick={() => openAgent(`Dịch vụ ${c.name} của iKova gồm những gì?`, c.svc, undefined, true)}>✦ Hỏi Agent</button>
            </div>
          </article>
        </div>
        <div className="mkt-orbit-wrap">
          <div className="mkt-orbit" aria-label="Bản đồ các kênh marketing">
            <i className="r r1" /><i className="r r2" />
            <div className="mkt-core"><img src={ASSETS.logo} alt="iKova" /><small>MARKETING</small></div>
            <ul className="mkt-ring">
              {ring.map(({ x, a }, i) => (
                <li key={x.id} style={{ ["--a" as string]: `${a}deg` }}>
                  <button className={i === ch ? "on" : ""} onClick={() => setCh(i)} onMouseEnter={() => setCh(i)} aria-pressed={i === ch} aria-label={x.name}>
                    <span>{x.short}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <p className="mkt-orbit-note">Rê chuột hoặc chạm vào một kênh để xem iKova làm gì ở đó.</p>
        </div>
      </section>

      <div className="mkt-band" aria-hidden="true">
        <div>{[0, 1].map((k) => <span key={k}>{CHANNELS.map((x) => <b key={x.id + k}>{x.name}<i /></b>)}</span>)}</div>
      </div>
      <ul className="mkt-stats" aria-label="Quy mô dịch vụ">
        <li><b>{CHANNELS.length}</b><span>kênh khách tìm thấy quán</span></li>
        <li><b>{GROUPS.length}</b><span>nhóm dịch vụ</span></li>
        <li><b>{total}</b><span>việc cụ thể, có người chịu trách nhiệm</span></li>
        <li><b>9</b><span>bước khảo sát trước khi đề xuất</span></li>
        <li><b>24</b><span>màn trong bản chiến lược gửi chủ quán</span></li>
      </ul>

      {/* ---------- 2 · NHU CẦU · NỖI ĐAU · LỖ HỔNG ---------- */}
      <section className="mkt-sec mkt-need" aria-labelledby="mkt-need">
        <header className="mkt-head">
          <span className="mkt-tag">02 · Người ta cần gì</span>
          <h2 id="mkt-need">Khách cần gì, đau ở đâu, và <em>chỗ nào chưa ai làm trọn</em></h2>
          <p>Chọn loại hình của bạn. Mỗi hàng là một chuỗi: điều chủ quán cần, chỗ đang vướng, khoảng trống của dịch vụ hiện có, và việc iKova làm để lấp.</p>
        </header>
        <div className="mkt-tabs" role="tablist" aria-label="Loại hình">
          {SEGMENTS.map((s, i) => (<button key={s.id} role="tab" aria-selected={i === seg} className={i === seg ? "on" : ""} onClick={() => { setSeg(i); setHotRow(-1); }}>{s.name}</button>))}
        </div>
        <div className="mkt-board" key={sg.id} role="tabpanel">
          <div className="mkt-board-h" aria-hidden="true"><span>Chủ quán cần</span><span>Đang đau ở</span><span>Chưa ai đáp ứng</span><span>iKova làm</span></div>
          {sg.rows.map((r, i) => (
            <div key={r.need} className={`mkt-row${hotRow === i ? " hot" : ""}`} onMouseEnter={() => setHotRow(i)} onMouseLeave={() => setHotRow(-1)} onFocus={() => setHotRow(i)} tabIndex={0} style={{ ["--i" as string]: i }}>
              <p className="need"><small>Cần</small>{r.need}</p>
              <p className="pain"><small>Đau</small>{r.pain}</p>
              <p className="gap"><small>Còn thiếu</small>{r.gap}</p>
              <p className="ik"><small>iKova</small>{r.ikova}</p>
            </div>
          ))}
        </div>
        <p className="mkt-foot">Nhận định của iKova rút ra từ các bản khảo sát đã làm cho quán, không phải số liệu thống kê. Mỗi quán được khảo sát riêng trước khi đề xuất.</p>
      </section>

      {/* ---------- 3 · DỊCH VỤ ĐẦY ĐỦ ---------- */}
      <section className="mkt-sec mkt-svc" aria-labelledby="mkt-svc">
        <header className="mkt-head">
          <span className="mkt-tag">03 · Dịch vụ đầy đủ</span>
          <h2 id="mkt-svc">Sáu nhóm, {total} việc: từ được tìm thấy đến khách quay lại</h2>
        </header>
        <ol className="mkt-groups" aria-label="Nhóm dịch vụ">
          {GROUPS.map((x, i) => (<li key={x.id}><button className={i === grp ? "on" : ""} onClick={() => setGrp(i)}><i>{String(i + 1).padStart(2, "0")}</i><b>{x.name}</b><small>{x.line}</small></button></li>))}
        </ol>
        <div className="mkt-svc-panel" key={g.id}>
          <aside>
            <span className="mkt-big" aria-hidden="true">{String(grp + 1).padStart(2, "0")}</span>
            <h3>{g.name}</h3>
            <p>{g.line}</p>
            <ul className="mkt-mini">{g.items.map((s) => <li key={s.name}>{s.name}</li>)}</ul>
            <div className="mkt-cta">
              <button className="ax-go" onClick={() => open(todo)}>Đặt kế hoạch marketing →</button>
              <button className="agent-launch" onClick={() => openAgent(`Nhóm ${g.name} của iKova marketing gồm những việc gì, quán tôi nên bắt đầu từ đâu?`, todo, undefined, true)}>✦ Hỏi Agent về nhóm này</button>
            </div>
          </aside>
          <div className="mkt-cards">
            {g.items.map((s, i) => (
              <article key={s.name} style={{ ["--i" as string]: i }}>
                <em>{String(i + 1).padStart(2, "0")}</em>
                <b>{s.name}</b>
                <p>{s.line}</p>
                <small><span>Cần từ quán</span>{s.need}</small>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 4 · KÉT QUY TRÌNH ---------- */}
      <section className="mkt-sec mkt-proc" aria-labelledby="mkt-proc">
        <header className="mkt-head">
          <span className="mkt-tag">04 · Quy trình</span>
          <h2 id="mkt-proc">Cách iKova khảo sát và lập chiến lược cho một quán</h2>
          <p>Quy trình đã dùng cho nhà hàng Việt Phố ở Berlin, nay thành khuôn chung. Chín bước hiện công khai; chi tiết từng bước, hai mươi bốn màn và luật nguồn nằm trong két có mật mã.</p>
        </header>
        <MkVault />
      </section>

      {/* ---------- 5 · ĐÃ LÀM ---------- */}
      <section className="mkt-sec mkt-done" aria-labelledby="mkt-done">
        <header className="mkt-head">
          <span className="mkt-tag">05 · Đã làm cho khách</span>
          <h2 id="mkt-done">Các quán đang chạy thật</h2>
        </header>
        <div className="mkt-strip">
          {d.works.filter((w) => w.img).map((w) => (
            <a key={w.name} href={w.url} target="_blank" rel="noreferrer"><img src={w.img!} alt="" loading="lazy" /><b>{w.name}</b><small>{w.kind}</small></a>
          ))}
        </div>
        <div className="mkt-end">
          <img src={ASSETS.logo} alt="iKova" />
          <div><b>Bắt đầu từ một cuộc trò chuyện.</b><small>iKova khảo sát quán trước, rồi mới đề xuất việc cần làm.</small></div>
          <button className="ax-go" onClick={() => open(todo)}>Đặt kế hoạch marketing →</button>
          <button className="ax-ghost" onClick={() => setQs({ xem: "bao-gia" })}>Bảng báo giá</button>
          <button className="ax-ghost" onClick={library}>Thư viện mẫu</button>
        </div>
      </section>
    </div>
  );
}
