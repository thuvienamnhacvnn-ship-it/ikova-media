import { useCallback, useMemo, useState, type CSSProperties } from "react";
import PageFrame from "../components/PageFrame";
import Modal from "../components/Modal";
import { ASSETS } from "../lib/assets";
import { CONCEPT_NOTE, MATERIALS, PROJECTS, type MatId, type Project } from "../content/design";
import "./design.css";

const rv = (n: number): CSSProperties => ({ ["--i" as string]: n });
const vars = (o: Record<string, string | number>): CSSProperties => o as CSSProperties;

/** Ảnh có dự phòng: thử .jpg rồi .png; thiếu hẳn thì ẩn (khung gradient phía sau vẫn đứng). */
function Pic({ src, className = "", style }: { src: string; className?: string; style?: CSSProperties }) {
  const [cur, setCur] = useState(src);
  const [dead, setDead] = useState(false);
  if (dead) return null;
  return (
    <img
      className={className}
      style={style}
      src={cur}
      alt=""
      draggable={false}
      onError={() => {
        if (cur.endsWith(".jpg")) setCur(cur.replace(/\.jpg$/, ".png"));
        else setDead(true);
      }}
    />
  );
}

const PROJECT_IMG: Record<Project["id"], string> = {
  quiet: ASSETS.spaceQuiet,
  sora: ASSETS.spaceSora,
  signage: ASSETS.spaceSignage,
};

function Arrow({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M4 12 12 4M5.5 4H12v6.5" />
    </svg>
  );
}

/** Sơ đồ mặt bằng nét mảnh — vẽ bằng SVG, bàn/ghế/cây sinh bằng code. */
function Plan() {
  const tables = useMemo(
    () => [[118, 38], [150, 38], [118, 62], [150, 62], [262, 112], [296, 112], [262, 140], [296, 140], [96, 112], [96, 140]],
    [],
  );
  return (
    <svg className="ds-plan" viewBox="0 0 380 200" role="img" aria-label="Floor plan sketch: reception, curved desk and dining room, scale 10 metres, north up">
      <g fill="none" stroke="rgba(231,230,220,.55)" strokeLinejoin="miter">
        {/* tường ngoài: nét đôi */}
        <path d="M12 14H172V6H352V158H196V186H12Z" strokeWidth="3.2" stroke="rgba(231,230,220,.5)" />
        <path d="M12 14H172V6H352V158H196V186H12Z" strokeWidth="1.2" stroke="#0a110e" />
        {/* tường trong */}
        <path d="M196 158V104H232M232 104V78H300" strokeWidth=".9" />
        <path d="M172 6V60M60 14V40" strokeWidth=".9" />
        {/* cửa sổ kính phía bắc */}
        <path d="M180 10H348" strokeWidth=".8" strokeDasharray="10 3" stroke="rgba(149,182,162,.7)" />
        {/* quầy lễ tân cong */}
        <path d="M44 150C34 112 98 120 90 84S118 22 150 20" strokeWidth="1.2" stroke="rgba(149,182,162,.95)" />
        <path d="M52 154C42 120 106 126 98 88S126 30 156 28" strokeWidth=".7" stroke="rgba(149,182,162,.55)" />
        <rect x="62" y="96" width="26" height="7" strokeWidth=".9" transform="rotate(-24 75 100)" />
        {/* quầy bar */}
        <rect x="244" y="22" width="92" height="10" strokeWidth="1" />
        <path d="M250 38H330" strokeWidth=".6" strokeDasharray="2 3" />
      </g>
      {/* bàn + ghế */}
      <g fill="none" stroke="rgba(149,182,162,.85)" strokeWidth=".9">
        {tables.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r="7.5" />
            {[0, 90, 180, 270].map((a) => (
              <circle key={a} r="2.3" cx={Math.round(Math.cos((a * Math.PI) / 180) * 12.5)} cy={Math.round(Math.sin((a * Math.PI) / 180) * 12.5)} />
            ))}
          </g>
        ))}
      </g>
      {/* cây */}
      <g fill="none" stroke="rgba(149,182,162,.9)" strokeWidth=".8">
        {[[34, 36], [214, 176], [338, 170], [186, 90]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r="10" />
            <path d="M-8 0 8 0M0-8 0 8M-6-6 6 6M-6 6 6-6" strokeWidth=".6" />
          </g>
        ))}
      </g>
      {/* thước 10 m */}
      <g stroke="rgba(231,230,220,.75)" strokeWidth=".9" fill="rgba(231,230,220,.7)" fontFamily="var(--mono)" fontSize="7.5">
        <path d="M30 192H130M30 188V196M50 189.5V194.5M80 189.5V194.5M130 188V196" fill="none" />
        <text x="26" y="199" stroke="none">0</text>
        <text x="47" y="199" stroke="none">2</text>
        <text x="77" y="199" stroke="none">5</text>
        <text x="124" y="199" stroke="none">10 m</text>
      </g>
      {/* la bàn N */}
      <g transform="translate(350 186)" stroke="rgba(231,230,220,.8)" fill="none" strokeWidth=".9">
        <circle r="9" />
        <path d="M0-14 3-6 0-8 -3-6Z" fill="rgba(231,230,220,.85)" strokeWidth=".5" />
        <text x="-3" y="-17" fill="rgba(231,230,220,.9)" stroke="none" fontFamily="var(--mono)" fontSize="8">N</text>
      </g>
    </svg>
  );
}

type ModalState = { kind: "lab" } | { kind: "project"; id: Project["id"] } | null;

export default function DesignBuild() {
  const [mat, setMat] = useState<MatId>("stone");
  const [modal, setModal] = useState<ModalState>(null);
  const close = useCallback(() => setModal(null), []);
  const m = MATERIALS.find((x) => x.id === mat)!;
  const project = modal?.kind === "project" ? PROJECTS.find((p) => p.id === modal.id)! : null;

  return (
    <PageFrame id="design" seed={3}>
      <div className="ds" data-mat={mat}>
        <aside className="ds-side">
          <p className="mono-label ds-eye rv" style={rv(0)}><b>iKOVA</b> / SPATIAL FUTURES</p>
          <h1 data-page-title tabIndex={-1} className="serif-h ds-h1 rv" style={rv(1)}>
            Ideas.<br />In real<br /><em>dimensions.</em>
          </h1>
          <p className="ds-sub rv" style={rv(2)}>We shape spaces. <b>Spaces shape experiences.</b></p>
          <button type="button" className="ds-cta rv" style={rv(3)} onClick={() => setModal({ kind: "lab" })} aria-haspopup="dialog">
            ENTER THE SPATIAL LAB <Arrow />
          </button>

          <div className="ds-port rv" style={rv(4)}>
            <span className="ds-num serif-h">04</span>
            <span className="ds-port-t mono-label">DESIGN &amp; BUILD<br />SPATIAL PORTFOLIO</span>
          </div>
          <div className="ds-plan-w rv" style={rv(5)}><Plan /></div>

          <div className="ds-mats rv" style={rv(6)}>
            <span className="ds-mats-l mono-label">MATERIALS</span>
            <div className="ds-mats-g" role="group" aria-label="Materials">
              {MATERIALS.map((x) => (
                <button key={x.id} type="button" className="ds-mat" aria-pressed={mat === x.id} onClick={() => setMat(x.id)}>
                  <span className={`ds-sw sw-${x.id}`} aria-hidden="true" />
                  <span className="ds-mat-t">{x.label}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="ds-stage rv" style={rv(1)} aria-label="Spatial panorama">
          <div className="ds-read rv" style={rv(3)} aria-live="polite">
            <div className="ds-read-in" key={mat}>
              <p className="mono-label ds-read-k">{m.label} / {m.name}</p>
              <p className="ds-read-p">{m.line}</p>
              <p className="ds-read-u">Used in: {m.use}</p>
            </div>
          </div>
          <div className="fit" style={vars({ "--ar": 1.7777, "--fx": 0.66 })}>
            <Pic src={ASSETS.spaceHero} className="ds-img" />
            <span className="ds-tone t-stone" aria-hidden="true" />
            <span className="ds-tone t-timber" aria-hidden="true" />
            <span className="ds-tone t-metal" aria-hidden="true" />
            <span className="ds-tone t-light" aria-hidden="true" />
            <img className="ds-wall-logo" src={ASSETS.logo} alt="" draggable={false} />
          </div>

          <div className="ds-strip" role="group" aria-label="Featured concept projects">
            <p className="ds-concept mono-label">{CONCEPT_NOTE}</p>
            {PROJECTS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className={`ds-card c-${p.id} rv`}
                style={rv(4 + i)}
                onClick={() => setModal({ kind: "project", id: p.id })}
                aria-haspopup="dialog"
                aria-label={`${p.title}, ${p.sub}. Open concept details`}
              >
                <span className="ds-thumb">
                  <Pic src={PROJECT_IMG[p.id]} className="ds-img" />
                  {p.id === "signage" && <img className="ds-thumb-logo" src={ASSETS.logo} alt="" draggable={false} />}
                </span>
                <span className="ds-card-b">
                  <span className="ds-card-g mono-label">{p.group}</span>
                  <span className="ds-card-t">{p.title}</span>
                  <span className="ds-card-s">{p.sub}</span>
                  <span className="ds-card-go" aria-hidden="true"><Arrow /></span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <Modal open={!!modal} onClose={close} label={project ? `${project.title} concept` : "Spatial lab"} className="ds-modal">
        {modal?.kind === "lab" && (
          <div className="ds-lab">
            <p className="mono-label">04 / SPATIAL LAB</p>
            <h2 className="serif-h ds-m-h">Ideas. In real dimensions.</h2>
            <p className="ds-m-p">Three concept rooms and one material palette. Pick a project to see its concept, materials, gallery and lighting direction.</p>
            <div className="ds-lab-mats">
              {MATERIALS.map((x) => (
                <div key={x.id} className="ds-lab-m">
                  <span className={`ds-sw sw-${x.id}`} aria-hidden="true" />
                  <div><b className="mono-label">{x.label}</b><p>{x.name}</p><small>{x.use}</small></div>
                </div>
              ))}
            </div>
            <div className="ds-lab-p">
              {PROJECTS.map((p) => (
                <button key={p.id} type="button" className="pill" onClick={() => setModal({ kind: "project", id: p.id })}>
                  {p.title} <Arrow size={13} />
                </button>
              ))}
            </div>
            <p className="ds-note">{CONCEPT_NOTE}</p>
          </div>
        )}
        {project && (
          <div className="ds-m">
            <div className="ds-m-art">
              <div className="ds-m-main">
                <Pic src={PROJECT_IMG[project.id]} className="ds-img" />
                {project.id === "signage" && <img className="ds-thumb-logo" src={ASSETS.logo} alt="" draggable={false} />}
              </div>
              <div className="ds-m-crops">
                <div><Pic src={PROJECT_IMG[project.id]} className="ds-img ds-zoom" style={{ transformOrigin: "20% 70%" }} /></div>
                <div><Pic src={PROJECT_IMG[project.id]} className="ds-img ds-zoom" style={{ transformOrigin: "85% 25%" }} /></div>
              </div>
            </div>
            <div className="ds-m-body">
              <p className="mono-label ds-m-g">{project.group}</p>
              <h2 className="serif-h ds-m-h">{project.title}</h2>
              <p className="ds-m-sub">{project.sub}</p>
              {project.concept.map((t) => <p key={t} className="ds-m-p">{t}</p>)}
              <table className="ds-tab">
                <caption className="mono-label">MATERIAL SCHEDULE</caption>
                <tbody>
                  {project.materials.map((r) => (
                    <tr key={r.m}><th scope="row">{r.m}</th><td>{r.spec}</td></tr>
                  ))}
                </tbody>
              </table>
              <p className="mono-label ds-m-lk">LIGHTING DIRECTION</p>
              <p className="ds-m-p">{project.lighting}</p>
              <p className="ds-note">{CONCEPT_NOTE}</p>
            </div>
          </div>
        )}
      </Modal>
    </PageFrame>
  );
}
