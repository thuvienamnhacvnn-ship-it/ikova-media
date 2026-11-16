import { useState } from "react";
import PageFrame from "../components/PageFrame";
import Modal from "../components/Modal";
import { ASSETS } from "../lib/assets";
import { MK_CARDS, MK_FILTERS, MK_MODULES, MK_PROCESS, NEXUS_STEPS, type MkCard, type MkFilter } from "../content/marketing";
import "./marketing.css";

/* ---------- icons (SVG inline) ---------- */
const sv = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const IconTarget = () => (<svg {...sv}><circle cx="12" cy="12" r="7.5" /><circle cx="12" cy="12" r="2.2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" /></svg>);
const IconLayers = () => (<svg {...sv}><path d="M12 3 3.5 8 12 13l8.5-5L12 3Z" /><path d="m3.5 12 8.5 5 8.5-5M3.5 16l8.5 5 8.5-5" /></svg>);
const IconBars = () => (<svg {...sv}><path d="M5 20v-5M10 20v-8M15 20v-6M20 20V6M4 20h17" /><path d="m14 8 6-3" /></svg>);
const IconSpark = () => (<svg {...sv}><path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7Z" /><path d="M19 17.5v3M17.5 19h3" /></svg>);
const IconOrbit = () => (<svg {...sv}><path d="M20 12a8 8 0 1 1-2.6-5.9" /><path d="M20.5 3.5v4h-4" /></svg>);
const IconPulse = () => (<svg {...sv}><path d="M2.5 12h4l2.5-6 4 12 2.5-6h6" /></svg>);
const IconDoc = () => (<svg {...sv}><path d="M7 3.5h7l4 4V20.5H7z" /><path d="M14 3.5v4h4M9.5 12h5M9.5 15.5h5" /></svg>);
const IconPlay = () => (<svg {...sv}><path d="M8 5.5v13l11-6.5z" /></svg>);
const IconArrow = () => (<svg {...sv}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
const IconArrowUR = () => (<svg {...sv}><path d="M7 17 17 7M8.5 7H17v8.5" /></svg>);
const IconChevron = () => (<svg {...sv}><path d="m9 5 7 7-7 7" /></svg>);
const IconInsta = () => (<svg {...sv}><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /><circle cx="16.8" cy="7.2" r=".6" fill="currentColor" /></svg>);
const IconYT = () => (<svg {...sv}><rect x="3.5" y="5.5" width="17" height="13" rx="3.5" /><path d="m10.5 9.5 4 2.5-4 2.5z" /></svg>);
const IconTik = () => (<svg {...sv}><path d="M14 4v10.2a3.7 3.7 0 1 1-3.7-3.7" /><path d="M14 4c.4 2.4 1.8 3.8 4.2 4" /></svg>);

const MOD_ICONS = [IconTarget, IconLayers, IconBars];
const STEP_ICONS = [IconDoc, IconLayers, IconPlay];
const SOC = { instagram: IconInsta, youtube: IconYT, tiktok: IconTik };
const I = (n: number) => ({ "--i": n }) as React.CSSProperties;

/** Ảnh có khung gradient dự phòng: thiếu file thì ẩn <img>, khung vẫn đẹp. */
function Img({ src, alt, w, h }: { src: string; alt: string; w: number; h: number }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" onError={() => setBad(true)} />;
}

/** Form demo cho "BUILD MY SYSTEM": kiểm dữ liệu, không gửi đi đâu. */
function BriefForm({ onDone }: { onDone: () => void }) {
  const [v, setV] = useState({ name: "", email: "", goal: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [ok, setOk] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (v.name.trim().length < 2) er.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) er.email = "Please enter a valid email.";
    if (v.goal.trim().length < 10) er.goal = "Tell us a little more (at least 10 characters).";
    setErr(er);
    if (!Object.keys(er).length) setOk(true);
  };
  if (ok) return (
    <div className="mk-form-ok" role="status">
      <h2 className="serif-h">Brief received.</h2>
      <p>This is a demo form. Nothing was sent anywhere.</p>
      <button className="pill" onClick={onDone} data-autofocus>CLOSE</button>
    </div>
  );
  return (
    <form className="mk-form" onSubmit={submit} noValidate>
      <h2 className="serif-h">Build my system.</h2>
      <p className="mk-form-demo">Demo form. Nothing is sent anywhere.</p>
      {(["name", "email"] as const).map((k) => (
        <label key={k}>
          <span className="mono-label">{k === "name" ? "YOUR NAME" : "EMAIL"}</span>
          <input type={k === "email" ? "email" : "text"} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} aria-invalid={!!err[k]} aria-describedby={err[k] ? `e-${k}` : undefined} autoComplete={k} />
          {err[k] && <em id={`e-${k}`}>{err[k]}</em>}
        </label>
      ))}
      <label>
        <span className="mono-label">WHAT SHOULD THE SYSTEM DO?</span>
        <textarea rows={4} value={v.goal} onChange={(e) => setV({ ...v, goal: e.target.value })} aria-invalid={!!err.goal} aria-describedby={err.goal ? "e-goal" : undefined} />
        {err.goal && <em id="e-goal">{err.goal}</em>}
      </label>
      <button className="pill mk-submit" type="submit">SEND BRIEF</button>
    </form>
  );
}

export default function AutoMarketing() {
  const [filter, setFilter] = useState<MkFilter>("all");
  const [mod, setMod] = useState<number>(-1);
  const [step, setStep] = useState(0);
  const [proc, setProc] = useState(0);
  const [open, setOpen] = useState<MkCard | null>(null);
  const [brief, setBrief] = useState(false);
  const [coreBad, setCoreBad] = useState(false);

  const shown = MK_CARDS.filter((c) => filter === "all" || c.cats.includes(filter));
  const P = MK_PROCESS[proc];

  return (
    <PageFrame id="marketing" seed={3}>
      <div className="mk">
        {/* ============ HERO ============ */}
        <section className="mk-hero" aria-label="Auto Marketing">
          <div className="mk-copy">
            <p className="rv mk-tag mono-label" style={I(0)}><span aria-hidden="true">[</span> AUTO MARKETING <span aria-hidden="true">]</span></p>
            <h1 className="rv serif-h mk-h1" data-page-title tabIndex={-1} style={I(1)}>
              Think ahead.<br /><em>Move beyond.</em>
            </h1>
            <p className="rv mk-sub" style={I(2)}>An intelligent ecosystem for your next chapter.</p>
            <button className="rv pill mk-cta" style={I(3)} onClick={() => setBrief(true)}>
              BUILD MY SYSTEM <span className="mk-ic" aria-hidden="true"><IconArrowUR /></span>
            </button>
          </div>

          <div className="mk-stage rv" style={I(2)} data-active={mod}>
            <div className="mk-core">
                            {coreBad && <div className="mk-orb" aria-hidden="true" />}
              {!coreBad && <img className="mk-torus" src={ASSETS.coreTorus} alt="AI core: a dark ribbon form around a green sphere" width={900} height={820} decoding="async" onError={() => setCoreBad(true)} />}
            </div>

            <svg className="mk-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path className="l0" d="M44 50 C 52 50, 51 17, 58 17" />
              <path className="l1" d="M44 50 L 58 50" />
              <path className="l2" d="M44 50 C 52 50, 51 83, 58 83" />
            </svg>

            <ul className="mk-mods" role="list">
              {MK_MODULES.map((m, i) => {
                const Ic = MOD_ICONS[i];
                return (
                  <li key={m.id}>
                    <button
                      className={`mk-mod${mod === i ? " is-on" : ""}`}
                      onMouseEnter={() => setMod(i)} onMouseLeave={() => setMod(-1)}
                      onFocus={() => setMod(i)} onBlur={() => setMod(-1)}
                      aria-describedby={`mk-mod-d-${m.id}`}
                    >
                      <span className="mk-mod-ic"><Ic /></span>
                      <span className="mk-mod-t">
                        <b>{m.title}</b>
                        <small>{m.tags.join(" / ")}</small>
                      </span>
                      <span className="mk-mod-d" id={`mk-mod-d-${m.id}`}>{m.desc}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ============ INTELLIGENCE, IN MOTION ============ */}
        <section className="mk-row" aria-label="Products">
          <div className="mk-row-head">
            <h2 className="rv serif-h mk-h2" style={I(4)}>Intelligence, in motion.</h2>
            <div className="rv mk-filters" role="group" aria-label="Filter products" style={I(4)}>
              {MK_FILTERS.map((f) => (
                <button key={f.id} className="pill mk-f" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>
              ))}
            </div>
          </div>
          <p className="sr-only" role="status">Showing {shown.length} of {MK_CARDS.length}</p>

          <div className="mk-cards rv" style={I(5)}>
            {shown.map((c, idx) => (
              <article key={`${filter}-${c.id}`} className={`mk-card mk-card-${c.id}`} style={{ "--k": idx } as React.CSSProperties}>
                {c.id === "nexus" && <svg className="mk-waves" viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true">
                  {Array.from({ length: 12 }).map((_, k) => <path key={k} d={`M-10 ${210 - k * 14} C 80 ${150 - k * 12}, 150 ${250 - k * 10}, 260 ${150 - k * 6} S 380 ${80 - k * 3}, 420 ${60 - k * 3}`} />)}
                </svg>}
                <header className="mk-card-h">
                  <span className="mk-card-ic">{c.id === "nexus" ? <IconSpark /> : c.id === "orbit" ? <IconOrbit /> : <IconPulse />}</span>
                  <div className="mk-card-tt">
                    <h3>{c.title}</h3>
                    <p>{c.sub}</p>
                  </div>
                  <button className="mk-open" onClick={() => setOpen(c)} aria-label={`Open ${c.title} details`}><IconArrow /></button>
                </header>

                {c.id === "nexus" && (
                  <div className="mk-flow">
                    <div className="mk-steps" role="group" aria-label="Workflow">
                      {NEXUS_STEPS.map((s, i) => {
                        const Ic = STEP_ICONS[i];
                        return (
                          <span className="mk-step-wrap" key={s.id}>
                            <button className="mk-step" aria-pressed={step === i} onClick={() => setStep(i)}>
                              <Ic /><span>{s.label}</span>
                            </button>
                            {i < 2 && <span className="mk-step-arrow" aria-hidden="true"><IconArrow /></span>}
                          </span>
                        );
                      })}
                    </div>
                    <p className="mk-step-text" key={step} aria-live="polite">{NEXUS_STEPS[step].text}</p>
                  </div>
                )}

                {c.thumbs && (
                  <div className={`mk-thumbs mk-thumbs-${c.id}`}>
                    {c.thumbs.map((t, i) => {
                      const Soc = t.icon ? SOC[t.icon] : null;
                      return (
                        <figure key={i} className="mk-thumb">
                          <Img src={ASSETS.mk[t.img]} alt={t.caption ? `Sample visual: ${t.caption}` : "Sample campaign visual"} w={320} h={360} />
                          {Soc && <span className="mk-soc"><Soc /></span>}
                          {t.caption && <figcaption><span>{t.caption}</span><i aria-hidden="true" /></figcaption>}
                        </figure>
                      );
                    })}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* ============ PROCESS ============ */}
        <section className="mk-proc" aria-label="Process">
          <ol className="mk-proc-list rv" style={I(6)}>
            {MK_PROCESS.map((p, i) => (
              <li key={p.n}>
                <button className={`mk-pstep${proc === i ? " is-on" : ""}`} aria-pressed={proc === i} onClick={() => setProc(i)}>
                  <span className="mk-pbg" aria-hidden="true" />
                  <span className="mk-pn">{p.n}</span>
                  <span className="mk-pt"><b>{p.title}</b><small>{p.sub}</small></span>
                  <span className="mk-pc" aria-hidden="true"><IconChevron /></span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mk-pdetail glass rv" style={I(7)}>
            <div key={proc} className="mk-pd-in" aria-live="polite">
              <span className="mono-label">STEP {P.n} / 04</span>
              <p>{P.text}</p>
              <ul>{P.outputs.map((o) => <li key={o}>{o}</li>)}</ul>
            </div>
          </div>
        </section>
      </div>

      <Modal open={brief} onClose={() => setBrief(false)} label="Build my system" className="mk-modal mk-modal-form">
        <BriefForm onDone={() => setBrief(false)} />
      </Modal>

      <Modal open={!!open} onClose={() => setOpen(null)} label={open ? `${open.title} details` : "Details"} className="mk-modal">
        {open && (
          <div className="mk-md">
            <div className="mk-md-prev">
              <span className="mono-label">CONCEPT PREVIEW</span>
              {open.id === "nexus" ? (
                <div className="mk-md-flow">
                  {NEXUS_STEPS.map((s, i) => { const Ic = STEP_ICONS[i]; return (<span key={s.id} className="mk-md-step"><Ic /><b>{s.label}</b><small>{s.text}</small></span>); })}
                </div>
              ) : (
                <div className={`mk-thumbs mk-thumbs-${open.id}`}>
                  {open.thumbs?.map((t, i) => (
                    <figure key={i} className="mk-thumb"><Img src={ASSETS.mk[t.img]} alt={t.caption ?? "Sample campaign visual"} w={320} h={360} />{t.caption && <figcaption><span>{t.caption}</span><i aria-hidden="true" /></figcaption>}</figure>
                  ))}
                </div>
              )}
            </div>
            <div className="mk-md-body">
              <h2 className="serif-h">{open.title}</h2>
              <p className="mk-md-lead">{open.modal.intro}</p>
              <h3 className="mono-label">GOAL</h3><p>{open.modal.goal}</p>
              <h3 className="mono-label">FEATURES</h3><ul>{open.modal.features.map((f) => <li key={f}>{f}</li>)}</ul>
              <h3 className="mono-label">WHERE IT GOES NEXT</h3><ul>{open.modal.roadmap.map((f) => <li key={f}>{f}</li>)}</ul>
              <p className="mk-md-note">Concept. Product direction only, no live results are shown.</p>
            </div>
          </div>
        )}
      </Modal>
    </PageFrame>
  );
}
