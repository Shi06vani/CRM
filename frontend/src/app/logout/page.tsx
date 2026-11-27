"use client";

import { ArrowRight, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatedBackdrop, delay } from "@/components/AuthLayout";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth";

const REDIRECT_SECONDS = 6;

export default function LogoutPage() {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const nameRef = useRef<string | null>(null);
  const [left, setLeft] = useState(REDIRECT_SECONDS);

  // Remember the name before clearing the session, then log out
  useEffect(() => {
    if (!ready) return;
    if (user && nameRef.current === null) nameRef.current = user.name.split(" ")[0] ?? "";
    if (user) logout();
  }, [ready, user, logout]);

  useEffect(() => {
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (left <= 0) router.replace("/login");
  }, [left, router]);

  const name = nameRef.current;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-brand-950 px-4 text-white">
      <AnimatedBackdrop />

      <div className="animate-fade-up relative w-full max-w-md rounded-3xl border border-white/10 bg-white/10 p-8 text-center shadow-2xl backdrop-blur-xl sm:p-10">
        {/* Animated check */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <span className="animate-ring-pulse absolute inset-0 rounded-full bg-emerald-400/40" />
          <span className="animate-ring-pulse absolute inset-0 rounded-full bg-emerald-400/30" style={{ animationDelay: "1s" }} />
          <div className="animate-pop relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/40">
            <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
              <path className="animate-draw" d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </div>
        </div>

        <h1 className="animate-fade-up mt-7 text-2xl font-bold sm:text-3xl" style={delay(300)}>
          You&apos;re logged out{name ? `, ${name}` : ""}
        </h1>
        <p className="animate-fade-up mt-2 text-sm text-slate-300" style={delay(400)}>
          Your session has ended safely. See you soon, and happy renewing!
        </p>

        <div className="animate-fade-up mt-8 space-y-3" style={delay(500)}>
          <Link
            href="/login"
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-semibold text-navy-900 shadow-lg transition-all hover:bg-brand-50"
          >
            Log in again <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link href="/signup" className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10">
            <Home className="h-4 w-4" /> Create a new agency account
          </Link>
        </div>

        <div className="animate-fade-up mt-8" style={delay(600)}>
          <div className="h-1 overflow-hidden rounded-full bg-white/10">
            <div className="animate-progress h-full rounded-full bg-gradient-to-r from-brand-300 to-brand-400" style={{ animationDuration: `${REDIRECT_SECONDS}s` }} />
          </div>
          <p className="mt-2 text-xs text-slate-400">Taking you to the login page in {Math.max(left, 0)}s</p>
        </div>
      </div>

      <div className="animate-fade-in absolute bottom-6 flex items-center gap-2 text-xs text-slate-400" style={delay(800)}>
        <Logo size={20} tagline={false} />
      </div>
    </div>
  );
}
