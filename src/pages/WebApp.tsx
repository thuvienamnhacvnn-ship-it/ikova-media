import { useEffect, useRef, useState } from "react";
import PageFrame from "../components/PageFrame";
import Modal from "../components/Modal";
import { ASSETS } from "../lib/assets";
import { FLOW_SAMPLE, WA_FILTERS, WA_PROJECTS, WA_SKILLS, type WaFilter, type WaProject } from "../content/webapp";
import "./webapp.css";

const sv = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const IconUR = () => (<svg {...sv}><path d="M7 17 17 7M8.5 7H17v8.5" /></svg>);
const IconLock = () => (<svg {...sv}><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></svg>);
const IconPlay = () => (<svg {...sv}><circle cx="12" cy="12" r="8.5" /><path d="m10.5 8.5 5 3.5-5 3.5z" /></svg>);
const IconHome = () => (<svg {...sv}><path d="m4 11 8-6.5 8 6.5V20H4z" /></svg>);
const IconCal = () => (<svg {...sv}><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" /><path d="M8 3.5v4M16 3.5v4M4 10h16" /></svg>);
const IconUser = () => (<svg {...sv}><circle cx="12" cy="8.5" r="3.6" /><path d="M5 20c.8-4 3.6-5.6 7-5.6s6.2 1.6 7 5.6" /></svg>);
const IconBot = () => (<svg {...sv}><path d="M12 3c.5 3.8 2.2 5.5 6 6-3.8.5-5.5 2.2-6 6-.5-3.8-2.2-5.5-6-6 3.8-.5 5.5-2.2 6-6Z" /></svg>);
const IconMenu = () => (<svg {...sv}><path d="M4 8h16M4 16h16" /></svg>);
const IconChev = ({ d }: { d: "l" | "r" }) => (<svg {...sv}><path d={d === "l" ? "m14.5 6-6 6 6 6" : "m9.5 6 6 6-6 6"} /></svg>);
const I = (n: number) => ({ "--i": n }) as React.CSSProperties;

/** Ảnh có khung dự phòng: thiếu file thì ẩn <img>. */
function Img({ src, alt, w, h, cls }: { src: string; alt: string; w: number; h: number; cls?: string }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return <img className={cls} src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" onError={() => setBad(true)} />;
}

/* ================= MOCKUPS (HTML/CSS, đo bằng cqw) ================= */
function Chrome({ url }: { url: string }) {
  return (
    <div className="wm-bar" aria-hidden="true">
      <i style={{ background: "#d9776a" }} /><i style={{ background: "#d9b24f" }} /><i style={{ background: "#58b27a" }} />
      <span className="wm-url"><IconLock />{url}</span>
    </div>
  );
}

function SoraMock() {
  return (
    <div className="wm wm-sora" aria-hidden="true">
      <Chrome url="soradining.com" />
      <div className="wm-page">
        <Img src={ASSETS.webSora} alt="" w={1280} h={640} cls="wm-bg" />
        <div className="wm-sora-nav">
          <span className="wm-sora-logo">SORA<br />DINING</span>
          <span className="wm-sora-links"><b>Home</b><span>Menu</span><span>Chef</span><span>Reservations</span><span className="wm-btn-g">Book a Table</span></span>
        </div>
        <div className="wm-sora-hero">
          <small>— CONTEMPORARY JAPANESE CUISINE</small>
          <h4>A Seasonal<br />Dining Experience.</h4>
          <p>A modern expression of Japanese cuisine, shaped by nature, season and craft.</p>
          <span className="wm-sora-btns"><span className="wm-btn-c">View Menu ↗</span><span className="wm-btn-o">Reserve a Table</span></span>
        </div>
      </div>
    </div>
  );
}

function MaisonMock() {
  return (
    <div className="wm wm-maison" aria-hidden="true">
      <Chrome url="maisonstudio.co" />
      <div className="wm-page">
        <div className="wm-mz-copy">
          <small>MAISON STUDIO</small>
          <h4>Spaces that<br />live with people.</h4>
          <p>Architecture and interior design for a more human way of living.</p>
          <i />
        </div>
        <div className="wm-mz-img"><Img src={ASSETS.webMaison} alt="" w={900} h={560} /></div>
        <span className="wm-mz-nav"><span>Projects</span><span>Studio</span><span>Journal</span><span>Contact</span></span>
      </div>
    </div>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function FlowMock({ interactive = false }: { interactive?: boolean }) {
  const [sel, setSel] = useState(23);
  const month = Array.from({ length: 31 }, (_, i) => i + 1);
  const cells: (number | null)[] = interactive ? [null, null, ...month] : [20, 21, 22, 23, 24, 25, 26]; // 1/1/2025 là thứ Tư
  const appts = [FLOW_SAMPLE[sel % 4], FLOW_SAMPLE[(sel + 1) % 4]];
  return (
    <div className={`wm wm-flow${interactive ? " is-int" : ""}`} aria-hidden={interactive ? undefined : true}>
      <Chrome url="flowworkspace.ai" />
      <div className="wm-fl-app">
        <aside className="wm-fl-side">
          <b><IconBot />Flow</b>
          <span className="on"><IconHome />Home</span><span><IconCal />Appointments</span><span><IconUser />Clients</span><span><IconBot />AI Assistant</span>
        </aside>
        <div className="wm-fl-main">
          <h4>Your AI<br />appointment partner.</h4>
          <p>Plan, schedule and manage appointments with an AI agent that understands your business.</p>
          <span className="wm-btn-g">Create Appointment ↗</span>
        </div>
        <div className="wm-fl-cal">
          <div className="wm-fl-calh"><b>Jan 2025</b><span><IconChev d="l" /><IconChev d="r" /></span></div>
          <div className="wm-fl-grid">
            {DAYS.map((d) => <small key={d}>{d}</small>)}
            {cells.map((d, i) => d === null ? <span key={"b" + i} /> : interactive
              ? <button key={d} className={sel === d ? "on" : ""} aria-pressed={sel === d} onClick={() => setSel(d)} aria-label={`January ${d}, 2025`}>{d}</button>
              : <span key={d} className={d === 23 ? "on" : ""}>{d}</span>)}
          </div>
        </div>
        <div className="wm-fl-up">
          <b>Upcoming <span>···</span></b>
          {(interactive ? appts : FLOW_SAMPLE.slice(0, 2)).map((a) => (
            <div key={a.title} className="wm-fl-item"><i /><span><em>{a.title}</em><small>{a.time}</small></span></div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Mock({ id, interactive }: { id: WaProject["id"]; interactive?: boolean }) {
  return id === "sora" ? <SoraMock /> : id === "maison" ? <MaisonMock /> : <FlowMock interactive={interactive} />;
}

/* ================= HERO devices ================= */
function Devices() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, tx = 0, ty = 0;
    const apply = () => { raf = 0; el.style.setProperty("--tx", tx.toFixed(3)); el.style.setProperty("--ty", ty.toFixed(3)); };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(apply); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="wa-dev" ref={box} role="img" aria-label="Concept: a website in a browser window and the same site on a phone">
            <div className="wa-browser wm" aria-hidden="true">
        <Chrome url="ikova.studio" />
        <div className="wm-page wa-b-page">
          <div className="wa-b-ribbon"><Img src={ASSETS.webGlass} alt="" w={1200} h={800} /></div>
          <div className="wa-b-nav">
            <img src={ASSETS.logo} alt="" width={120} height={48} />
            <span><span>Product</span><span>Agents</span><span>Solutions</span><span>Resources</span><span className="wm-btn-o">Get Started</span></span>
          </div>
          <div className="wa-b-copy">
            <small>AI CREATIVE AGENTS</small>
            <h4>Creative<br />experiences<br />that think.</h4>
            <p>A new generation of digital experiences powered by autonomous AI agents.</p>
            <span className="wa-b-btns"><span className="wm-btn-g">Start a Project ↗</span><span className="wa-b-demo"><IconPlay />Watch Demo</span></span>
          </div>
        </div>
      </div>
      <div className="wa-phone wm" aria-hidden="true">
        <div className="wa-ph-screen">
          <div className="wa-ph-top"><b>9:41</b><i /></div>
          <div className="wa-ph-nav"><img src={ASSETS.logo} alt="" width={90} height={36} /><IconMenu /></div>
          <div className="wa-ph-ribbon"><Img src={ASSETS.webGlass} alt="" w={600} h={400} /></div>
          <h4>Creative<br />experiences<br />that think.</h4>
          <span className="wa-ph-go"><IconUR /></span>
        </div>
      </div>
    </div>
  );
}

/* ================= PAGE ================= */
export default function WebApp() {
  const [filter, setFilter] = useState<WaFilter>("all");
  const [open, setOpen] = useState<WaProject | null>(null);
  const shown = WA_PROJECTS.filter((p) => filter === "all" || p.kind === filter);

  return (
    <PageFrame id="webapp" seed={5}>
      <div className="wa">
        <section className="wa-hero" aria-label="Web App">
          <div className="wa-copy">
            <h1 className="rv serif-h wa-h1" data-page-title tabIndex={-1} style={I(0)}>Beyond the<br /><em>screen.</em></h1>
            <p className="rv wa-sub" style={I(1)}>Digital experiences with a mind of their own.</p>
            <button className="rv pill wa-cta" style={I(2)} onClick={() => document.getElementById("wa-collection")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
              EXPLORE THE COLLECTION <span className="wa-ic" aria-hidden="true"><IconUR /></span>
            </button>
          </div>
          <div className="rv wa-stage" style={I(2)}><Devices /></div>
        </section>

        <section className="wa-coll" id="wa-collection" aria-label="Collection">
          <div className="wa-head">
            <h2 className="rv serif-h wa-h2" style={I(4)}>Interfaces with character.</h2>
            <span className="wa-bar" aria-hidden="true" />
            <div className="rv wa-filters" role="group" aria-label="Filter projects" style={I(4)}>
              {WA_FILTERS.map((f) => <button key={f.id} className="pill wa-f" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>)}
            </div>
            <span className="wa-line" aria-hidden="true" />
          </div>
          <p className="sr-only" role="status">Showing {shown.length} of {WA_PROJECTS.length} projects</p>

          <div className="wa-grid rv" data-f={filter} style={I(5)}>
            {shown.map((p, idx) => (
              <article key={`${filter}-${p.id}`} className={`wa-card wa-card-${p.id}`} style={{ "--k": idx } as React.CSSProperties}>
                <header className="wa-card-h">
                  <h3>{p.name}</h3>
                  <span className="wa-chip">{p.tag}</span>
                  <span className="wa-go" aria-hidden="true"><IconUR /></span>
                </header>
                <div className="wa-mockwrap"><Mock id={p.id} /></div>
                <button className="wa-open" onClick={() => setOpen(p)} aria-label={`Open ${p.name} project details`} />
              </article>
            ))}
          </div>
        </section>

        <footer className="rv wa-skills" style={I(6)}>
          <span className="wa-slash" aria-hidden="true">////</span>
          <ul>{WA_SKILLS.map((s) => <li key={s}>{s}</li>)}</ul>
          <span className="wa-rule" aria-hidden="true" />
          <span className="wa-plus" aria-hidden="true" />
        </footer>
      </div>

      <Modal open={!!open} onClose={() => setOpen(null)} label={open ? `${open.name} details` : "Details"} className="wa-modal">
        {open && (
          <div className="wa-md">
            <div className="wa-md-head">
              <h2 className="serif-h">{open.name}</h2><span className="wa-chip">{open.tag}</span>
            </div>
            <div className="wa-md-prev"><Mock id={open.id} interactive /></div>
            <p className="wa-md-lead">{open.intro}</p>
            <div className="wa-md-cols">
              <div><h3 className="mono-label">GOAL</h3><p>{open.goal}</p></div>
              <div><h3 className="mono-label">FEATURES</h3><ul>{open.features.map((f) => <li key={f}>{f}</li>)}</ul></div>
              <div><h3 className="mono-label">WHERE IT GOES NEXT</h3><ul>{open.roadmap.map((f) => <li key={f}>{f}</li>)}</ul></div>
            </div>
            <p className="wa-md-note">Concept. {open.id === "flow" ? "Sample interface with sample appointments, not real data." : "Sample website made for this showcase."}</p>
          </div>
        )}
      </Modal>
    </PageFrame>
  );
}
