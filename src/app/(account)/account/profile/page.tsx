import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

export default async function AccountProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-900">Sign in to view Profile</h1>
        <Link href="/sign-in" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-xs font-bold uppercase text-primary-foreground">
          Sign In
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
        PROFILE &amp; SECURITY
      </span>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
        Account Settings
      </h1>

      <div className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <p className="font-mono text-xs text-slate-500">Name</p>
          <p className="text-base font-semibold text-slate-900">{user.name}</p>
        </div>
        <div>
          <p className="font-mono text-xs text-slate-500">Email</p>
          <p className="text-base font-semibold text-slate-900">{user.email}</p>
        </div>
        <div className="flex items-center gap-2 pt-2 font-mono text-xs text-primary">
          <ShieldCheck className="h-4 w-4" />
          Protected by Clerk Email OTP &amp; Google OAuth
        </div>
      </div>
    </section>
  );
}
