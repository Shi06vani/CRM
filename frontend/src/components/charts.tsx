"use client";

/**
 * CHARTS: small, dependency-free charts that follow the app theme.
 * Rules: one hue per measure, thin bars with 4px rounded tops anchored to the
 * baseline, recessive grid, hover tooltip on every bar, and a hidden table for
 * screen readers.
 */
import { useState } from "react";
import { TONE_DOT, type Tone } from "@/lib/theme";
import { cn } from "@/lib/utils";

export interface ColumnDatum {
  key: string;
  label: string;
  value: number;
  /** Extra line in the tooltip, e.g. "3 policies" */
  detail?: string;
  /** Defaults to brand; use a status tone only when the bar means that status */
  tone?: Tone;
}

/** Round the axis top up to a friendly number */
function niceMax(max: number) {
  if (max <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(max));
  const n = max / pow;
  const step = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => n <= s) ?? 10;
  return step * pow;
}

export function ColumnChart({
  data,
  format,
  label,
  height = 220,
}: {
  data: ColumnDatum[];
  format: (n: number) => string;
  /** What the chart shows, for screen readers */
  label: string;
  height?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const top = niceMax(Math.max(...data.map((d) => d.value), 0));
  const ticks = [top, top / 2, 0];

  return (
    <div>
      <div className="relative flex" style={{ height }} role="img" aria-label={label}>
        {/* Y axis labels */}
        <div className="relative w-14 shrink-0">
          {ticks.map((t, i) => (
            <span
              key={i}
              className="absolute right-3 -translate-y-1/2 text-[11px] text-slate-400 tabular"
              style={{ top: `${(i / (ticks.length - 1)) * 100}%` }}
            >
              {format(t)}
            </span>
          ))}
        </div>

        {/* Plot */}
        <div className="relative flex-1">
          {ticks.map((_, i) => (
            <div
              key={i}
              className={cn("absolute inset-x-0 border-t", i === ticks.length - 1 ? "border-slate-300" : "border-dashed border-slate-200")}
              style={{ top: `${(i / (ticks.length - 1)) * 100}%` }}
            />
          ))}

          <div className="absolute inset-0 flex gap-[2px]">
            {data.map((d, i) => {
              const pct = top ? (d.value / top) * 100 : 0;
              const active = hover === i;
              return (
                <div
                  key={d.key}
                  className="relative flex flex-1 items-end justify-center"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  tabIndex={0}
                  aria-label={`${d.label}: ${format(d.value)}${d.detail ? `, ${d.detail}` : ""}`}
                >
                  {/* hover column highlight (bigger hit target than the bar) */}
                  <div className={cn("absolute inset-0 rounded-md transition-colors", active && "bg-slate-100/70")} />
                  <div
                    className={cn(
                      "relative w-full max-w-9 rounded-t-[4px] transition-opacity",
                      TONE_DOT[d.tone ?? "brand"],
                      hover !== null && !active && "opacity-50"
                    )}
                    style={{ height: d.value > 0 ? `max(${pct}%, 3px)` : 0 }}
                  />
                  {active && (
                    <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
                      <p className="font-medium text-slate-500">{d.label}</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular">{format(d.value)}</p>
                      {d.detail && <p className="text-slate-500">{d.detail}</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* X axis labels */}
      <div className="ml-14 mt-2 flex gap-[2px]">
        {data.map((d, i) => (
          <span key={d.key} className={cn("flex-1 truncate text-center text-[11px] tabular", hover === i ? "font-medium text-slate-900" : "text-slate-500")}>
            {d.label}
          </span>
        ))}
      </div>

      {/* Same data as a table for screen readers */}
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <th>{d.label}</th>
              <td>{format(d.value)}</td>
              <td>{d.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
