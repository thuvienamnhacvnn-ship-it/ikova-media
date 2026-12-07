import type { Geometry, PortalId } from "../../lib/geometry";

/** Đường dẫn từ lõi logo ra thanh nhãn ở mép: chỉ hiện cho cổng đang trỏ, để màn hình lúc nghỉ gọn và yên. */
export default function Circuits({ geo, hot }: { geo: Geometry; hot: PortalId | null }) {
  const { core, W, H, portrait } = geo;
  if (!hot) return null;
  const gap = portrait ? 52 : 74; // bề dày thanh nhãn
  const to: Record<PortalId, [number, number, number, number]> = {
    marketing: [core.cx, core.t - 8, core.cx, gap],
    design: [core.cx, core.b + 42, core.cx, H - gap],
    webapp: [core.l - 8, core.cy, gap, core.cy],
    print: [core.r + 8, core.cy, W - gap, core.cy],
  };
  const [x1, y1, x2, y2] = to[hot];
  const d = `M${x1} ${y1}L${x2} ${y2}`;
  return (
    <svg className="ck" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <path className="ck-under" d={d} />
      <path className="ck-wire" d={d} />
      <circle className="ck-node" cx={x2} cy={y2} r="4" />
    </svg>
  );
}
