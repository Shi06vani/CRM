import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * BimaDesk logo.
 * Mark: a rounded shield (protection) with a tick (renewal done), on a brand gradient tile.
 * Wordmark: "Bima" in ink + "Desk" in brand colour.
 */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`lg-${id}`} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--color-brand-500)" />
          <stop offset="1" stopColor="var(--color-brand-700)" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#lg-${id})`} />
      {/* soft highlight */}
      <path d="M0 11C0 4.925 4.925 0 11 0h18c6.075 0 11 4.925 11 11v3H0v-3Z" fill="white" fillOpacity="0.08" />
      {/* shield */}
      <path
        d="M20 8.5 29 11.8v7.1c0 5.9-3.8 10.6-9 12.6-5.2-2-9-6.7-9-12.6v-7.1L20 8.5Z"
        fill="white"
        fillOpacity="0.16"
        stroke="white"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* tick */}
      <path d="m15.6 19.6 3.1 3.1 5.8-6.2" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ light, size = 36, tagline = true, className }: { light?: boolean; size?: number; tagline?: boolean; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark size={size} className="shrink-0 drop-shadow-sm" />
      <span className="leading-tight">
        <span className={cn("block font-display text-[16px] font-bold tracking-tight", light ? "text-slate-900" : "text-white")}>
          Bima<span className={light ? "text-brand-600" : "text-brand-300"}>Desk</span>
        </span>
        {tagline && (
          <span className={cn("block text-[11px] font-medium uppercase tracking-[0.12em]", light ? "text-slate-500" : "text-slate-400")}>Insurance CRM</span>
        )}
      </span>
    </span>
  );
}
