import { S3Client, DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "./env";

// Cloudflare R2 is S3-compatible — point the SDK at the account-scoped endpoint.
export const r2 = new S3Client({
  region: "auto",
  endpoint: env.R2_ACCOUNT_ID
    ? `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`
    : undefined,
  credentials: {
    accessKeyId: env.R2_ACCESS_KEY_ID ?? "",
    secretAccessKey: env.R2_SECRET_ACCESS_KEY ?? "",
  },
});

const PRESIGN_EXPIRY_SECONDS = 15 * 60; // 15 minutes — matches the security doc

/**
 * Mint a presigned PUT URL so the client uploads directly to R2,
 * bypassing the API for binary transfer (see architecture: media pipeline).
 */
export async function getUploadUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });
  const url = await getSignedUrl(r2, command, { expiresIn: PRESIGN_EXPIRY_SECONDS });
  return { url, key, expiresIn: PRESIGN_EXPIRY_SECONDS };
}

export async function deleteObject(key: string) {
  await r2.send(new DeleteObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key: key }));
}

export function buildKey(parts: {
  scope: "users" | "trips";
  scopeId: string;
  category: "avatar" | "photos" | "videos" | "thumbnails" | "gpx" | "receipts" | "exports";
  filename: string;
}) {
  const { scope, scopeId, category, filename } = parts;
  if (scope === "users") {
    return `users/${scopeId}/${filename}`;
  }
  return `trips/${scopeId}/${category}/${filename}`;
}

export function publicUrl(key: string) {
  return env.R2_PUBLIC_URL ? `${env.R2_PUBLIC_URL}/${key}` : key;
}
