"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import { motion, useReducedMotion } from "framer-motion";
import { Loader2, RefreshCw } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { mapClerkError, type MascotState } from "@/lib/clerk-errors";
import { cn } from "@/lib/utils";

const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_SECONDS = 45;

function OtpForm({
  onVerifyCode,
  onResendCode,
}: {
  onVerifyCode?: (code: string) => Promise<void>;
  onResendCode?: () => Promise<void>;
}) {
  const prefersReduced = useReducedMotion();
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [shakeRow, setShakeRow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const triggerShake = () => {
    if (prefersReduced) return;
    setShakeRow(true);
    window.setTimeout(() => setShakeRow(false), 450);
  };

  const handleChange = (idx: number, value: string) => {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    setErrorMsg("");

    if (clean && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    const focusIdx = Math.min(5, pasted.length);
    inputsRef.current[focusIdx]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || attempts >= MAX_ATTEMPTS) return;

    const code = digits.join("");
    if (code.length < 6) {
      setErrorMsg("Enter all 6 verification digits.");
      setMascotState("wrong_password");
      triggerShake();
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setMascotState("thinking");

    try {
      if (onVerifyCode) {
        await onVerifyCode(code);
      }
      setMascotState("success");
    } catch (err) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      const mapped = mapClerkError(err);
      if (nextAttempts >= MAX_ATTEMPTS) {
        setMascotState("rate_limited");
        setErrorMsg("Maximum OTP attempts reached. Request a new code.");
      } else {
        setMascotState(mapped.reaction);
        setErrorMsg(mapped.message);
      }
      triggerShake();
      window.setTimeout(() => setMascotState("idle"), 2400);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setCooldown(RESEND_COOLDOWN_SECONDS);
    setAttempts(0);
    setErrorMsg("");
    try {
      await onResendCode?.();
    } catch (err) {
      const mapped = mapClerkError(err);
      setErrorMsg(mapped.message);
    }
  };

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Enter the 6-digit email verification code sent to your inbox (email OTP only, no phone required)."
      mascotState={mascotState}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <motion.div
          animate={shakeRow ? { x: [0, -10, 10, -8, 8, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-6 gap-2.5 sm:gap-3"
        >
          {digits.map((digit, idx) => (
            <motion.input
              key={idx}
              ref={(el) => {
                inputsRef.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              aria-label={`OTP digit ${idx + 1}`}
              value={digit}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              className={cn(
                "h-14 w-full rounded-xl border bg-background/70 text-center font-display text-2xl font-bold text-foreground transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30",
                digit ? "border-primary/60" : "border-white/15",
              )}
            />
          ))}
        </motion.div>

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
          disabled={submitting || attempts >= MAX_ATTEMPTS}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground transition-transform hover:scale-[1.01] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying...
            </>
          ) : (
            "Verify Code"
          )}
        </button>

        <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
          <span>
            Attempts: {attempts}/{MAX_ATTEMPTS}
          </span>
          <button
            type="button"
            disabled={cooldown > 0}
            onClick={handleResend}
            className="inline-flex items-center gap-2 font-mono text-xs text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
          </button>
        </div>
      </form>
    </AuthShell>
  );
}

function OtpWithClerk() {
  const router = useRouter();
  const { signUp } = useSignUp();

  return (
    <OtpForm
      onVerifyCode={async (code) => {
        const res = await signUp.verifications.verifyEmailCode({ code });
        if (res.error) {
          throw { errors: [res.error] };
        }
        if (signUp.status === "complete") {
          await signUp.finalize();
          window.setTimeout(() => router.push("/account"), 900);
        }
      }}
      onResendCode={async () => {
        await signUp.verifications.sendEmailCode();
      }}
    />
  );
}

export default function VerifyOtpPage() {
  const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return hasClerk ? <OtpWithClerk /> : <OtpForm />;
}
