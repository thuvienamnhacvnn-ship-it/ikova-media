import { CircuitRail } from "../components/tech/TraceFrame";

export type Mission = { labels: string[]; active: number; error?: boolean };

export default function MissionTrack({ mission }: { mission: Mission }) {
  return <section className="agent-track" aria-label="Tiến độ công việc" aria-live="polite">
    <small>Trình diễn từng bước</small>
    <ol>{mission.labels.map((label, index) => {
      const state = index < mission.active ? "Xong" : index > mission.active ? "Chờ" : mission.error ? "Lỗi" : "Đang làm";
      return <li key={label} data-state={state}><span>{label}</span><b>{state}</b><CircuitRail active={state === "Đang làm"} /></li>;
    })}</ol>
  </section>;
}
