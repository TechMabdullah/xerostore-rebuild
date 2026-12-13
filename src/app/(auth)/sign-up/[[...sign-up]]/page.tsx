"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import { AlertTriangle, Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mapClerkError, type MascotState } from "@/lib/clerk-errors";
import { cn } from "@/lib/utils";

function getPasswordStrength(pw: string): {
  score: number;
  label: string;
  color: string;
} {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score, label: "Weak", color: "bg-destructive" };
  if (score === 2) return { score, label: "Fair", color: "bg-amber-400" };
  if (score === 3) return { score, label: "Good", color: "bg-sky-400" };
  return { score, label: "Strong", color: "bg-primary" };
}

function SignUpFormWithClerk() {
  const router = useRouter();
  const { signUp, fetchStatus } = useSignUp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [submitting, setSubmitting] = useState(false);

  const strength = getPasswordStrength(password);

  const handleGoogle = async () => {
    setErrorMsg("");
    setMascotState("thinking");
    try {
      await signUp.sso({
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
    if (submitting) return;

    if (!email.includes("@") || password.length < 8) {
      setMascotState("wrong_password");
      setErrorMsg("Enter a valid email and a password of at least 8 characters.");
      return;
    }

    setErrorMsg("");
    setSubmitting(true);
    setMascotState("thinking");

    try {
      const [firstName, ...rest] = name.trim().split(" ");
      const res = await signUp.password({
        emailAddress: email,
        password,
        firstName: firstName || undefined,
        lastName: rest.join(" ") || undefined,
      });

      if (res.error) {
        const mapped = mapClerkError({ errors: [res.error] });
        setMascotState(mapped.reaction);
        setErrorMsg(mapped.message);
        setSubmitting(false);
        return;
      }

      await signUp.verifications.sendEmailCode();
      setMascotState("success");
      window.setTimeout(() => router.push("/verify-otp"), 700);
    } catch (err) {
      const mapped = mapClerkError(err);
      setMascotState(mapped.reaction);
      setErrorMsg(mapped.message);
      setSubmitting(false);
    }
  };

  const isBusy = submitting || fetchStatus === "fetching";

  return (
    <AuthShell
      title="Create your account"
      subtitle="Unlock instant plans, order tracking, wallet top-ups, and warranty support."
      mascotState={mascotState}
      emailLength={email.length}
    >
      <button
        type="button"
        onClick={handleGoogle}
        disabled={isBusy}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/5 text-sm font-medium text-foreground transition-colors hover:border-primary/60"
      >
        Sign up with Google
      </button>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          or email
        </span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="signup-name">Full Name</Label>
          <Input
            id="signup-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Zain Khan"
            className="h-11 border-white/15 bg-background/60"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="signup-email">Email</Label>
          <Input
            id="signup-email"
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
          <Label htmlFor="signup-password">Password</Label>
          <div className="relative">
            <Input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onFocus={() =>
                setMascotState(showPassword ? "password_visible" : "password_hidden")
              }
              onBlur={() => setMascotState("idle")}
              onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 characters"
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
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Password strength meter */}
          {password.length > 0 && (
            <div className="space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={cn(
                    "h-full transition-all duration-300",
                    strength.color,
                  )}
                  style={{ width: `${(strength.score / 4) * 100}%` }}
                />
              </div>
              <p className="font-mono text-[10px] text-muted-foreground">
                Strength: {strength.label}
              </p>
            </div>
          )}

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
          </div>
        )}

        <button
          type="submit"
          disabled={isBusy}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60"
        >
          {isBusy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

function SignUpFallback() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const strength = getPasswordStrength(password);

  return (
    <AuthShell
      title="Create your account"
      subtitle="Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in .env.local to activate live Clerk sign-up + OTP."
      mascotState={mascotState}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="demo-su-pw">Password Strength Preview</Label>
          <div className="relative">
            <Input
              id="demo-su-pw"
              type={showPassword ? "text" : "password"}
              value={password}
              onFocus={() =>
                setMascotState(showPassword ? "password_visible" : "password_hidden")
              }
              onBlur={() => setMascotState("idle")}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Type to test strength meter..."
              className="h-11 border-white/15 bg-background/60 pr-11"
            />
            <button
              type="button"
              onClick={() => {
                const next = !showPassword;
                setShowPassword(next);
                setMascotState(next ? "password_visible" : "password_hidden");
              }}
              aria-label="Toggle password"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {password && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={cn("h-full transition-all duration-300", strength.color)}
                style={{ width: `${(strength.score / 4) * 100}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </AuthShell>
  );
}

export default function SignUpPage() {
  const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return hasClerk ? <SignUpFormWithClerk /> : <SignUpFallback />;
}
