import { Queue } from "bullmq";
import { redis } from "../lib/redis";

/**
 * Handles: thumbnail generation, WebP/AVIF optimization, video transcode,
 * EXIF extraction, reverse geocoding — see "Background Jobs" list.
 */
export const mediaQueue = new Queue("media-processing", { connection: redis });
