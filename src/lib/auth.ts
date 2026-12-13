import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { AuditLog, User } from "@/lib/models";
import type mongoose from "mongoose";

export interface AuthenticatedUser {
  id: mongoose.Types.ObjectId;
  clerkId: string;
  email: string;
  name: string;
  avatarUrl: string;
  role: "customer" | "admin";
  walletBalancePkr: number;
}

/**
 * Resolves the signed-in Clerk user to their MongoDB User document (auto-provisioning on first visit).
 */
export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return null;
  }
  const { userId } = await auth();
  if (!userId) return null;

  await connectDB();
  let dbUser = await User.findOne({ clerkId: userId });

  if (!dbUser) {
    const clerkProfile = await currentUser();
    if (!clerkProfile) return null;

    const primaryEmail =
      clerkProfile.emailAddresses.find(
        (e) => e.id === clerkProfile.primaryEmailAddressId,
      )?.emailAddress ||
      clerkProfile.emailAddresses[0]?.emailAddress ||
      "";

    if (!primaryEmail) return null;

    dbUser = await User.findOneAndUpdate(
      { clerkId: userId },
      {
        $setOnInsert: {
          clerkId: userId,
          email: primaryEmail.toLowerCase(),
          name:
            [clerkProfile.firstName, clerkProfile.lastName]
              .filter(Boolean)
              .join(" ") || "Customer",
          avatarUrl: clerkProfile.imageUrl || "",
          role: "customer",
        },
      },
      { upsert: true, new: true },
    );
  }

  if (!dbUser) return null;

  return {
    id: dbUser._id,
    clerkId: dbUser.clerkId,
    email: dbUser.email,
    name: dbUser.name,
    avatarUrl: dbUser.avatarUrl,
    role: dbUser.role,
    walletBalancePkr: dbUser.walletBalancePkr,
  };
}

/**
 * Ensures an authenticated user exists or throws a structured 401 error.
 */
export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

/**
 * Ensures the authenticated user has admin role or throws 403.
 */
export async function requireAdmin(): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (user.role !== "admin") {
    throw new Error("FORBIDDEN");
  }
  return user;
}

/**
 * Records an immutable audit log entry for every admin mutation.
 */
export async function writeAuditLog(params: {
  actor: AuthenticatedUser;
  action: string;
  targetType: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
}) {
  await connectDB();
  await AuditLog.create({
    actorId: params.actor.id,
    actorEmail: params.actor.email,
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId || "",
    metadata: params.metadata || {},
  });
}
