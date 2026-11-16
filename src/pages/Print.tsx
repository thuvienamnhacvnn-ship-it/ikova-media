import { useCallback, useState, type CSSProperties } from "react";
import PageFrame from "../components/PageFrame";
import Modal from "../components/Modal";
import { ASSETS } from "../lib/assets";
import { FINISHES, PRINT_GROUPS, PRINT_NOTE, type FinishId, type PrintGroup } from "../content/print";
import "./print.css";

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

/** Logo gốc đặt lên vật phẩm: 3 lớp (mực, ép kim, dập chìm) chuyển bằng opacity theo vật liệu. */
function Logo({ className }: { className: string }) {
  return (
    <span className={`pr-logo ${className}`} aria-hidden="true">
      <img className="lg lg-ink" src={ASSETS.logo} alt="" draggable={false} />
      <img className="lg lg-foil" src={ASSETS.logo} alt="" draggable={false} />
      <img className="lg lg-emb" src={ASSETS.logo} alt="" draggable={false} />
    </span>
  );
}

const TILE_IMG: Record<PrintGroup["id"], string> = {
  identity: ASSETS.printIdentity,
  editorial: ASSETS.printEditorial,
  menu: ASSETS.printMenu,
};

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M4 12 12 4M5.5 4H12v6.5" />
    </svg>
  );
}

export default function Print() {
  const [finish, setFinish] = useState<FinishId>("foil");
  const [open, setOpen] = useState<PrintGroup["id"] | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const fin = FINISHES.find((f) => f.id === finish)!;
  const group = PRINT_GROUPS.find((g) => g.id === open) ?? null;

  return (
    <PageFrame id="print" seed={2}>
      <div className="pr" data-finish={finish}>
        <section className="pr-hero" aria-labelledby="pr-title">
          <div className="pr-copy">
            <p className="mono-label pr-status rv" style={rv(0)}>
              <span>PAGE 04 / <b>PRINT</b></span>
              <span className="pr-status-bar" aria-hidden="true" />
              <span className="pr-st">MODULE: ATELIER</span>
              <span className="pr-st">RES: PRINT</span>
              <span className="pr-st">DPI: 600</span>
              <span className="pr-st">STATUS: READY</span>
            </p>
            <h1 id="pr-title" data-page-title tabIndex={-1} className="serif-h pr-h1 rv" style={rv(1)}>
              Make it <em>tangible.</em>
            </h1>
            <p className="pr-sub rv" style={rv(2)}>Ideas you can touch. Impressions that stay.</p>
            <span className="pr-rule rv" style={rv(3)} aria-hidden="true" />
            <div className="pr-read rv" style={rv(4)} aria-live="polite">
              <div className="pr-read-in" key={finish}>
                <p className="mono-label pr-read-k">FINISH / {fin.label}</p>
                <p className="pr-read-line">{fin.line}</p>
                <dl className="pr-specs">
                  {fin.specs.map((s) => (
                    <div key={s.k}><dt>{s.k}</dt><dd>{s.v}</dd></div>
                  ))}
                </dl>
                <p className="pr-note">Suggested specs. {PRINT_NOTE}</p>
              </div>
            </div>
          </div>

          <div className="pr-stage rv" style={rv(2)}>
            <div className="fit" style={vars({ "--ar": 1.7777, "--fx": 0.7 })}>
              <Pic src={ASSETS.printHero} className="pr-img" />
              <span className="pr-fx fx-grain" aria-hidden="true" />
              <span className="pr-fx fx-soft" aria-hidden="true" />
              <span className="pr-fx fx-foil" aria-hidden="true"><i /></span>
              <span className="pr-fx fx-emboss" aria-hidden="true" />
              <Logo className="lg-folder" />
              <Logo className="lg-card" />
              <Logo className="lg-book" />
              <span className="pr-onbook" aria-hidden="true">
                <b>PRINT</b><b>ATELIER</b><b>CATALOG</b>
              </span>
            </div>
          </div>
        </section>

        <section className="pr-tiles" aria-label="Sample sets">
          {PRINT_GROUPS.map((g, i) => (
            <button
              key={g.id}
              type="button"
              className={`pr-tile tile-${g.id} rv`}
              style={rv(5 + i)}
              onClick={() => setOpen(g.id)}
              aria-haspopup="dialog"
              aria-label={`${g.title}, ${g.tag}. Open details`}
            >
              <span className="pr-tile-head">
                <span className="pr-tile-t"><i>{g.index}</i>{g.title}</span>
                <span className="pr-chip">{g.tag}</span>
              </span>
              <span className="pr-tile-art">
                <span className="fit" style={vars({ "--ar": 1.3333 })}>
                  <Pic src={TILE_IMG[g.id]} className="pr-img" />
                  {g.id === "identity" && <Logo className="lg-ident" />}
                  {g.id === "editorial" && (
                    <span className="pr-ed" aria-hidden="true">
                      <b>OBJECT / 01</b>
                      <small>ARCHITECTURE<br />MATERIALS<br />ATMOSPHERE</small>
                      <u />
                    </span>
                  )}
                  {g.id === "menu" && (
                    <span className="pr-mn" aria-hidden="true">
                      <span className="pr-mn-cover"><b>SORA</b><small>RESTAURANT</small></span>
                      <span className="pr-mn-card">
                        <b>MENU</b>
                        <small>Seasonal<br />Course</small>
                        <small>Signature<br />Course</small>
                        <small>Chef&rsquo;s<br />Table</small>
                      </span>
                    </span>
                  )}
                </span>
                <span className="pr-tile-go" aria-hidden="true"><Arrow /></span>
              </span>
            </button>
          ))}
        </section>

        <section className="pr-mat rv" style={rv(8)} aria-label="Material">
          <p className="pr-mat-l">
            <b className="mono-label">MATERIAL</b>
            <span className="pr-mat-s mono-label">/ &nbsp;SELECT PRINT SURFACE</span>
            <span className="pr-mat-line" aria-hidden="true" />
          </p>
          <div className="pr-opts" role="group" aria-label="Print surface">
            {FINISHES.map((f) => (
              <button
                key={f.id}
                type="button"
                className="pr-opt"
                aria-pressed={finish === f.id}
                onClick={() => setFinish(f.id)}
              >
                <span className={`pr-sw sw-${f.id}`} aria-hidden="true" />
                <span className="pr-opt-t">{f.label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <Modal open={!!group} onClose={close} label={group ? `${group.title} details` : "Details"} className="pr-modal">
        {group && (
          <div className="pr-m">
            <div className="pr-m-art">
              <div className="pr-m-main">
                <Pic src={TILE_IMG[group.id]} className="pr-img" />
              </div>
              <div className="pr-m-crops">
                <div><Pic src={TILE_IMG[group.id]} className="pr-img pr-zoom" style={{ transformOrigin: "12% 20%" }} /></div>
                <div><Pic src={TILE_IMG[group.id]} className="pr-img pr-zoom" style={{ transformOrigin: "88% 80%" }} /></div>
              </div>
            </div>
            <div className="pr-m-body">
              <p className="mono-label">{group.index} / {group.tag}</p>
              <h2 className="serif-h pr-m-h">{group.title}</h2>
              <p className="pr-m-k">{group.kicker}</p>
              {group.body.map((p) => <p key={p} className="pr-m-p">{p}</p>)}
              <dl className="pr-specs pr-m-specs">
                {group.specs.map((s) => <div key={s.k}><dt>{s.k}</dt><dd>{s.v}</dd></div>)}
              </dl>
              <p className="pr-note">{PRINT_NOTE}</p>
            </div>
          </div>
        )}
      </Modal>
    </PageFrame>
  );
}
