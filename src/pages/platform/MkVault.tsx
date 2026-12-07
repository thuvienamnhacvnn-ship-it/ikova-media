import { useCallback, useEffect, useRef, useState } from "react";
import sealed from "../../content/marketingVault.json";
import { PROCESS_PUBLIC } from "./mkData";

/** Két quy trình: nội dung đầy đủ được mã hoá AES-256-GCM, chỉ giải mã trên máy khách khi nhập đúng mật mã 6 số. */
interface Step { n: number; t: string; d: string; inputs: string[]; checks: string[]; out: string[] }
interface Chapter { c: number; name: string; screens: { id: string; name: string; what: string }[] }
interface Vault { intro: string; steps: Step[]; chapters: Chapter[]; rules: string[]; roadmap: { k: string; d: string }[] }

const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function decrypt(code: string): Promise<Vault | null> {
  try {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: unb64(sealed.salt), iterations: sealed.iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(sealed.iv) }, key, unb64(sealed.data));
    return JSON.parse(new TextDecoder().decode(plain)) as Vault;
  } catch { return null; }
}

function Dial({ v, set, i, onEnter, bad }: { v: number; set: (n: number) => void; i: number; onEnter: () => void; bad: boolean }) {
  const wrap = (n: number) => (n + 10) % 10;
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowUp") { e.preventDefault(); set(wrap(v + 1)); }
    else if (e.key === "ArrowDown") { e.preventDefault(); set(wrap(v - 1)); }
    else if (/^[0-9]$/.test(e.key)) { set(Number(e.key)); const next = (e.currentTarget.parentElement?.nextElementSibling as HTMLElement | null)?.querySelector<HTMLElement>("[role=spinbutton]"); next?.focus(); }
    else if (e.key === "Enter") onEnter();
  };
  return (
    <div className={`mkt-dial${bad ? " bad" : ""}`}>
      <button type="button" tabIndex={-1} aria-label={`Tăng chữ số ${i + 1}`} onClick={() => set(wrap(v + 1))}>▲</button>
      <div className="mkt-dial-win" role="spinbutton" tabIndex={0} aria-label={`Chữ số ${i + 1}`} aria-valuenow={v} aria-valuemin={0} aria-valuemax={9} onKeyDown={key}
        onWheel={(e) => { e.preventDefault(); set(wrap(v + (e.deltaY > 0 ? -1 : 1))); }}>
        <span>{wrap(v + 1)}</span><b>{v}</b><span>{wrap(v - 1)}</span>
      </div>
      <button type="button" tabIndex={-1} aria-label={`Giảm chữ số ${i + 1}`} onClick={() => set(wrap(v - 1))}>▼</button>
    </div>
  );
}

export default function MkVault() {
  const [d, setD] = useState<number[]>(Array(12).fill(0));
  const [vault, setVault] = useState<Vault | null>(null);
  const [bad, setBad] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const setDigit = (i: number) => (n: number) => { setBad(false); setWrong(false); setD((x) => x.map((q, k) => (k === i ? n : q))); };

  const tryOpen = useCallback(async () => {
    if (busy) return; setBusy(true);
    const v = await decrypt(d.join(""));
    setBusy(false);
    if (v) { setVault(v); setBad(false); setWrong(false); requestAnimationFrame(() => box.current?.scrollIntoView({ block: "start", behavior: "smooth" })); }
    else { setBad(true); setWrong(true); window.setTimeout(() => setBad(false), 900); }
  }, [d, busy]);
  useEffect(() => { if (!vault) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") setVault(null); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [vault]);

  if (!vault) {
    return (
      <div className="mkt-vault" ref={box}>
        <div className="mkt-door" aria-hidden="true">
          <svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="104" /><circle cx="110" cy="110" r="84" /><circle cx="110" cy="110" r="22" />
            {Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return <line key={k} x1={110 + Math.cos(a) * 84} y1={110 + Math.sin(a) * 84} x2={110 + Math.cos(a) * 98} y2={110 + Math.sin(a) * 98} />; })}
            {Array.from({ length: 4 }, (_, k) => { const a = (k / 4) * Math.PI * 2 + 0.78; return <line key={`s${k}`} className="sp" x1={110 + Math.cos(a) * 22} y1={110 + Math.sin(a) * 22} x2={110 + Math.cos(a) * 84} y2={110 + Math.sin(a) * 84} />; })}
          </svg>
          <i />
        </div>
        <div className="mkt-lock">
          <span className="mkt-tag">Két quy trình</span>
          <h3>Quy trình khảo sát &amp; chiến lược đầy đủ</h3>
          <p>Từng bước phải mở gì, phải kiểm gì, giao ra gì; hai mươi bốn màn của bản khảo sát; luật nguồn và lộ trình 30 · 60 · 90 ngày. Nhập mật mã 12 số do iKova cấp để xem và dùng.</p>
          <div className="mkt-dials" role="group" aria-label="Mật mã 12 chữ số">
            {d.map((n, i) => <Dial key={i} v={n} i={i} set={setDigit(i)} onEnter={tryOpen} bad={bad} />)}
          </div>
          <div className="mkt-lock-row">
            <button type="button" className="ax-go" onClick={tryOpen} disabled={busy}>{busy ? "Đang mở…" : "Mở két"}</button>
            <span className={`mkt-msg${wrong ? " on" : ""}`} role="status">{wrong ? "Mật mã chưa đúng, thử lại." : "Chưa có mật mã? Nhắn iKova để được cấp."}</span>
          </div>
        </div>
        <ol className="mkt-teaser" aria-label="Chín bước của quy trình">
          {PROCESS_PUBLIC.map((p) => (<li key={p.n}><i>{p.n}</i><div><b>{p.t}</b><small>{p.d}</small></div></li>))}
        </ol>
      </div>
    );
  }

  const s = vault.steps[step];
  return (
    <div className="mkt-vault open" ref={box}>
      <header className="mkt-open-head">
        <div><span className="mkt-tag">Két đã mở</span><h3>Quy trình khảo sát &amp; chiến lược</h3><p>{vault.intro}</p></div>
        <button type="button" className="ax-ghost" onClick={() => setVault(null)}>Khoá lại (Esc)</button>
      </header>
      <div className="mkt-steps">
        <ol className="mkt-step-rail">
          {vault.steps.map((x, n) => (<li key={x.n}><button type="button" className={n === step ? "on" : n < step ? "past" : ""} onClick={() => setStep(n)}><i>{x.n}</i><b>{x.t}</b></button></li>))}
        </ol>
        <article className="mkt-step-body" key={s.n}>
          <span className="mkt-tag">Bước {s.n} / {vault.steps.length}</span>
          <h4>{s.t}</h4>
          <p className="lead">{s.d}</p>
          <div className="mkt-3">
            <section><h5>Mở và lấy</h5><ul>{s.inputs.map((x) => <li key={x}>{x}</li>)}</ul></section>
            <section><h5>Phải kiểm</h5><ul>{s.checks.map((x) => <li key={x}>{x}</li>)}</ul></section>
            <section><h5>Giao ra</h5><ul>{s.out.map((x) => <li key={x}>{x}</li>)}</ul></section>
          </div>
          <div className="mkt-pager"><button type="button" onClick={() => setStep((step + vault.steps.length - 1) % vault.steps.length)} aria-label="Bước trước">←</button><button type="button" onClick={() => setStep((step + 1) % vault.steps.length)} aria-label="Bước sau">→</button></div>
        </article>
      </div>
      <h4 className="mkt-sub">Bản khảo sát: tám chương, hai mươi bốn màn</h4>
      <div className="mkt-chapters">
        {vault.chapters.map((c) => (
          <section key={c.c}><h5><i>{c.c}</i>{c.name}</h5><ul>{c.screens.map((m) => <li key={m.id}><b>{m.name}</b><small>{m.what}</small></li>)}</ul></section>
        ))}
      </div>
      <div className="mkt-2">
        <section><h4 className="mkt-sub">Luật nguồn</h4><ol className="mkt-rules">{vault.rules.map((r) => <li key={r}>{r}</li>)}</ol></section>
        <section><h4 className="mkt-sub">Lộ trình</h4><div className="mkt-road">{vault.roadmap.map((r) => <div key={r.k}><b>{r.k}</b><p>{r.d}</p></div>)}</div></section>
      </div>
    </div>
  );
}
