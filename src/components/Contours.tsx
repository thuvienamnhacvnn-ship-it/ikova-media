import { useMemo } from "react";

/** Đường đồng mức chìm — SVG tĩnh, sinh theo thuật toán (không ảnh). Dùng làm họa tiết nền. */
export default function Contours({ seed = 1, lines = 26, opacity = 0.5, className = "", tone = "149,182,162" }: { seed?: number; lines?: number; opacity?: number; className?: string; tone?: string }) {
  const paths = useMemo(() => {
    const out: string[] = [];
    const W = 1600, H = 900;
    for (let i = 0; i < lines; i++) {
      const base = (i / (lines - 1)) * (H + 200) - 100;
      const a1 = 38 + ((i * 7 + seed * 13) % 30);
      const a2 = 14 + ((i * 5 + seed * 3) % 12);
      const f1 = 0.0028 + seed * 0.0003;
      const f2 = 0.0075;
      const ph = i * 0.31 + seed;
      let d = "";
      for (let x = -20; x <= W + 20; x += 20) {
        const y = base + a1 * Math.sin(x * f1 + ph) + a2 * Math.sin(x * f2 - ph * 1.7) + 0.06 * x * Math.sin(ph);
        d += (x === -20 ? "M" : "L") + x + " " + y.toFixed(1) + " ";
      }
      out.push(d);
    }
    return out;
  }, [seed, lines]);
  return (
    <svg className={`contour-bg ${className}`} style={{ opacity }} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={`rgba(${tone},${0.05 + (i % 5) * 0.018})`} strokeWidth="1" />
      ))}
    </svg>
  );
}
