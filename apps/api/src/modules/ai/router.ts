import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { aiQueue } from "../../queues/ai-queue";

const generateJournalSchema = z.object({
  tripId: z.string().uuid(),
  locationId: z.string().uuid().optional(),
});

const photoCaptionSchema = z.object({
  photoId: z.string().uuid(),
});

const tripSummarySchema = z.object({
  tripId: z.string().uuid(),
});

/**
 * AI endpoints enqueue async jobs rather than calling the model inline —
 * generation can take several seconds, and blocking the request thread
 * would tie up an API pod. The client polls or listens via websocket
 * for completion (see "AI jobs run asynchronously via BullMQ" note).
 */
export default async function aiRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  // POST /ai/generate-journal
  app.post("/generate-journal", async (req, reply) => {
    const input = generateJournalSchema.parse(req.body);

    const trip = await prisma.trip.findUnique({
      where: { id: input.tripId },
      include: {
        locations: true,
        tripActivities: { include: { activity: true } },
      },
    });
    if (!trip) {
      return reply.code(404).send({
        type: "https://wandr.app/errors/trip-not-found",
        title: "Trip not found",
        status: 404,
      });
    }

    const job = await aiQueue.add("generate-journal", {
      tripId: input.tripId,
      locationId: input.locationId,
      userId: req.user.sub,
    });

    return reply.code(202).send({ jobId: job.id, status: "queued" });
  });

  // POST /ai/photo-caption
  app.post("/photo-caption", async (req, reply) => {
    const input = photoCaptionSchema.parse(req.body);

    const photo = await prisma.photo.findUnique({ where: { id: input.photoId } });
    if (!photo) {
      return reply.code(404).send({
        type: "https://wandr.app/errors/photo-not-found",
        title: "Photo not found",
        status: 404,
      });
    }

    const job = await aiQueue.add("photo-caption", { photoId: input.photoId });
    return reply.code(202).send({ jobId: job.id, status: "queued" });
  });

  // POST /ai/trip-summary
  app.post("/trip-summary", async (req, reply) => {
    const input = tripSummarySchema.parse(req.body);
    const job = await aiQueue.add("trip-summary", {
      tripId: input.tripId,
      userId: req.user.sub,
    });
    return reply.code(202).send({ jobId: job.id, status: "queued" });
  });

  // POST /ai/travel-insights
  app.post("/travel-insights", async (req, reply) => {
    const job = await aiQueue.add("travel-insights", { userId: req.user.sub });
    return reply.code(202).send({ jobId: job.id, status: "queued" });
  });
}
