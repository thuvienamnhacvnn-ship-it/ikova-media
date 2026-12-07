import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Modal from "../components/Modal";
import TechLabel from "../components/tech/TechLabel";
import { TraceFrame } from "../components/tech/TraceFrame";
import { motionStore } from "../lib/motionStore";
import { byPath, PORTALS } from "../lib/portals";
import { slug } from "../content/pools";
import { readOrders } from "../pages/product/useOrder";
import { putDraft, readSaved, type Draft } from "../pages/viewer/draft";
import { CLOSE_ROOM_EVENT, COMMAND_EVENT, filterWall, openAgent, requestRoom } from "./bridge";
import { asksDevice, catalog, denied, DISCLOSURE, findSamples, has, normalize, PLATFORMS, PORTAL_PROMPTS, recommend, samples, searchSamples, type Entry, type Sample } from "./brain";
import MissionTrack, { type Mission } from "./MissionTrack";

const SECTIONS: Record<string, string> = { "mẫu": "mau", "trong gói": "goi", "quy trình": "quy-trinh", "đặt hàng": "dat-hang" };
type Context = { prompt?: string; service?: string; reference?: string; quick?: boolean };
type Step = { title: string; run: () => void | Promise<void> };
type Plan = { steps: Step[]; leave?: string };

function sampleItem(s: Sample) {
  return { src: s.src, title: s.name, line: s.entry.service.line, client: s.client, note: s.note, service: s.entry.service.title, demo: s.demo, real: s.real, url: s.url };
}

export default function AgentConsole() {
  const loc = useLocation();
  const navigate = useNavigate();
  const portal = byPath(loc.pathname);
  const params = new URLSearchParams(loc.search);
  const library = params.get("xem") === "thu-vien";
  const product = catalog.find((item) => item.portal.id === portal?.id && slug(item.service.title) === params.get("sp"));
  const [open, setOpen] = useState(false);
  const [context, setContext] = useState<Context>({});
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(-1);
  const [plan, setPlan] = useState<Plan>();
  const [mission, setMission] = useState<Mission>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [report, setReport] = useState("");
  const [found, setFound] = useState<Sample[]>();
  const [matches, setMatches] = useState<ReturnType<typeof recommend>>();
  const [orders, setOrders] = useState<ReturnType<typeof readOrders>>();
  const [libraryChoices, setLibraryChoices] = useState(false);
  const [guide, setGuide] = useState<{ entry: Entry; index: number; fields: Draft["fields"] }>();
  const [compare, setCompare] = useState(false);
  const [pair, setPair] = useState<Sample[]>([]);
  const [scopeLabel, setScopeLabel] = useState("");
  const [shownCount, setShownCount] = useState(12);
  const [section, setSection] = useState("");
  const runLock = useRef(false);
  const openRef = useRef(false);
  const processedContext = useRef<Context>();
  const close = useCallback(() => { openRef.current = false; setOpen(false); }, []);
  const entry = catalog.find((item) => item.service.title === context.service) ?? product;
  const scope = entry ? samples.filter((sample) => sample.entry === entry) :
    portal ? samples.filter((sample) => sample.entry.portal.id === portal.id) : samples;
  const filterKey = product?.service.title ?? (portal && library ? portal.path : "");

  useEffect(() => {
    const show = (detail: Context = {}) => {
      const current = document.querySelector<HTMLElement>(".pv .dock [aria-current='true']");
      setSection(current?.textContent ?? "");
      setContext(detail);
      setQuery(detail.prompt ?? "");
      setSelected(-1);
      setPlan(undefined);
      setMessage("");
      setMission(undefined);
      setFound(undefined); setMatches(undefined); setGuide(undefined); setOrders(undefined);
      setLibraryChoices(false);
      setPair([]); setCompare(false); setShownCount(12);
      openRef.current = true;
      setOpen(true);
    };
    const command = (event: Event) => { if (!runLock.current) show((event as CustomEvent<Context>).detail); };
    const keyboard = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.repeat || runLock.current) return;
      if (openRef.current) close();
      else {
        const room = document.querySelector<HTMLElement>(".vw");
        show({ service: room?.dataset.service, reference: room?.dataset.sample });
      }
    };
    window.addEventListener(COMMAND_EVENT, command);
    window.addEventListener("keydown", keyboard, true);
    return () => {
      window.removeEventListener(COMMAND_EVENT, command);
      window.removeEventListener("keydown", keyboard, true);
    };
  }, [close]);

  useEffect(() => {
    if (!report) return;
    const timer = window.setTimeout(() => setReport(""), 6000);
    return () => clearTimeout(timer);
  }, [report]);

  const move = (path: string) => {
    const room = !!history.state?.vw;
    if (room) window.dispatchEvent(new Event(CLOSE_ROOM_EVENT));
    navigate(path, { replace: room });
  };
  const openSample = (sample: Sample, pin?: Sample) => {
    const already = loc.pathname + loc.search === sample.entry.url;
    if (!already) move(sample.entry.url);
    requestRoom({ title: sample.entry.service.title, src: sample.src, pin: pin && sampleItem(pin) });
  };
  const draftPlan = (item: Entry, fields: Draft["fields"]): Plan => ({
    steps: [
      { title: "Chuẩn bị lựa chọn cho đơn", run: () => putDraft(item.service.title, {
        fields,
        note: context.reference ? `Làm theo mẫu: ${samples.find((sample) => sample.src === context.reference)?.code ?? context.reference.split("/").pop()}` : "",
      }) },
      { title: "Mở khối đặt hàng", run: () => move(`${item.url}#dat-hang`) },
    ],
    leave: "Đã mở đơn để bạn kiểm tra và bổ sung. Đơn chỉ lưu trên trình duyệt.",
  });

  const presentSamples = (rows: Sample[], label: string, comparing = false) => {
    setFound(rows); setScopeLabel(label); setCompare(comparing); setPair([]); setShownCount(12);
    setMessage(rows.length ? `${rows.length} mẫu · ${comparing ? "chọn hai mẫu để so" : label}` : "Chưa tìm được mẫu theo yêu cầu. Thử tên quán, mã mẫu hoặc tông nâu, kem, đen.");
  };
  const showGuide = (item: Entry) => {
    setGuide({ entry: item, index: 0, fields: {} });
    setMessage("Chọn từng mục theo dữ liệu dịch vụ. Có thể bỏ qua hoặc quay lại sửa.");
  };

  const inspect = (input: string): Plan | undefined => {
    const raw = normalize(input);
    const n = raw.replace(/^(?:hay |lam on |toi muon |toi can |minh muon |minh can )(?=tim |loc |so |mo |xem |chon |lap |tao |ve |den |chuyen |tam dung |bat |tat )/, "").replace(/ (?:giup toi|giup minh|nhe)$/, "");
    const starts = (p: string) => n === p || n.startsWith(p + " ");
    const one = (title: string, run: Step["run"], leave?: string): Plan => ({ steps: [{ title, run }], leave });
    if (!n) return;
    if (asksDevice(n)) { setMessage("iKova không bán thiết bị điện tử, máy móc hay camera. iKova làm thiết kế, website & app, in ấn & menu, quảng cáo & không gian. Chọn một gợi ý bên dưới hoặc nêu việc bạn cần làm."); return; }
    const [first, ...rest] = input.split(/[,.;!]| nhưng /).filter((part) => part.trim());
    if (rest.length && denied(normalize(first))) return inspect(rest.join(" "));
    if (denied(n)) { setMessage("Đã ghi nhận yêu cầu phủ định. Bạn có thể chọn một việc khác bên dưới."); return; }
    if (n === "gia" || ["gia bao nhieu", "bao gia", "chi phi", "bao nhieu tien", "gia ca", "hoi gia"].some((key) => has(n, key))) {
      return one("Kiểm tra thông tin giá", () => setMessage("Giá chưa công bố. Bạn có thể chọn cấu hình và lưu đơn trên trình duyệt."));
    }
    if (has(n, "chuyen dong") && ["tam dung", "dung", "bat", "tat", "tiep tuc"].some((key) => has(n, key))) {
      return one("Đổi trạng thái chuyển động", () => {
        const pause = /\b(tam dung|dung|tat)\b/.test(n);
        if (motionStore.userPaused() !== pause) motionStore.toggle();
        setMessage(pause ? "Đã tạm dừng chuyển động." : motionStore.reduced() ? "Đã bật chuyển động trong Portal. Thiết bị vẫn đang ưu tiên giảm chuyển động." : "Đã bật chuyển động.");
      });
    }
    if (has(n, "don da luu")) return one("Đọc đơn đã lưu trên trình duyệt", () => {
      const rows = readOrders();
      setOrders(rows); setMessage(rows.length ? "Đơn lưu trên trình duyệt này." : "Chưa có đơn lưu trên trình duyệt này.");
    });
    if (has(n, "mau da luu")) return one("Đọc danh sách mẫu đã lưu", () => {
      const saved = new Set(readSaved());
      const rows = [...new Map(samples.filter((item) => saved.has(item.src)).map((item) => [item.src, item])).values()];
      presentSamples(rows, "Mẫu đã lưu");
      if (!rows.length) setMessage("Chưa có mẫu đã lưu. Mở một ảnh trong phòng xem và bấm “Lưu mẫu”.");
    });
    if (starts("so sanh") || starts("so hai mau") || starts("so 2 mau") || starts("so mau")) {
      const terms = n.replace(/^(so sanh|so hai mau|so 2 mau|so mau)( hai mau| 2 mau)? ?/, "").split(/\s+(?:va|voi)\s+/);
      const a = terms[0] && (findSamples(terms[0], scope)[0] ?? findSamples(terms[0], samples)[0]);
      const b = terms[1] && (findSamples(terms[1], scope)[0] ?? findSamples(terms[1], samples)[0]);
      if (a && b && a.src !== b.src) return one("Mở phòng xem và ghim mẫu thứ hai", () => openSample(a, b), "Đã mở hai mẫu để so sánh.");
      const shortlist = terms[0] ? [...new Set(terms.flatMap((term) => findSamples(term, scope)))] : [];
      return one("Đưa ra các mẫu để chọn cặp", () => presentSamples(shortlist.length >= 2 ? shortlist : scope, "So hai mẫu", true));
    }
    if (["tim mau", "loc mau", "bao agent tim"].some(starts)) {
      const target = n.replace(/^(tim mau|loc mau|bao agent tim) ?/, "").replace(/^(theo |cho )/, "");
      return one(/\b(tong|tuong tu)\b/.test(target) ? "So bảng màu từ ảnh" : "Đối chiếu tên, mã và mô tả mẫu", async () => {
        if (/^(cung tong|tuong tu)$/.test(target) && !context.reference) {
          setMessage("Chọn một ảnh để làm mốc so màu.");
          setFound(scope); setScopeLabel("Chọn ảnh làm mốc"); return;
        }
        presentSamples(await searchSamples(target, scope, context.reference), input.trim());
      });
    }
    if (starts("mo mau")) {
      const name = n.replace(/^mo mau ?/, "");
      const rows = findSamples(name, scope);
      if (name && rows.length === 1) return one("Mở mẫu trong phòng xem", () => openSample(rows[0]), "Đã mở phòng xem mẫu.");
      return one("Tìm mẫu để mở", () => presentSamples(rows, "Chọn một mẫu để mở"));
    }
    const alias = n.replace(/\bmenu (?:go )?khac\b/, "menu goc khac");
    const destination = catalog.find((item) => has(alias, normalize(item.service.title)));
    if (/^(xin chao|chao|hello|hi|alo)( |$)/.test(n)) {
      setMessage("Chào bạn. Tôi giúp chọn dịch vụ, tìm và so mẫu, chọn cấu hình, lập đơn hoặc dẫn đường. Chọn một gợi ý hoặc gõ việc cần làm."); return;
    }
    if (starts("chon cau hinh") || starts("lap don") || starts("tao don") || /(^| )(dat hang|dat lam|muon dat|dat website|dat web|dat app|dat menu)( |$)/.test(n)) {
      const item = destination ?? entry;
      if (!item) return one("Chọn dịch vụ trước khi lập đơn", () => {
        setMatches(catalog.filter((candidate) => !portal || candidate.portal.id === portal.id).map((candidate) => ({ entry: candidate, reason: candidate.service.line, score: 0 })));
        setMessage("Chọn dịch vụ để bắt đầu cấu hình.");
      });
      return one("Đọc các mục cấu hình", () => showGuide(item));
    }
    if (entry && ["goi nay gom gi", "trong goi co gi", "phu hop voi ai", "can chuan bi gi"].some((key) => has(n, key))) {
      return one("Đọc thông tin dịch vụ", () => {
        const { service, info } = entry;
        setMessage(has(n, "phu hop") ? (info.fit.join(" · ") || service.line)
          : has(n, "chuan bi") ? [info.qtyLabel, info.sizeLabel, ...info.fields.map((field) => field.label), ...(info.brand ? ["Tên quán / thương hiệu", "File logo"] : []), "Tên người đặt", "Điện thoại / WhatsApp hoặc email"].join(" · ")
          : service.points.join(" · "));
      });
    }
    if (["mo", "den", "ve", "chuyen sang", "xem"].some(starts)) {
      const part = Object.entries(SECTIONS).find(([label]) => n.endsWith(" " + normalize(label)));
      const platform = PORTALS.find((item) => has(n, normalize(item.short)) || has(n, normalize(PLATFORMS[item.id])));
      if (has(n, "thu vien") && !platform && !portal) {
        return one("Liệt kê thư viện của bốn nền tảng", () => { setLibraryChoices(true); setMessage("Chọn nền tảng để mở thư viện mẫu."); });
      }
      const target = has(n, "thu vien") && (platform ?? portal) ? `${(platform ?? portal)!.path}?xem=thu-vien`
        : part && entry ? `${entry.url}#${part[1]}` : platform && has(n, normalize(platform.short)) ? platform.path : destination?.url ?? platform?.path ?? (has(n, "trang chu") ? "/" : undefined);
      if (target) return one("Mở đúng mục yêu cầu", () => move(target), `Đã chuyển tới ${input.replace(/^(mở|đến|về|chuyển sang|xem)\s+/i, "")}.`);
    }
    if (/\b(tu van|chon dich vu|can|muon)\b/.test(n)) {
      return one("Đối chiếu nhu cầu với dữ liệu dịch vụ", () => {
        const result = recommend(input);
        setMatches(result);
        setMessage(result.length ? "Đề xuất theo nội dung trùng khớp trong dữ liệu dịch vụ." : "Chưa có dữ liệu phù hợp. Hãy nêu loại hình kinh doanh và việc bạn cần làm.");
      });
    }
    setMessage("Tôi chưa có dữ liệu để xử lý câu này. Bạn có thể thử một gợi ý bên dưới.");
  };

  const run = async (task: Plan) => {
    if (runLock.current) return;
    runLock.current = true; setBusy(true); setPlan(undefined); setMessage("");
    const labels = task.steps.map((step) => step.title);
    let active = 0;
    try {
      for (const step of task.steps) {
        setMission({ labels, active });
        await Promise.all([Promise.resolve().then(step.run), new Promise<void>((done) => window.setTimeout(done, motionStore.isPaused() ? 0 : 350))]);
        active++;
      }
      setMission({ labels, active });
      if (task.leave) { setReport(task.leave); close(); }
    } catch {
      setMission({ labels, active, error: true }); setMessage("Không thực hiện được bước này. Thử lại hoặc chọn việc khác.");
    } finally { runLock.current = false; setBusy(false); }
  };
  const ask = (input: string, quick = false) => {
    if (runLock.current) return;
    setFound(undefined); setGuide(undefined); setMatches(undefined); setOrders(undefined); setMission(undefined); setPlan(undefined); setLibraryChoices(false);
    setMessage(""); setPair([]); setCompare(false); setShownCount(12);
    const result = inspect(input);
    if (!result) return;
    if (quick) void run(result);
    else setPlan(result);
  };
  useEffect(() => {
    if (!open || !context.prompt || processedContext.current === context) return;
    processedContext.current = context;
    ask(context.prompt, context.quick);
  }, [open, context]);

  const prompts = entry ? [
    section === "Đặt hàng" ? "Lập đơn" : section === "Trong gói" ? "Gói này gồm gì?" : section === "Quy trình" ? "Mở quy trình" : "Chọn cấu hình",
    context.reference ? "Tìm mẫu cùng tông" : section === "Mẫu" ? "Tìm mẫu tông kem" : "Tìm mẫu tông nâu",
    context.reference || section === "Mẫu" ? "So hai mẫu" : "Mở trong gói",
    section === "Đặt hàng" ? "Cần chuẩn bị gì?" : "Lập đơn",
  ] : library ? ["Tìm mẫu tông kem", "So hai mẫu", "Mở mẫu đã lưu"] : portal ? PORTAL_PROMPTS[portal.id] : ["Tư vấn website đặt bàn", "Tư vấn menu cho nhà hàng", "Mở Thư viện mẫu", "Mở mẫu đã lưu"];
  const suggestions = [...new Set([...prompts, "Xem đơn đã lưu", "Tạm dừng chuyển động"])].slice(0, 5);
  const preview = (sample: Sample, anchor?: Sample) => void run({ steps: [{ title: anchor ? "Mở phòng xem và ghim mẫu đối chiếu" : "Mở phòng xem mẫu", run: () => openSample(sample, anchor) }], leave: anchor ? "Đã mở hai mẫu để so sánh." : "Đã mở phòng xem. Bạn có thể lưu mẫu hoặc xem cấu hình." });

  let configuration: ReactNode;
  if (guide) {
    const fields = guide.entry.info.fields;
    const field = fields[guide.index];
    const selectedValue = field && guide.fields[field.key];
    configuration = <section className="agent-config">
      <h3>{guide.entry.service.title}</h3>
      {field ? <>
        <p>{guide.index + 1}/{fields.length} · {field.label}{field.type === "multi" && " · chọn nhiều"}</p>
        <div className="agent-chips">{field.options.map((option) => {
          const on = Array.isArray(selectedValue) ? selectedValue.includes(option) : selectedValue === option;
          return <button key={option} aria-pressed={on} onClick={() => {
            const value = field.type === "multi" ? on ? (selectedValue as string[]).filter((o) => o !== option) : [...(Array.isArray(selectedValue) ? selectedValue : []), option] : option;
            setGuide({ ...guide, fields: { ...guide.fields, [field.key]: value } });
          }}>{option}</button>;
        })}</div>
        <button onClick={() => setGuide({ ...guide, index: guide.index + 1 })}>{selectedValue?.length ? "Mục tiếp theo →" : "Bỏ qua →"}</button>
      </> : <>
        <p>{Object.values(guide.fields).filter((value) => value.length).length} / {fields.length} mục đã chọn. Trong đơn, bạn sẽ cần bổ sung tên người đặt và số điện thoại / WhatsApp hoặc email.</p>
        <button className="ax-go" onClick={() => void run(draftPlan(guide.entry, guide.fields))} disabled={busy}>Đưa vào đơn →</button>
      </>}
      {guide.index > 0 && <button onClick={() => setGuide({ ...guide, index: guide.index - 1 })}>← Mục trước</button>}
    </section>;
  }

  return <>
    {!portal && <>
      <button className="agent-launch home-agent" onClick={() => openAgent()} aria-haspopup="dialog">✦ Agent</button>
    </>}
    {report && !open && <div role="status" className="agent-report"><span>{report}</span><button onClick={() => openAgent()}>Agent</button><button onClick={() => setReport("")} aria-label="Đóng thông báo">×</button></div>}
    <Modal open={open} onClose={close} label="Thanh lệnh iKova Agent" className="agent-modal">
      <header><TraceFrame /><TechLabel>iKova Agent</TechLabel><p>{entry?.service.title ?? (portal ? PLATFORMS[portal.id] : "Trang chủ iKova")}{library ? " · Thư viện mẫu" : ""}</p></header>
      <div className="agent-command">
        <input data-agent-focus value={query} onChange={(e) => { setQuery(e.target.value); setSelected(-1); setPlan(undefined); }} aria-label="Lệnh cho iKova Agent" placeholder="Bạn cần tìm, chọn hay mở mục gì?" onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setSelected((index) => (index < 0 ? e.key === "ArrowDown" ? 0 : suggestions.length - 1 : (index + (e.key === "ArrowDown" ? 1 : suggestions.length - 1)) % suggestions.length));
          }
          if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); ask(selected >= 0 ? suggestions[selected] : query, selected >= 0); }
        }} />
        <button onClick={() => ask(query)} disabled={busy || !query.trim()}>Lập kế hoạch</button>
      </div>
      <div className="agent-chips" aria-label="Gợi ý lệnh">{suggestions.map((prompt, index) => <button key={prompt} className={index === selected ? "on" : ""} onClick={() => { setQuery(prompt); setSelected(-1); ask(prompt, true); }} disabled={busy}>{prompt}</button>)}</div>
      {selected >= 0 && <span className="sr-only" aria-live="polite">{suggestions[selected]}</span>}
      {plan && <section className="agent-plan"><h3>Kế hoạch</h3><ol>{plan.steps.map((step) => <li key={step.title}>{step.title}</li>)}</ol><button className="ax-go" onClick={() => void run(plan)}>Chạy</button></section>}
      {mission && <MissionTrack mission={mission} />}
      {message && <p className="agent-message" role="status">{message}</p>}
      {libraryChoices && <div className="agent-chips">{PORTALS.map((item) => <button key={item.id} disabled={busy} onClick={() => ask(`Mở Thư viện mẫu ${PLATFORMS[item.id]}`, true)}>{PLATFORMS[item.id]}</button>)}</div>}
      {matches && <div className="agent-matches">{matches.map((hit) => <article key={hit.entry.url}>
        <b>{hit.entry.service.title}</b><p>{hit.score ? "Khớp với nội dung dịch vụ · " : ""}{hit.reason}</p>
        <button disabled={busy} onClick={() => void run({ steps: [{ title: "Đi tới trang sản phẩm", run: () => move(hit.entry.url) }], leave: "Đã mở trang sản phẩm. Bạn có thể xem mẫu hoặc chọn cấu hình." })}>Mở dịch vụ</button>
        <button disabled={busy} onClick={() => showGuide(hit.entry)}>Chọn cấu hình</button>
      </article>)}</div>}
      {configuration}
      {orders && <div className="agent-orders">{orders.map((order) => <details key={order.code}><summary>{order.title} · {order.code}</summary><p>{order.at}</p><pre>{order.text}</pre></details>)}</div>}
      {!!found?.length && <>
        {filterKey && !compare && scopeLabel !== "Chọn ảnh làm mốc" && <button className="ax-go" disabled={busy} onClick={() => void run({
          steps: [{ title: "Lọc tường mẫu đang xem", run: () => {
            if (history.state?.vw) move(loc.pathname + loc.search + (product ? "#mau" : ""));
            filterWall(filterKey, found.map((sample) => sample.src), scopeLabel);
            document.getElementById(product ? "mau" : "thu-vien")?.scrollIntoView({ block: "start" });
          } }], leave: "Đã lọc tường mẫu. Bấm “Bỏ lọc Agent” để xem lại toàn bộ.",
        })}>Áp dụng vào tường mẫu</button>}
        {compare && <button className="ax-go" disabled={pair.length !== 2 || busy} onClick={() => preview(pair[0], pair[1])}>So sánh hai mẫu · {pair.length}/2</button>}
        <div className="agent-results">{found.slice(0, shownCount).map((sample, index) => <button key={sample.entry.url + sample.src + index} disabled={busy}
          aria-pressed={compare ? pair.includes(sample) : undefined} onClick={() => {
            if (compare) setPair((prev) => prev.some((item) => item.src === sample.src) ? prev.filter((item) => item.src !== sample.src) : [...prev.slice(0, 1), sample]);
            else if (scopeLabel === "Chọn ảnh làm mốc") void run({ steps: [{ title: "So màu với ảnh đã chọn", run: async () => presentSamples(await searchSamples("cùng tông", scope, sample.src), "Cùng tông màu") }] });
            else preview(sample);
          }}><img src={sample.src} alt="" loading="lazy" /><span>{sample.name}<small>{sample.code}</small></span></button>)}</div>
        {found.length > shownCount && <button onClick={() => setShownCount((count) => count + 12)}>Xem thêm mẫu</button>}
      </>}
      <footer>{DISCLOSURE}</footer>
    </Modal>
  </>;
}
