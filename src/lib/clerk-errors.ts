export type MascotState =
  | "idle"
  | "typing_email"
  | "password_hidden"
  | "password_visible"
  | "thinking"
  | "wrong_password"
  | "unknown_email"
  | "rate_limited"
  | "success"
  | "lost";

export interface MappedClerkError {
  reaction: MascotState;
  message: string;
  cooldownSeconds?: number;
}

interface ClerkErrorLike {
  errors?: Array<{ code?: string; message?: string; longMessage?: string }>;
}

/**
 * Maps real Clerk server error codes to mascot reactions and user-facing messages.
 */
export function mapClerkError(err: unknown): MappedClerkError {
  const clerkErr = err as ClerkErrorLike | undefined;
  const first = clerkErr?.errors?.[0];
  const code = first?.code || "";
  const fallback =
    first?.longMessage || first?.message || "Something went wrong. Please try again.";

  switch (code) {
    case "form_password_incorrect":
      return {
        reaction: "wrong_password",
        message: "Incorrect password. Double-check and try again.",
      };
    case "form_identifier_not_found":
      return {
        reaction: "unknown_email",
        message: "We couldn't find an account with that email.",
      };
    case "form_code_incorrect":
    case "verification_expired":
    case "verification_failed":
      return {
        reaction: "wrong_password",
        message:
          code === "verification_expired"
            ? "That code has expired. Request a fresh one."
            : "Invalid verification code. Please check the 6 digits.",
      };
    case "too_many_requests":
    case "rate_limit_exceeded":
      return {
        reaction: "rate_limited",
        message: "Too many attempts. Please wait before trying again.",
        cooldownSeconds: 45,
      };
    case "form_identifier_exists":
      return {
        reaction: "unknown_email",
        message: "An account with this email already exists. Try signing in.",
      };
    case "form_password_pwned":
    case "form_password_length_too_short":
      return {
        reaction: "wrong_password",
        message: fallback,
      };
    default:
      return {
        reaction: "wrong_password",
        message: fallback,
      };
  }
}
