import { useMemo } from "react";
import type { Guide } from "@/lib/guides";
import { project } from "@/lib/seo";

// Lightweight route map: stops projected from real coordinates. In production
// this is a MapLibre layer over vector tiles; tiles are left out so the demo runs offline.
export function RouteMap({ guide, activeDay, height = 150 }: { guide: Guide; activeDay: number; height?: number }) {
  const W = 600;
  const H = Math.round((W * height) / 300);
  const stops = useMemo(() => guide.days.flatMap((d, di) => d.stops.map((s, si) => ({ ...s, day: di, idx: si }))), [guide]);
  const pts = useMemo(() => project(stops, W, H, 56), [stops, H]);

  const dayPath = (day: number) =>
    pts
      .filter((_, i) => stops[i].day === day)
      .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-[#f4f3ef]">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={`Map of ${stops.length} stops`}>
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="#e4e2dc" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#grid)" />
        {guide.days.map((_, d) => (
          <path
            key={d}
            d={dayPath(d)}
            fill="none"
            stroke={d === activeDay ? "#1f5f8b" : "#b9b6ae"}
            strokeWidth={d === activeDay ? 3 : 2}
            strokeDasharray={d === activeDay ? "0" : "3 6"}
            strokeLinecap="round"
          />
        ))}
        {pts.map((p, i) => {
          const active = stops[i].day === activeDay;
          return (
            <g key={i} transform={`translate(${p.x},${p.y})`}>
              <circle r={active ? 14 : 9} fill={active ? "#1f5f8b" : "#ffffff"} stroke={active ? "#ffffff" : "#9e9b93"} strokeWidth="2" />
              {active && (
                <text textAnchor="middle" dy="5" fontSize="14" fontWeight="600" fill="#fff" fontFamily="IBM Plex Sans">
                  {stops[i].idx + 1}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
