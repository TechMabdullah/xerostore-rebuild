import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";
import path from "path";

const ALLOWED_PROOF_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const MAX_PROOF_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured.",
    );
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getBucketName(): string {
  return process.env.SUPABASE_PRIVATE_BUCKET || "zerokhann-private";
}

/**
 * Validates an uploaded proof or ticket attachment and stores it under a randomized key
 * inside the private Supabase Storage bucket.
 */
export async function uploadPrivateProof(
  file: File,
  folder: "proofs" | "tickets" | "services",
): Promise<string> {
  if (!ALLOWED_PROOF_MIME_TYPES.has(file.type)) {
    throw new Error(
      "Unsupported file type. Allowed: JPG, PNG, WEBP, or PDF.",
    );
  }
  if (file.size > MAX_PROOF_SIZE_BYTES) {
    throw new Error("File exceeds the 5 MB maximum size limit.");
  }

  const ext = path.extname(file.name).toLowerCase() || ".bin";
  const safeExt = /^[.a-z0-9]{2,6}$/.test(ext) ? ext : ".bin";
  const objectKey = `${folder}/${crypto.randomUUID()}${safeExt}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from(getBucketName())
    .upload(objectKey, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  return objectKey;
}

/**
 * Uploads a server-generated buffer (e.g. PDF invoice) to the private Supabase bucket.
 */
export async function uploadPrivateBuffer(
  objectKey: string,
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from(getBucketName())
    .upload(objectKey, buffer, {
      contentType,
      upsert: true,
    });

  if (error) {
    throw new Error(`Storage buffer upload failed: ${error.message}`);
  }
  return objectKey;
}

/**
 * Generates a short-lived signed download URL (default 60 seconds) from private Supabase Storage.
 */
export async function createSignedDownloadUrl(
  objectKey: string,
  expiresInSeconds = 60,
): Promise<string> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(getBucketName())
    .createSignedUrl(objectKey, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(
      `Failed to generate signed URL: ${error?.message || "Unknown error"}`,
    );
  }
  return data.signedUrl;
}
