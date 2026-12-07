import { Fragment, useEffect, useRef, useState } from "react";
import { Answer, Done, NOTE } from "./Controls";
import type { Beat, Order } from "./useOrder";

interface P { o: Order; title: string; cta: string }
const firstEmpty = (o: Order) => (!o.show("_who") ? "_who" : "_phone");

/* ===== 1. MARKETING — viết một câu ===== */
/** Lời dẫn trước mỗi chỗ trống. Mỗi ý là một câu ngắn, viết hoa đúng, không ghép nhãn vào giữa câu. */
const lead = (x: Beat) => (x.key === "_who" ? "Tôi tên" : x.key === "_logo" ? "Logo:" : `${x.label}:`);
const blank = (x: Beat) => (x.kind === "choice" ? "chọn" : x.kind === "file" ? "thêm file" : "điền vào");
const lowerFirst = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
export function Sentence({ o, title, cta }: P) {
  const [at, setAt] = useState<string>(o.beats[0].key);
  if (o.done) return <Done o={o} />;
  const i = o.beats.findIndex((b) => b.key === at);
  const b = o.beats[Math.max(0, i)];
  const next = () => setAt(o.beats[Math.min(o.beats.length - 1, i + 1)].key);
  const tok = (x: Beat) => {
    const v = x.key === "_qty" ? (o.get("_qty") as string) : o.show(x.key);
    return <button type="button" data-k={x.key} aria-label={`${x.label}: ${v || "chưa điền"}`} className={`sn-tok${v ? " filled" : ""}${at === x.key ? " on" : ""}`} aria-expanded={at === x.key} onClick={() => setAt(x.key)}>{v || blank(x)}</button>;
  };
  return (
    <div className="sn">
      <p className="sn-text">
        Tôi muốn <em>{lowerFirst(cta)}</em>.{" "}
        {o.beats.map((x) => (
          <Fragment key={x.key}>
            {x.key === "_who" && <br />}
            <span>{lead(x)} </span><span className="sn-pair">{tok(x)}<i>.</i></span>{" "}
          </Fragment>
        ))}
      </p>
      <div className="sn-tray" key={b.key}>
        <div className="sn-trayhead"><span className="mono-label">{i + 1} / {o.beats.length}</span><h3>{b.label}</h3>{b.kind === "choice" && b.multi && <small>chọn được nhiều</small>}</div>
        <Answer b={b} o={o} onEnter={next} />
        {i < o.beats.length - 1 && <button type="button" className="ax-ghost" onClick={next}>Chỗ tiếp theo →</button>}
      </div>
      {o.err && <p className="ax-err" role="alert">{o.err}</p>}
      <div className="ax-actions"><button type="button" className="ax-go" onClick={() => { if (!o.submit()) setAt(firstEmpty(o)); }}>{cta} →</button><span>{NOTE}</span></div>
    </div>
  );
}

/* ===== 2. IN ẤN — phiếu xưởng ===== */
export function Ticket({ o, title, cta }: P) {
  const [i, setI] = useState(0);
  const n = o.beats.length;
  const b = o.beats[Math.min(i, n - 1)];
  if (o.done) return <Done o={o} />;
  const go = (x: number) => setI(Math.max(0, Math.min(n - 1, x)));
  const send = () => { if (!o.submit()) go(o.beats.findIndex((x) => x.key === firstEmpty(o))); };
  return (
    <div className="tk">
      <div className="tk-work">
        <ol className="tk-rail" aria-label="Các bước">
          {o.beats.map((x, k) => <li key={x.key}><button type="button" className={`${k === i ? "on" : ""}${o.show(x.key) ? " has" : ""}`} aria-label={`Bước ${k + 1}: ${x.label}`} aria-current={k === i ? "step" : undefined} onClick={() => go(k)} /></li>)}
        </ol>
        <div className="tk-step" key={b.key}>
          <span className="mono-label">BƯỚC {i + 1} / {n}{b.kind === "choice" && b.multi ? " · CHỌN ĐƯỢC NHIỀU" : ""}</span>
          <h3>{b.label}</h3>
          <Answer b={b} o={o} onEnter={() => go(i + 1)} />
        </div>
        {o.err && <p className="ax-err" role="alert">{o.err}</p>}
        <div className="ax-actions">
          <button type="button" className="ax-ghost" onClick={() => go(i - 1)} disabled={i === 0}>← Lùi</button>
          {i < n - 1 ? <button type="button" className="ax-go" onClick={() => go(i + 1)}>Tiếp →</button> : <button type="button" className="ax-go" onClick={send}>{cta} →</button>}
          {i < n - 1 && <button type="button" className="ax-ghost" onClick={send}>Gửi phiếu ngay</button>}
        </div>
      </div>
      <aside className="tk-paper" aria-label="Phiếu đặt đang điền">
        <header><b>PHIẾU XƯỞNG</b><span>iKova</span></header>
        <h4>{title}</h4>
        <dl>
          {o.lines.length === 0 && <div className="tk-empty">Chọn đến đâu, phiếu in đến đó.</div>}
          {o.lines.map((l) => <div key={l.key + l.value}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
        </dl>
        <footer>{NOTE}</footer>
      </aside>
    </div>
  );
}

/* ===== 3. WEBSITE / APP — trò chuyện ===== */
export function Chat({ o, title, cta }: P) {
  const [i, setI] = useState(0);
  const n = o.beats.length;
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [i]);
  if (o.done) return <Done o={o} />;
  const b = i < n ? o.beats[i] : null;
  const go = (x: number) => { moved.current = true; setI(x); };
  const send = () => { if (!o.submit()) go(o.beats.findIndex((x) => x.key === firstEmpty(o))); };
  const skip = b && !o.show(b.key) && b.kind !== "qty";
  return (
    <div className="ch">
      <div className="ch-top"><i aria-hidden="true" /><b>Soạn đơn: {title}</b><span>{Math.min(i, n)} / {n} câu</span></div>
      <div className="ch-log" ref={box} aria-live="polite">
        {o.beats.slice(0, Math.min(i + 1, n)).map((x, k) => (
          <Fragment key={x.key}>
            <p className="ch-q">{x.label}?{x.kind === "choice" && x.multi && <small> Chọn được nhiều.</small>}</p>
            {k < i && <button type="button" className="ch-a" onClick={() => go(k)} title="Bấm để sửa">{o.show(x.key) || (x.kind === "qty" ? "1" : "(bỏ qua)")}</button>}
          </Fragment>
        ))}
        {!b && <p className="ch-q">Đủ rồi. Xem lại câu trả lời phía trên, bấm vào câu nào muốn sửa, rồi gửi đơn.</p>}
      </div>
      {o.err && <p className="ax-err" role="alert">{o.err}</p>}
      <div className="ch-bar">
        {b ? (
          <>
            <div className="ch-input" key={b.key}><Answer b={b} o={o} onEnter={() => go(i + 1)} auto={moved.current} /></div>
            <button type="button" className="ax-go" onClick={() => go(i + 1)}>{skip ? "Bỏ qua" : "Trả lời"} ↵</button>
          </>
        ) : <button type="button" className="ax-go" onClick={send}>{cta} →</button>}
      </div>
      <p className="ch-note">{NOTE} Đây là khung hỏi theo mẫu sẵn, không phải Agent trả lời trực tiếp.</p>
    </div>
  );
}

/* ===== 4. QUẢNG CÁO / KHÔNG GIAN — bảng dự án ===== */
export function Console({ o, cta }: P) {
  if (o.done) return <Done o={o} />;
  const total = o.beats.length;
  return (
    <div className="cs">
      <div className="cs-mods">
        {o.beats.map((b, i) => (
          <section key={b.key} className={`cs-mod${b.kind === "choice" || (b.kind === "text" && b.long) ? " wide" : ""}${o.show(b.key) ? " set" : ""}`}>
            <header><span>K{String(i + 1).padStart(2, "0")}</span><h3>{b.label}</h3><i aria-hidden="true" /></header>
            <Answer b={b} o={o} />
          </section>
        ))}
      </div>
      <aside className="cs-log">
        <span className="mono-label">DỰ ÁN ĐANG LẬP · {o.lines.length}/{total}</span>
        <div className="cs-meter" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={o.lines.length}><b style={{ width: `${(o.lines.length / total) * 100}%` }} /></div>
        <pre>{o.text}</pre>
        {o.err && <p className="ax-err" role="alert">{o.err}</p>}
        <button type="button" className="ax-go" onClick={() => o.submit()}>{cta} →</button>
        <small>{NOTE}</small>
      </aside>
    </div>
  );
}
