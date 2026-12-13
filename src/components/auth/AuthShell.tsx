"use client";

import Link from "next/link";
import { MascotSVG } from "@/components/motion/MascotSVG";
import type { MascotState } from "@/lib/clerk-errors";

interface AuthShellProps {
  title: string;
  subtitle: string;
  mascotState: MascotState;
  emailLength?: number;
  children: React.ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  mascotState,
  emailLength = 0,
  children,
}: AuthShellProps) {
  return (
    <section className="mx-auto flex min-h-[calc(100svh-5rem)] max-w-6xl items-center px-6 pt-28 pb-16 sm:px-10">
      <div className="grid w-full grid-cols-1 items-center gap-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-10 lg:grid-cols-12 lg:p-12">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50/70 p-6 lg:col-span-5 lg:min-h-[460px]">
          <MascotSVG
            state={mascotState}
            emailLength={emailLength}
            className="h-36 w-36 sm:h-48 sm:w-48 lg:h-60 lg:w-60"
          />
          <p className="mt-4 text-center font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            XER0KHANN // SECURE ACCESS
          </p>
        </div>

        <div className="lg:col-span-7 lg:pl-6">
          <Link
            href="/"
            className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary hover:underline"
          >
            &larr; Back to store
          </Link>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{subtitle}</p>

          <div className="mt-8">{children}</div>
        </div>
      </div>
    </section>
  );
}
