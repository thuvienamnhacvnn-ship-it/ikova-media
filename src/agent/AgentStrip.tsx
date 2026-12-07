import { useState } from "react";
import { CircuitRail } from "../components/tech/TraceFrame";
import { openAgent } from "./bridge";

export default function AgentStrip({ prompts, service, search = false, hint }: { prompts: string[]; service?: string; search?: boolean; hint?: string }) {
  const [query, setQuery] = useState("");
  const find = () => { if (query.trim()) openAgent(`Tìm mẫu ${query.trim()}`, service); };
  return <div className="agent-strip">
    <b>✦ Agent</b><CircuitRail active />
    {hint && <span>{hint}</span>}
    {search && <div className="agent-strip-search">
      <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Bảo Agent tìm mẫu" placeholder="Bảo Agent tìm theo tên, mã hoặc tông…" onKeyDown={(e) => { if (e.key === "Enter") find(); }} />
      <button onClick={find} disabled={!query.trim()}>Tìm</button>
    </div>}
    {prompts.map((prompt) => <button key={prompt} onClick={() => openAgent(prompt, service, undefined, true)}>{prompt}</button>)}
  </div>;
}
