"use client";

import { ArrowRight, Building2, Lock, Mail, Phone, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthField, AuthLayout, MobileBrand, SubmitButton, delay } from "@/components/AuthLayout";
import { Badge, Checkbox } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const STRENGTH = [
  { label: "Too weak", bar: "bg-red-500", text: "text-red-600" },
  { label: "Weak", bar: "bg-red-500", text: "text-red-600" },
  { label: "Okay", bar: "bg-amber-500", text: "text-amber-700" },
  { label: "Good", bar: "bg-emerald-500", text: "text-emerald-700" },
  { label: "Strong", bar: "bg-emerald-500", text: "text-emerald-700" },
];

type Form = { agency: string; name: string; phone: string; email: string; password: string };

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [f, setF] = useState<Form>({ agency: "", name: "", phone: "", email: "", password: "" });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Form | "agree", string>>>({});
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(0);
  const set = (k: keyof Form, v: string) => setF((s) => ({ ...s, [k]: v }));
  const pw = strength(f.password);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!f.agency.trim()) errs.agency = "Agency name is required";
    if (!f.name.trim()) errs.name = "Your name is required";
    if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, "").slice(-10))) errs.phone = "Enter a valid 10-digit mobile number";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) errs.email = "Enter a valid email address";
    if (f.password.length < 8) errs.password = "Use at least 8 characters";
    if (!agree) errs.agree = "Please accept the terms to continue";
    setErrors(errs);
    if (Object.keys(errs).length) {
      setShake((n) => n + 1);
      return;
    }
    setLoading(true);
    await signup({ agency: f.agency.trim(), name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() });
    router.replace("/");
  };

  return (
    <AuthLayout>
      <MobileBrand />
      <div className="animate-fade-up" style={delay(50)}>
        <Badge tone="success" dot>
          14 days free, no card needed
        </Badge>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Create your agency account</h1>
        <p className="mt-2 text-sm text-slate-500">Set up in 2 minutes. Add your team and old data later.</p>
      </div>

      <form key={shake} onSubmit={submit} noValidate className={cn("mt-7 space-y-4", shake > 0 && "animate-shake")}>
        <div className="animate-fade-up" style={delay(130)}>
          <AuthField label="Agency name" icon={<Building2 />} placeholder="e.g. Sharma Insurance Services" value={f.agency} onChange={(e) => set("agency", e.target.value)} error={errors.agency} />
        </div>
        <div className="animate-fade-up grid grid-cols-1 gap-4 sm:grid-cols-2" style={delay(200)}>
          <AuthField label="Your name" icon={<User />} autoComplete="name" placeholder="Full name" value={f.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
          <AuthField label="Mobile" icon={<Phone />} inputMode="tel" autoComplete="tel" placeholder="10-digit number" value={f.phone} onChange={(e) => set("phone", e.target.value)} error={errors.phone} />
        </div>
        <div className="animate-fade-up" style={delay(270)}>
          <AuthField label="Work email" icon={<Mail />} type="email" autoComplete="email" placeholder="you@agency.com" value={f.email} onChange={(e) => set("email", e.target.value)} error={errors.email} />
        </div>
        <div className="animate-fade-up" style={delay(340)}>
          <AuthField label="Password" icon={<Lock />} type="password" autoComplete="new-password" placeholder="At least 8 characters" value={f.password} onChange={(e) => set("password", e.target.value)} error={errors.password} />
          {f.password && (
            <div className="animate-fade-in mt-2">
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className={cn("h-full rounded-full transition-all duration-500", STRENGTH[pw].bar)} style={{ width: i < pw ? "100%" : "0%" }} />
                  </div>
                ))}
              </div>
              <p className={cn("mt-1 text-xs font-medium", STRENGTH[pw].text)}>{STRENGTH[pw].label}</p>
            </div>
          )}
        </div>

        <div className="animate-fade-up" style={delay(410)}>
          <Checkbox
            checked={agree}
            onChange={setAgree}
            label={
              <>
                I agree to the <span className="font-medium text-brand-600">Terms of Service</span> and{" "}
                <span className="font-medium text-brand-600">Privacy Policy</span>
              </>
            }
          />
          {errors.agree && <p className="animate-fade-in mt-1 text-xs font-medium text-red-600">{errors.agree}</p>}
        </div>

        <div className="animate-fade-up pt-1" style={delay(480)}>
          <SubmitButton loading={loading}>
            Create account <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </SubmitButton>
        </div>
      </form>

      <p className="animate-fade-up mt-6 text-center text-sm text-slate-500" style={delay(560)}>
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
