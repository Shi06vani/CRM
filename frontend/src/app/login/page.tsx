"use client";

import { ArrowRight, Info, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthField, AuthLayout, MobileBrand, SubmitButton, delay } from "@/components/AuthLayout";
import { Checkbox } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(0);
  const [forgotMsg, setForgotMsg] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = "Enter a valid email address";
    if (password.length < 6) errs.password = "Password must be at least 6 characters";
    setErrors(errs);
    if (Object.keys(errs).length) {
      setShake((n) => n + 1);
      return;
    }
    setLoading(true);
    await login(email.trim());
    router.replace("/");
  };

  return (
    <AuthLayout>
      <MobileBrand />
      <div className="animate-fade-up" style={delay(50)}>
        <p className="text-sm font-semibold text-brand-600">Welcome back 👋</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Log in to your account</h1>
        <p className="mt-2 text-sm text-slate-500">Check today&apos;s renewals and follow-ups in one place.</p>
      </div>

      <form key={shake} onSubmit={submit} noValidate className={cn("mt-8 space-y-5", shake > 0 && "animate-shake")}>
        <div className="animate-fade-up" style={delay(150)}>
          <AuthField label="Email" icon={<Mail />} type="email" autoComplete="email" placeholder="you@agency.com" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        </div>
        <div className="animate-fade-up" style={delay(230)}>
          <AuthField label="Password" icon={<Lock />} type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        </div>

        <div className="animate-fade-up flex items-center justify-between text-sm" style={delay(300)}>
          <Checkbox checked={remember} onChange={setRemember} label="Remember me" />
          <button type="button" onClick={() => setForgotMsg(true)} className="font-medium text-brand-600 hover:text-brand-700">
            Forgot password?
          </button>
        </div>
        {forgotMsg && (
          <p className="animate-fade-up rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-800">
            Password reset by email will work once the backend is connected.
          </p>
        )}

        <div className="animate-fade-up" style={delay(380)}>
          <SubmitButton loading={loading}>
            Log in <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </SubmitButton>
        </div>
      </form>

      <p className="animate-fade-up mt-6 text-center text-sm text-slate-500" style={delay(460)}>
        New to BimaDesk?{" "}
        <Link href="/signup" className="font-semibold text-brand-600 hover:text-brand-700">
          Start free trial
        </Link>
      </p>

      <div className="animate-fade-up mt-8 flex gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-600" style={delay(540)}>
        <Info className="h-4 w-4 shrink-0" />
        Demo mode: any email and a 6+ character password will log you in. Real login comes with the backend.
      </div>
    </AuthLayout>
  );
}
