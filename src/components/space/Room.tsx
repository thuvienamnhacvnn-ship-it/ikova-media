import type { CSSProperties } from "react";
import type { Geometry, PortalId } from "../../lib/geometry";
import { ASSETS } from "../../lib/assets";

/**
 * Mỗi cổng là một mặt của cùng một căn phòng 3D: trần (Marketing), sàn (Quảng cáo & Không gian),
 * tường trái (Website), tường phải (In ấn). Bề ngang mỗi mặt ĐÚNG BẰNG cạnh màn hình nên hai mép trùng khít
 * khớp nối với mặt bên cạnh: đủ N cột nguyên, không ảnh nào bị gờ phòng xén. Ảnh giãn đầy ô (không cúp).
 * Ảnh trôi chậm theo chiều sâu về phía người xem.
 */
export const FACE: Record<PortalId, "ceil" | "floor" | "left" | "right"> = { marketing: "ceil", design: "floor", webapp: "left", print: "right" };
/** ban thu san cua anh (xem _w-agent/an-pham/tiles.py) de troi min, khong ran hat */
export const tileOf = (p: string) => `/assets/home-tiles/${p.slice("/assets/".length).replace(/\.[a-z]+$/i, "").replace(/\//g, "-")}.webp`;

export const SPEED = 18; // px mỗi giây trên mặt phòng

/** kích thước ô và chu kỳ lặp của một mặt phòng — dùng chung cho bản WebGL (Walls) và bản đứng yên (Room) */
export function wallLayout(id: PortalId, geo: Geometry) {
  const { W, H, portrait, core } = geo;
  const face = FACE[id];
  const side = face === "left" || face === "right";
  const imgs = ASSETS.slides[id];
  const P = Math.round(Math.max(W, H) * 0.72);       // tiêu cự
  const k = core.w / W;                              // tỉ lệ tường cuối so với màn hình
  const D = Math.round(P * (1 / k - 1));             // mặt phòng dừng đúng ở mép tường cuối
  const span = side ? H : W;
  const cross = side ? 2 : portrait ? 2 : 4; // hai tường bên 2 hàng; trần/sàn 4 cột (màn dọc 2)
  const period = Math.max(4, Math.ceil(imgs.length / cross)); // sau `period` hàng mẫu lặp lại -> vòng trôi liền mạch
  const cellCross = span / cross;
  const aspect = id === "print" ? 1.25 : 0.66;       // cao / rộng của ô ảnh
  const ideal = side ? cellCross / aspect : cellCross * aspect;
  const along = D / Math.max(2, Math.round(D / ideal)); // chia chiều sâu thành số hàng nguyên
  return { face, side, imgs, P, D, cross, period, cellCross, along };
}

export default function Room({ id, geo }: { id: PortalId; geo: Geometry }) {
  const { W, H, core } = geo;
  const { face, side, imgs, P, D, cross, period, cellCross, along } = wallLayout(id, geo);
  const rows = Math.round(D / along) + period;       // dư một chu kỳ để đầu xa không hở khi trôi

  const cells = [];
  for (let r = 0; r < rows; r++) {
    // r đếm từ mép gần người xem ra xa; `near` = khoảng cách từ mép gần
    const near = r * along;
    for (let c = 0; c < cross; c++) {
      const src = imgs[((r % period) * cross + c) % imgs.length];
      const style: CSSProperties = side
        ? { left: face === "left" ? near : D - near - along, top: c * cellCross, width: along, height: cellCross }
        : { top: face === "ceil" ? near : D - near - along, left: c * cellCross, width: cellCross, height: along };
      cells.push(<span key={`${r}-${c}`} className="rm-tile" style={style}><img src={tileOf(src)} alt="" draggable={false} decoding="sync" /></span>);
    }
  }

  const wall: CSSProperties = side
    ? { width: D, height: H, top: 0, left: face === "left" ? 0 : W - D }
    : { width: W, height: D, left: 0, top: face === "ceil" ? 0 : H - D };
  const loop = along * period;

  return (
    <div className={`rm rm-${face}`} aria-hidden="true" style={{ perspective: P, perspectiveOrigin: `${core.cx}px ${core.cy}px` }}>
      <div className="rm-wall" style={{ ...wall, ["--loop" as string]: `${loop}px`, ["--dur" as string]: `${(loop / SPEED).toFixed(1)}s` }}>
        <div className="rm-track">{cells}</div>
      </div>
    </div>
  );
}
