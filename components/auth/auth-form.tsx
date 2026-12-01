"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isLogin = mode === "login";
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (!isLogin && name.trim().length < 2) errors.name = "Please enter your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errors.email = "Enter a valid email address";
    if (isLogin && password.length === 0) errors.password = "Enter your password";
    if (!isLogin && password.length < 8)
      errors.password = "Password must be at least 8 characters";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isLogin ? { email, password } : { name, email, password }
        ),
      });
      const payload = await response.json();

      if (!response.ok) {
        setError(payload.error ?? "Something went wrong. Please try again.");
        if (payload.fieldErrors) setFieldErrors(payload.fieldErrors);
        return;
      }

      toast.success(isLogin ? "Welcome back!" : "Account created. Let's set up your plan.");
      router.push(payload.data?.onboarded ? "/dashboard" : "/onboarding");
      router.refresh();
    } catch {
      setError("Could not connect. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const strength = Math.min(
    4,
    (password.length >= 8 ? 1 : 0) +
      (/[A-Z]/.test(password) ? 1 : 0) +
      (/[0-9]/.test(password) ? 1 : 0) +
      (/[^A-Za-z0-9]/.test(password) ? 1 : 0)
  );

  return (
    <div>
      <h1 className="font-display text-[28px] font-bold tracking-tight text-ink-950 dark:text-white">
        {isLogin ? "Welcome back" : "Create your account"}
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-500 dark:text-ink-300">
        {isLogin
          ? "Sign in to pick up where you left off."
          : "A few details and we'll build your personalised plan."}
      </p>

      {error ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[12px] font-medium text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
        {!isLogin ? (
          <div>
            <Label htmlFor="name">Full name</Label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <Input
                id="name"
                name="name"
                autoComplete="name"
                placeholder="e.g. Ayesha Khan"
                className="pl-10"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={Boolean(fieldErrors.name)}
              />
            </div>
            {fieldErrors.name ? (
              <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {fieldErrors.name}
              </p>
            ) : null}
          </div>
        ) : null}

        <div>
          <Label htmlFor="email">Email address</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="pl-10"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
            />
          </div>
          {fieldErrors.email ? (
            <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isLogin ? "current-password" : "new-password"}
              placeholder={isLogin ? "Your password" : "At least 8 characters"}
              className="pl-10 pr-11"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {fieldErrors.password ? (
            <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              {fieldErrors.password}
            </p>
          ) : null}
          {!isLogin && password.length > 0 ? (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      index < strength
                        ? strength <= 1
                          ? "bg-rose-400"
                          : strength === 2
                            ? "bg-amber-400"
                            : strength === 3
                              ? "bg-brand-400"
                              : "bg-brand-600"
                        : "bg-ink-100 dark:bg-white/10"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[10px] font-medium text-ink-400">
                {strength <= 1 ? "Weak" : strength === 2 ? "Fair" : strength === 3 ? "Good" : "Strong"}
              </span>
            </div>
          ) : null}
        </div>

        <Button type="submit" className="w-full" loading={loading} size="lg">
          {isLogin ? "Sign in" : "Create account"}
          {!loading ? <ArrowRight className="h-4 w-4" /> : null}
        </Button>
      </form>

      {!isLogin ? (
        <p className="mt-3 text-center text-[11px] leading-relaxed text-ink-400 dark:text-ink-500">
          By creating an account you agree that Vitalis provides general wellness estimates,
          not medical advice.
        </p>
      ) : null}

      <p className="mt-6 text-center text-[13px] text-ink-500 dark:text-ink-300">
        {isLogin ? "New to Vitalis?" : "Already have an account?"}{" "}
        <Link
          href={isLogin ? "/register" : "/login"}
          className="font-semibold text-brand-700 hover:underline dark:text-brand-300"
        >
          {isLogin ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </div>
  );
}
