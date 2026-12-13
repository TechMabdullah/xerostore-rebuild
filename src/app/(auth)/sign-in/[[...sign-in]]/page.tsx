"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignIn } from "@clerk/nextjs";
import { AlertTriangle, Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mapClerkError, type MascotState } from "@/lib/clerk-errors";

function SignInFormWithClerk() {
  const router = useRouter();
  const { signIn, fetchStatus } = useSignIn();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const handlePasswordKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLock(e.getModifierState("CapsLock"));
  };

  const handleGoogle = async () => {
    setErrorMsg("");
    setMascotState("thinking");
    try {
      await signIn.sso({
        strategy: "oauth_google",
        redirectUrl: "/sso-callback",
        redirectCallbackUrl: "/account",
      });
    } catch (err) {
      const mapped = mapClerkError(err);
      setMascotState(mapped.reaction);
      setErrorMsg(mapped.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldown > 0 || submitting) return;

    if (!email.includes("@") || password.length < 6) {
      setMascotState("wrong_password");
      setErrorMsg("Enter a valid email and password (at least 6 characters).");
      return;
    }

    setErrorMsg("");
    setSubmitting(true);
    setMascotState("thinking");

    try {
      const result = await signIn.password({
        emailAddress: email,
        password,
      });

      if (result.error) {
        const mapped = mapClerkError({ errors: [result.error] });
        setMascotState(mapped.reaction);
        setErrorMsg(mapped.message);
        if (mapped.cooldownSeconds) setCooldown(mapped.cooldownSeconds);
        window.setTimeout(() => setMascotState("idle"), 2400);
        setSubmitting(false);
        return;
      }

      if (signIn.status === "complete") {
        setMascotState("success");
        await signIn.finalize();
        window.setTimeout(() => router.push("/account"), 950);
      } else {
        setMascotState("idle");
        setErrorMsg("Additional verification required.");
        setSubmitting(false);
      }
    } catch (err) {
      const mapped = mapClerkError(err);
      setMascotState(mapped.reaction);
      setErrorMsg(mapped.message);
      if (mapped.cooldownSeconds) setCooldown(mapped.cooldownSeconds);
      window.setTimeout(() => setMascotState("idle"), 2400);
      setSubmitting(false);
    }
  };

  const isBusy = submitting || fetchStatus === "fetching";

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your active plans, credentials, and wallet."
      mascotState={mascotState}
      emailLength={email.length}
    >
      <button
        type="button"
        onClick={handleGoogle}
        disabled={isBusy}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/5 text-sm font-medium text-foreground transition-colors hover:border-primary/60"
      >
        Continue with Google
      </button>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          or email
        </span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="signin-email">Email</Label>
          <Input
            id="signin-email"
            type="email"
            value={email}
            onFocus={() => setMascotState("typing_email")}
            onBlur={() => setMascotState("idle")}
            onChange={(e) => {
              setEmail(e.target.value);
              setMascotState("typing_email");
            }}
            placeholder="you@domain.com"
            className="h-11 border-white/15 bg-background/60"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="signin-password">Password</Label>
          <div className="relative">
            <Input
              id="signin-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onFocus={() =>
                setMascotState(showPassword ? "password_visible" : "password_hidden")
              }
              onBlur={() => setMascotState("idle")}
              onKeyUp={handlePasswordKey}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 border-white/15 bg-background/60 pr-11"
              required
            />
            <button
              type="button"
              onClick={() => {
                const next = !showPassword;
                setShowPassword(next);
                setMascotState(next ? "password_visible" : "password_hidden");
              }}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {capsLock && (
            <p className="inline-flex items-center gap-1.5 font-mono text-xs text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5" />
              Caps Lock is on
            </p>
          )}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive"
          >
            {errorMsg}
            {cooldown > 0 && (
              <span className="ml-2 font-mono font-bold">({cooldown}s)</span>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={isBusy || cooldown > 0}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60"
        >
          {isBusy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : cooldown > 0 ? (
            `Wait ${cooldown}s`
          ) : (
            "Sign In"
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        New to ZEROKHANN?{" "}
        <Link href="/sign-up" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

function SignInFallback() {
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mascotState, setMascotState] = useState<MascotState>("idle");

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in .env.local to activate live Clerk sign-in."
      mascotState={mascotState}
      emailLength={email.length}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="demo-email">Email</Label>
          <Input
            id="demo-email"
            type="email"
            value={email}
            onFocus={() => setMascotState("typing_email")}
            onBlur={() => setMascotState("idle")}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="h-11 border-white/15 bg-background/60"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="demo-pw">Password</Label>
          <div className="relative">
            <Input
              id="demo-pw"
              type={showPassword ? "text" : "password"}
              onFocus={() =>
                setMascotState(showPassword ? "password_visible" : "password_hidden")
              }
              onBlur={() => setMascotState("idle")}
              placeholder="••••••••"
              className="h-11 border-white/15 bg-background/60 pr-11"
            />
            <button
              type="button"
              onClick={() => {
                const next = !showPassword;
                setShowPassword(next);
                setMascotState(next ? "password_visible" : "password_hidden");
              }}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <p className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 font-mono text-xs text-primary">
          Clerk keys not configured yet — mascot interactions are live for preview.
        </p>
      </div>
    </AuthShell>
  );
}

export default function SignInPage() {
  const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return hasClerk ? <SignInFormWithClerk /> : <SignInFallback />;
}
