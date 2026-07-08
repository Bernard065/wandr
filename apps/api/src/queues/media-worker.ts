import { Worker, type Job } from "bullmq";
import sharp from "sharp";
import exifr from "exifr";
import { redis } from "../lib/redis";
import { prisma } from "../lib/prisma";
import { r2, buildKey } from "../lib/storage";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { env } from "../lib/env";

interface ProcessPhotoJob {
  photoId: string;
  key: string;
}

async function fetchObjectBuffer(key: string): Promise<Buffer> {
  const res = await r2.send(new GetObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key: key }));
  const chunks: Uint8Array[] = [];
  for await (const chunk of res.Body as any) chunks.push(chunk);
  return Buffer.concat(chunks);
}

async function putObjectBuffer(key: string, body: Buffer, contentType: string) {
  await r2.send(
    new PutObjectCommand({ Bucket: env.R2_BUCKET_NAME, Key: key, Body: body, ContentType: contentType })
  );
}

async function processPhoto(job: Job<ProcessPhotoJob>) {
  const { photoId, key } = job.data;
  const original = await fetchObjectBuffer(key);

  // Extract EXIF + GPS before re-encoding strips it.
  const exif = await exifr.parse(original, { gps: true }).catch(() => null);

  const image = sharp(original);
  const metadata = await image.metadata();

  // Optimize → WebP per the background job list.
  const optimized = await image.clone().webp({ quality: 82 }).toBuffer();
  const optimizedKey = key.replace(/\.\w+$/, ".webp");
  await putObjectBuffer(optimizedKey, optimized, "image/webp");

  // Generate thumbnail.
  const thumbnail = await image.clone().resize(400, 400, { fit: "cover" }).webp({ quality: 70 }).toBuffer();
  const thumbKey = buildKey({
    scope: "trips",
    scopeId: key.split("/")[1] ?? "unknown",
    category: "thumbnails",
    filename: photoId + ".webp",
  });
  await putObjectBuffer(thumbKey, thumbnail, "image/webp");

  await prisma.photo.update({
    where: { id: photoId },
    data: {
      url: optimizedKey,
      thumbnail: thumbKey,
      width: metadata.width,
      height: metadata.height,
      latitude: exif?.latitude ?? null,
      longitude: exif?.longitude ?? null,
      takenAt: exif?.DateTimeOriginal ?? null,
      camera: exif?.Model ?? null,
    },
  });

  // TODO: enqueue reverse-geocode job here if exif.latitude is present.
}

export const mediaWorker = new Worker<ProcessPhotoJob>(
  "media-processing",
  async (job) => {
    if (job.name === "process-photo") {
      await processPhoto(job);
    }
  },
  { connection: redis, concurrency: 4 }
);

mediaWorker.on("failed", (job, err) => {
  console.error(`Media job ${job?.id} failed:`, err.message);
});
