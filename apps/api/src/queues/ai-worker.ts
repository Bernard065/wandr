import { Worker, type Job } from "bullmq";
import { redis } from "../lib/redis";
import { prisma } from "../lib/prisma";
import { env } from "../lib/env";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-6";

async function callClaude(systemPrompt: string, userPrompt: string): Promise<string> {
  if (!env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not configured.");
  }

  const res = await fetch(ANTHROPIC_API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 800,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  if (!res.ok) {
    throw new Error(`Claude API error: ${res.status} ${await res.text()}`);
  }

  const data = (await res.json()) as { content?: Array<{ text?: string }> };
  return data.content?.[0]?.text ?? "";
}

async function generateJournal(job: Job<{ tripId: string; locationId?: string; userId: string }>) {
  const trip = await prisma.trip.findUnique({
    where: { id: job.data.tripId },
    include: { locations: true, tripActivities: { include: { activity: true } } },
  });
  if (!trip) return;

  type TripWithRelations = typeof trip;

  const location = job.data.locationId
    ? trip.locations.find((l: TripWithRelations["locations"][number]) => l.id === job.data.locationId)
    : trip.locations[0];

  const activities = trip.tripActivities
    .map((ta: TripWithRelations["tripActivities"][number]) => ta.activity.name)
    .join(", ");

  const draft = await callClaude(
    "You are a warm, evocative travel journal writer. Write a first-person journal entry of 100-150 words based on the trip details given. Avoid cliches, be specific and sensory.",
    `Trip: ${trip.title}\nLocation: ${location?.name ?? "unknown"}, ${location?.country ?? ""}\nActivities: ${activities || "none recorded"}\nWrite today's journal entry.`
  );

  await prisma.journal.create({
    data: {
      tripId: trip.id,
      locationId: location?.id,
      content: draft,
      aiGenerated: true,
    },
  });
}

async function generatePhotoCaption(job: Job<{ photoId: string }>) {
  const photo = await prisma.photo.findUnique({ where: { id: job.data.photoId } });
  if (!photo) return;

  const caption = await callClaude(
    "Write a short, specific photo caption (under 15 words) based on the metadata given. No hashtags, no emoji.",
    `Photo taken at: lat ${photo.latitude}, lng ${photo.longitude}. Camera: ${photo.camera ?? "unknown"}.`
  );

  await prisma.photo.update({ where: { id: photo.id }, data: { caption } });
}

async function generateTripSummary(job: Job<{ tripId: string; userId: string }>) {
  const trip = await prisma.trip.findUnique({
    where: { id: job.data.tripId },
    include: { locations: true, journals: true } as any,
  });
  if (!trip) return;

  const journals = await prisma.journal.findMany({ where: { tripId: trip.id } });
  const journalText = (journals as Array<{ content: string }>).map((j) => j.content).join("\n\n");

  const summary = await callClaude(
    "Write a warm 150-200 word narrative summary of this trip, weaving together the journal excerpts into one cohesive shareable story.",
    `Trip: ${trip.title}\nJournal entries:\n${journalText || "none recorded"}`
  );

  await prisma.journal.create({
    data: { tripId: trip.id, title: "Trip summary", content: summary, aiGenerated: true },
  });
}

async function generateTravelInsights(job: Job<{ userId: string }>) {
  // Placeholder aggregate — a real implementation queries Statistics
  // materialized views (countries, seasons, spend) and feeds them to Claude.
  const insight = await callClaude(
    "Generate one short, specific, personalized travel insight sentence based on aggregate stats.",
    "User has 14 countries visited, most trips in March and August, highest spend in Tanzania."
  );

  await prisma.notification.create({
    data: {
      userId: job.data.userId,
      title: "New travel insight",
      message: insight,
      type: "SYSTEM",
    },
  });
}

export const aiWorker = new Worker(
  "ai-processing",
  async (job: Job) => {
    switch (job.name) {
      case "generate-journal":
        return generateJournal(job as any);
      case "photo-caption":
        return generatePhotoCaption(job as any);
      case "trip-summary":
        return generateTripSummary(job as any);
      case "travel-insights":
        return generateTravelInsights(job as any);
    }
  },
  { connection: redis, concurrency: 2 }
);

aiWorker.on("failed", (job, err) => {
  console.error(`AI job ${job?.id} (${job?.name}) failed:`, err.message);
});
