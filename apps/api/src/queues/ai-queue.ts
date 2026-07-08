import { Queue } from "bullmq";
import { redis } from "../lib/redis";

/** Handles the four AI endpoints — journal drafts, captions, summaries, insights. */
export const aiQueue = new Queue("ai-processing", { connection: redis });
