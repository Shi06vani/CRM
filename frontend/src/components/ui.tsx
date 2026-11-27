"use client";

/**
 * COMMON UI: every page builds from these pieces.
 * Need a new look? Change it here once, and every page follows.
 * Colours come from lib/theme.ts (tones), never picked per page.
 */
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { TONE_DOT, TONE_ICON, TONE_SOFT, TONE_SOLID, TONE_TEXT, type Tone } from "@/lib/theme";
import { cn } from "@/lib/utils";

/* =====================================================================
   BUTTONS
   ===================================================================== */

const VARIANTS = {
  primary: "bg-brand-600 text-white shadow-sm hover:bg-brand-700 focus-visible:ring-brand-200",
  secondary: "border border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-50 focus-visible:ring-slate-200",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-200",
  soft: "bg-brand-50 text-brand-700 hover:bg-brand-100 focus-visible:ring-brand-200",
  success: "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 focus-visible:ring-emerald-200",
  danger: "bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:ring-red-200",
  "danger-soft": "bg-red-50 text-red-700 hover:bg-red-100 focus-visible:ring-red-100",
  "danger-ghost": "text-slate-400 hover:bg-red-50 hover:text-red-600 focus-visible:ring-red-100",
  whatsapp: "bg-[#25D366] text-white shadow-sm hover:bg-[#1fb457] focus-visible:ring-green-200",
} as const;

const SIZES = {
  sm: "h-8 gap-1.5 px-3 text-xs [&_svg]:h-3.5 [&_svg]:w-3.5",
  md: "h-10 gap-2 px-4 text-sm [&_svg]:h-4 [&_svg]:w-4",
  lg: "h-11 gap-2 px-5 text-sm [&_svg]:h-4 [&_svg]:w-4",
  icon: "h-8 w-8 [&_svg]:h-4 [&_svg]:w-4",
} as const;

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", block = false) {
  return cn(
    "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg font-medium transition-colors",
    "focus-visible:outline-none focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-60",
    SIZES[size],
    VARIANTS[variant],
    block && "w-full"
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  loading?: boolean;
};

export function Button({ variant = "primary", size = "md", block, loading, className, type = "button", children, disabled, ...props }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || loading} className={cn(buttonClass(variant, size, block), className)} {...props}>
      {loading && <Spinner className="h-4 w-4 border-2 border-current/30 border-t-current" />}
      {children}
    </button>
  );
}

/** Looks like a Button, works like a link (internal pages, tel:, WhatsApp...) */
export function ButtonLink({
  href,
  variant = "secondary",
  size = "md",
  block,
  className,
  title,
  onClick,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
  title?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
}) {
  const cls = cn(buttonClass(variant, size, block), className);
  const label = title ? { title, "aria-label": title } : {};
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={cls} onClick={onClick} {...label}>
        {children}
      </Link>
    );
  }
  const external = href.startsWith("http");
  return (
    <a href={href} className={cls} onClick={onClick} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} {...label}>
      {children}
    </a>
  );
}

/** Small "View all >" style link used in card headers */
export function MoreLink({ href, children = "View all" }: { href: string; children?: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-0.5 text-sm font-medium text-brand-600 hover:text-brand-700">
      {children} <ChevronRight className="h-4 w-4" />
    </Link>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <span className={cn("inline-block animate-spin rounded-full", className ?? "h-6 w-6 border-[3px] border-brand-200 border-t-brand-600")} />;
}

/* =====================================================================
   BADGES & STATUS
   ===================================================================== */

export function Badge({ tone = "neutral", solid, dot, className, children }: { tone?: Tone; solid?: boolean; dot?: boolean; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs font-medium",
        solid ? TONE_SOLID[tone] : cn("ring-1 ring-inset", TONE_SOFT[tone]),
        className
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", solid ? "bg-white/80" : TONE_DOT[tone])} />}
      {children}
    </span>
  );
}

export function Dot({ tone, className }: { tone: Tone; className?: string }) {
  return <span className={cn("inline-block h-2 w-2 shrink-0 rounded-full", TONE_DOT[tone], className)} />;
}

/** A status that can be changed in place (lead stage, renewal status...) */
export function StatusSelect<T extends string>({
  value,
  options,
  tone,
  onChange,
  label,
}: {
  value: T;
  options: readonly T[];
  tone: (v: T) => Tone;
  onChange: (v: T) => void;
  label: string;
}) {
  // Neutral control + small coloured dot: reads like a status, stays calm in long tables
  return (
    <div className="relative inline-flex">
      <span className={cn("pointer-events-none absolute left-2.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full", TONE_DOT[tone(value)])} />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        aria-label={label}
        className="h-8 cursor-pointer rounded-md border border-slate-200 bg-white py-0 pl-6 pr-8 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

/* =====================================================================
   LAYOUT
   ===================================================================== */

export function PageHeader({ title, subtitle, icon, actions }: { title: string; subtitle?: string; icon?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        {icon && <IconChip>{icon}</IconChip>}
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function IconChip({ tone = "brand", size = "md", children }: { tone?: Tone; size?: "sm" | "md"; children: ReactNode }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl",
        size === "md" ? "h-11 w-11 [&_svg]:h-5 [&_svg]:w-5" : "h-8 w-8 rounded-lg [&_svg]:h-4 [&_svg]:w-4",
        TONE_ICON[tone]
      )}
    >
      {children}
    </span>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]", className)}>{children}</div>;
}

export function CardHeader({ title, subtitle, icon, action }: { title: string; subtitle?: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
      <div className="flex min-w-0 items-center gap-2.5">
        {icon && (
          <IconChip size="sm" tone="neutral">
            {icon}
          </IconChip>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold text-slate-900">{title}</h2>
          {subtitle && <p className="truncate text-xs text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

/** Small heading that separates groups inside a list or table */
export function GroupLabel({ tone, label, meta }: { tone: Tone; label: string; meta?: string }) {
  return (
    <span className="flex items-center gap-2 text-xs font-semibold text-slate-700">
      <Dot tone={tone} />
      {label}
      {meta && <span className="font-normal text-slate-400">{meta}</span>}
    </span>
  );
}

/* =====================================================================
   FORMS
   ===================================================================== */

export const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50 disabled:text-slate-500";

export function Field({
  label,
  required,
  hint,
  error,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label
      data-invalid={error ? "true" : undefined}
      className={cn(
        "block",
        error &&
          "[&_input]:border-red-400 [&_select]:border-red-400 [&_textarea]:border-red-400 [&_input:focus]:ring-red-100 [&_select:focus]:ring-red-100 [&_textarea:focus]:ring-red-100 [&_input:focus]:border-red-500 [&_select:focus]:border-red-500",
        className
      )}
    >
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      {children}
      {error ? (
        <span role="alert" className="mt-1 flex items-start gap-1 text-xs font-medium text-red-600">
          <span aria-hidden>●</span>
          {error}
        </span>
      ) : (
        hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>
      )}
    </label>
  );
}

/** Red summary shown at the top of a form when it has errors */
export function FormErrorSummary({ count }: { count: number }) {
  if (!count) return null;
  return (
    <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
      Please fix {count === 1 ? "the highlighted field" : `the ${count} highlighted fields`} below.
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} className={cn(inputClass, className)} {...props} />;
}

export function Select({
  options,
  placeholder,
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { options: readonly (string | { value: string; label: string })[]; placeholder?: string }) {
  return (
    <select className={cn(inputClass, "pr-8", className)} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => {
        const v = typeof o === "string" ? o : o.value;
        const l = typeof o === "string" ? o : o.label;
        return (
          <option key={v} value={v}>
            {l}
          </option>
        );
      })}
    </select>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search...", className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cn("relative w-full sm:max-w-sm", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(inputClass, "h-9 py-1.5 pl-9 text-[13px]")}
      />
    </div>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
  ariaLabel,
  className,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: ReactNode;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <label className={cn("inline-flex cursor-pointer items-start gap-2.5 text-sm text-slate-600", className)}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={ariaLabel} className="peer sr-only" />
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-brand-100",
          checked ? "border-brand-600 bg-brand-600" : "border-slate-300 bg-white hover:border-brand-400"
        )}
      >
        {checked && <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />}
      </span>
      {label && <span>{label}</span>}
    </label>
  );
}

/* =====================================================================
   FILTERS
   ===================================================================== */

/** Underline tabs used as filters. One standard look on every page; scrolls sideways on small screens. */
export function FilterPills<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="overflow-x-auto overflow-y-hidden border-b border-slate-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist">
      <div className="flex min-w-max gap-6">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(o.value)}
              className={cn(
                "-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 pb-3 pt-1 text-sm font-medium transition-colors",
                active ? "border-brand-600 text-slate-900" : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
              )}
            >
              {o.label}
              {o.count !== undefined && (
                <span className={cn("min-w-5 rounded-md px-1.5 text-center text-xs font-medium tabular", active ? "bg-brand-50 text-brand-700" : "bg-slate-100 text-slate-500")}>
                  {o.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Clickable summary tile that also works as a filter */
export function SummaryTile({ label, value, sub, tone, active, onClick }: { label: string; value: ReactNode; sub?: string; tone: Tone; active?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "group relative overflow-hidden rounded-xl border px-4 pb-3.5 pt-4 text-left transition-all duration-200",
        active
          ? "border-brand-500 bg-brand-50/60 shadow-sm ring-4 ring-brand-100"
          : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md hover:shadow-slate-200/60"
      )}
    >
      {/* Tone accent along the top */}
      <span className={cn("absolute inset-x-0 top-0 h-1", TONE_DOT[tone], !active && "opacity-80")} />

      <span className="flex items-center justify-between gap-2">
        <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset", TONE_SOFT[tone])}>
          <span className={cn("h-1.5 w-1.5 rounded-full", TONE_DOT[tone])} />
          {label}
        </span>
        {active && <Check className="h-4 w-4 text-brand-600" strokeWidth={2.5} />}
      </span>

      <span className="mt-3 block font-display text-[28px] font-bold leading-none text-slate-900 tabular">{value}</span>
      {sub && (
        <span className="mt-2 block border-t border-dashed border-slate-200 pt-2 text-xs font-medium text-slate-500 tabular">{sub}</span>
      )}
    </button>
  );
}

/* =====================================================================
   TABLES
   ===================================================================== */

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return (
    <thead>
      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">{children}</tr>
    </thead>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return <th className={cn("whitespace-nowrap px-4 py-3 first:pl-5 last:pr-5", className)}>{children}</th>;
}

export function Tr({ children, onClick, className }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <tr onClick={onClick} className={cn("transition-colors hover:bg-slate-50", onClick && "cursor-pointer", className)}>
      {children}
    </tr>
  );
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cn("px-4 py-3.5 align-middle first:pl-5 last:pr-5", className)}>{children}</td>;
}

export function GroupRow({ colSpan, tone, label, meta }: { colSpan: number; tone: Tone; label: string; meta?: string }) {
  return (
    <tr className="bg-slate-50/70">
      <td colSpan={colSpan} className="px-5 py-2">
        <GroupLabel tone={tone} label={label} meta={meta} />
      </td>
    </tr>
  );
}

/** Two-line cell: main text + small grey text */
export function Cell({ title, sub, href }: { title: ReactNode; sub?: ReactNode; href?: string }) {
  return (
    <div className="min-w-0">
      {href ? (
        <Link href={href} onClick={(e) => e.stopPropagation()} className="whitespace-nowrap font-medium text-slate-900 hover:text-brand-700">
          {title}
        </Link>
      ) : (
        <p className="font-medium text-slate-900">{title}</p>
      )}
      {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

/* =====================================================================
   PAGINATION
   ===================================================================== */

export const PAGE_SIZES = [10, 25, 50] as const;

/**
 * Splits a list into pages. `resetKey` = anything describing the current filters;
 * when it changes we go back to page 1.
 */
export function usePagination<T>(items: T[], resetKey = "", initialSize = 10) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(initialSize);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(page, pages);

  useEffect(() => setPage(1), [resetKey, size]);

  return {
    pageItems: items.slice((current - 1) * size, current * size),
    page: current,
    pages,
    size,
    total: items.length,
    setPage,
    setSize,
  };
}

/** "Rows: 10 / 25 / 50" picker, shown at the top-right of a list */
export function RowsPerPage({ size, setSize }: { size: number; setSize: (n: number) => void }) {
  return (
    <label className="flex shrink-0 items-center gap-2 text-sm text-slate-500">
      Rows
      <select
        value={size}
        onChange={(e) => setSize(Number(e.target.value))}
        className="h-9 rounded-lg border border-slate-300 bg-white py-0 pl-2.5 pr-8 text-sm text-slate-700 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
      >
        {PAGE_SIZES.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Page numbers with "…" gaps: 1 … 4 5 6 … 12 */
function pageList(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = Array.from(set).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

export function Pagination({
  page,
  pages,
  total,
  size,
  setPage,
  noun = "items",
}: {
  page: number;
  pages: number;
  total: number;
  size: number;
  setPage: (n: number) => void;
  setSize: (n: number) => void;
  noun?: string;
}) {
  if (total === 0) return null;
  const from = (page - 1) * size + 1;
  const to = Math.min(page * size, total);
  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="text-slate-500">
        <span>
          Showing <b className="font-medium text-slate-900 tabular">{from}</b>–<b className="font-medium text-slate-900 tabular">{to}</b> of{" "}
          <b className="font-medium text-slate-900 tabular">{total}</b> {noun}
        </span>
      </div>

      {pages > 1 && (
        <nav className="flex items-center gap-1" aria-label="Pagination">
          <Button size="icon" variant="ghost" onClick={() => setPage(page - 1)} disabled={page === 1} aria-label="Previous page">
            <ChevronLeft />
          </Button>
          {pageList(page, pages).map((n, i) =>
            n === "gap" ? (
              <span key={`gap-${i}`} className="px-1 text-slate-400">
                …
              </span>
            ) : (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                aria-current={n === page ? "page" : undefined}
                className={cn(
                  "h-8 min-w-8 rounded-md px-2 text-sm font-medium tabular transition-colors",
                  n === page ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {n}
              </button>
            )
          )}
          <Button size="icon" variant="ghost" onClick={() => setPage(page + 1)} disabled={page === pages} aria-label="Next page">
            <ChevronRight />
          </Button>
        </nav>
      )}
    </div>
  );
}

/* =====================================================================
   FEEDBACK & MISC
   ===================================================================== */

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className={cn("animate-fade-up flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl", wide ? "sm:max-w-3xl" : "sm:max-w-lg")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X />
          </Button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      {icon && <div className="mb-3 text-slate-300 [&_svg]:h-10 [&_svg]:w-10">{icon}</div>}
      <p className="font-medium text-slate-700">{title}</p>
      {text && <p className="mt-1 text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Avatar({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const letters = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-brand-50 font-semibold text-brand-700 ring-1 ring-brand-100",
        size === "sm" && "h-8 w-8 text-xs",
        size === "md" && "h-9 w-9 text-sm",
        size === "lg" && "h-14 w-14 text-lg",
        className
      )}
    >
      {letters || "?"}
    </span>
  );
}

/** Label / value rows (profile details etc.) */
export function DetailList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-slate-100 text-sm">
      {items.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 px-5 py-2.5">
          <dt className="text-slate-500">{k}</dt>
          <dd className="text-right text-slate-800">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Horizontal progress bar with label and value */
export function BarRow({ label, value, pct, tone = "brand" }: { label: ReactNode; value: ReactNode; pct: number; tone?: Tone }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
        <span className="min-w-0 truncate text-slate-700">{label}</span>
        <span className="font-medium text-slate-900 tabular">{value}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100">
        <div className={cn("h-2 rounded-full transition-all", TONE_DOT[tone])} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
      </div>
    </div>
  );
}

/* =====================================================================
   STAT CARD (dashboard / reports)
   ===================================================================== */

const STAT_GRADIENT: Record<Tone, string> = {
  neutral: "from-slate-500 to-slate-700 shadow-slate-500/25",
  brand: "from-brand-500 to-brand-700 shadow-brand-500/30",
  success: "from-emerald-500 to-emerald-700 shadow-emerald-500/30",
  warning: "from-amber-400 to-amber-600 shadow-amber-500/30",
  danger: "from-red-500 to-red-700 shadow-red-500/30",
  info: "from-sky-500 to-sky-700 shadow-sky-500/30",
};

export function StatCard({ label, value, hint, icon, tone, href }: { label: string; value: ReactNode; hint?: string; icon: ReactNode; tone: Tone; href?: string }) {
  const body = (
    <div
      className={cn(
        "group relative h-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-200",
        href && "hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/70"
      )}
    >
      <div className={cn("absolute inset-x-0 top-0 z-10 h-1", TONE_DOT[tone])} />

      <div className="relative flex items-start justify-between gap-3">
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg [&_svg]:h-5 [&_svg]:w-5", STAT_GRADIENT[tone])}>{icon}</div>
        {href && (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-400 ring-1 ring-slate-200 transition-colors group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="relative mt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <p className={cn("mt-1 font-display text-3xl font-bold tabular", tone === "neutral" || tone === "brand" ? "text-slate-900" : TONE_TEXT[tone])}>{value}</p>
        {hint && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <Dot tone={tone} className="h-1.5 w-1.5" />
            {hint}
          </p>
        )}
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  );
}
