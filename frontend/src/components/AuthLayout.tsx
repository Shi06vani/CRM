"use client";

import { BellRing, CalendarClock, Check, CheckCircle2, Eye, EyeOff, MessageCircle, TrendingUp } from "lucide-react";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { Button } from "./ui";

/** Stagger helper for fade-up children */
export const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

export function AnimatedBackdrop({ dark = true }: { dark?: boolean }) {
  return (
    <>
      <div
        className={cn("pointer-events-none absolute inset-0", dark ? "opacity-[0.08]" : "opacity-[0.5]")}
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, ${dark ? "white" : "#cbd5e1"} 1px, transparent 0)`,
          backgroundSize: "24px 24px",
        }}
      />
      <div className={cn("animate-blob pointer-events-none absolute -left-20 top-10 h-80 w-80 rounded-full blur-3xl", dark ? "bg-brand-500/40" : "bg-brand-200/60")} />
      <div className={cn("animate-blob pointer-events-none absolute -right-24 top-1/3 h-96 w-96 rounded-full blur-3xl", dark ? "bg-brand-400/25" : "bg-brand-100/60")} style={{ animationDelay: "-5s" }} />
      <div className={cn("animate-blob pointer-events-none absolute bottom-0 left-1/4 h-72 w-72 rounded-full blur-3xl", dark ? "bg-emerald-400/20" : "bg-emerald-200/50")} style={{ animationDelay: "-9s" }} />
    </>
  );
}

function Showcase() {
  return (
    <div className="relative hidden overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-brand-950 text-white lg:flex lg:w-[52%] lg:flex-col lg:justify-between lg:p-12">
      <AnimatedBackdrop />

      {/* Brand */}
      <div className="animate-fade-up relative">
        <Logo size={40} />
      </div>

      {/* Floating product cards */}
      <div className="relative mx-auto h-[340px] w-full max-w-md">
        <div className="animate-float absolute left-0 top-0 w-72 rounded-2xl border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-400/20 text-sm font-semibold text-brand-200">RS</div>
            <div className="flex-1">
              <p className="text-sm font-semibold">Ramesh Sharma</p>
              <p className="text-xs text-slate-300">Health renewal in 4 days</p>
            </div>
            <CalendarClock className="h-5 w-5 text-brand-300" />
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#25D366]/20 px-3 py-2 text-xs font-medium text-green-200">
            <span className="flex items-center gap-1.5"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp reminder</span>
            <span className="flex items-center gap-1"><Check className="h-3.5 w-3.5" /> Sent</span>
          </div>
        </div>

        <div className="animate-float absolute right-0 top-28 w-64 rounded-2xl border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur-md" style={{ animationDelay: "-2s" }}>
          <p className="text-xs text-slate-300">Premium due this month</p>
          <p className="mt-1 font-display text-2xl font-bold">₹1.4L</p>
          <div className="mt-3 flex h-14 items-end gap-1.5">
            {[40, 65, 45, 80, 55, 95, 70].map((h, i) => (
              <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-brand-500 to-sky-300" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>

        <div className="animate-float absolute bottom-0 left-10 flex items-center gap-2.5 rounded-full border border-emerald-300/20 bg-emerald-400/15 px-4 py-2.5 shadow-xl backdrop-blur-md" style={{ animationDelay: "-4s" }}>
          <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-emerald-400 text-navy-900">
            <span className="animate-ring-pulse absolute inset-0 rounded-full bg-emerald-400" />
            <TrendingUp className="relative h-4 w-4" />
          </span>
          <span className="text-sm font-medium text-emerald-100">Policy renewed, +₹28,500</span>
        </div>
      </div>

      {/* Copy */}
      <div className="relative">
        <h2 className="animate-fade-up text-3xl font-bold leading-tight xl:text-4xl" style={delay(150)}>
          Never miss a{" "}
          <span className="animate-gradient bg-gradient-to-r from-sky-300 via-brand-300 to-sky-300 bg-clip-text text-transparent">renewal</span>{" "}
          again.
        </h2>
        <p className="animate-fade-up mt-3 max-w-md text-slate-300" style={delay(250)}>
          Policies, customers, renewals and follow-ups for insurance agents, in one simple place.
        </p>
        <ul className="mt-6 space-y-2.5">
          {[
            { icon: BellRing, text: "Automatic renewal reminders" },
            { icon: MessageCircle, text: "One-click WhatsApp messages" },
            { icon: CheckCircle2, text: "Family, KYC and policy documents together" },
          ].map((f, i) => (
            <li key={f.text} className="animate-fade-up flex items-center gap-3 text-sm text-slate-200" style={delay(350 + i * 100)}>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
                <f.icon className="h-4 w-4 text-sky-300" />
              </span>
              {f.text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-white">
      <Showcase />
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
        <div className="pointer-events-none absolute inset-0 lg:hidden">
          <AnimatedBackdrop dark={false} />
        </div>
        <div className="relative w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

export function MobileBrand() {
  return (
    <div className="animate-fade-up mb-8 lg:hidden">
      <Logo light size={40} />
    </div>
  );
}

export function AuthField({
  label,
  icon,
  error,
  type = "text",
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; icon: ReactNode; error?: string }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      <span
        className={cn(
          "group flex items-center gap-2.5 rounded-xl border bg-white px-3.5 transition-all focus-within:ring-4",
          error ? "border-red-300 focus-within:border-red-400 focus-within:ring-red-100" : "border-slate-200 focus-within:border-brand-500 focus-within:ring-brand-100"
        )}
      >
        <span className={cn("transition-colors [&>svg]:h-[18px] [&>svg]:w-[18px]", error ? "text-red-400" : "text-slate-400 group-focus-within:text-brand-600")}>{icon}</span>
        <input
          type={isPassword && show ? "text" : type}
          className="w-full bg-transparent py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          {...props}
        />
        {isPassword && (
          <button type="button" onClick={() => setShow((s) => !s)} className="text-slate-400 hover:text-slate-600" aria-label={show ? "Hide password" : "Show password"}>
            {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>
        )}
      </span>
      {error && <span className="animate-fade-in mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

export function SubmitButton({ loading, children }: { loading: boolean; children: ReactNode }) {
  return (
    <Button type="submit" size="lg" block loading={loading} className="group">
      {loading ? "Please wait..." : children}
    </Button>
  );
}
