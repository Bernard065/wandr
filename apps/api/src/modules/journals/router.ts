import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../../lib/prisma";

const createJournalSchema = z.object({
  tripId: z.string().uuid(),
  locationId: z.string().uuid().optional(),
  title: z.string().max(200).optional(),
  content: z.string().min(1).max(5000),
  mood: z.enum(["AMAZED", "HAPPY", "CALM", "SURPRISED", "SAD"]).optional(),
  weather: z.object({ temp: z.number(), condition: z.string() }).optional(),
});

const updateJournalSchema = createJournalSchema.partial().omit({ tripId: true });

export default async function journalsRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  // GET /journals?tripId=...
  app.get("/", async (req, reply) => {
    const { tripId } = z.object({ tripId: z.string().uuid() }).parse(req.query);
    const journals = await prisma.journal.findMany({
      where: { tripId },
      orderBy: { createdAt: "desc" },
    });
    return reply.send({ data: journals });
  });

  // POST /journals
  app.post("/", async (req, reply) => {
    const input = createJournalSchema.parse(req.body);
    const journal = await prisma.journal.create({ data: input });
    return reply.code(201).send(journal);
  });

  // PATCH /journals/:id
  app.patch<{ Params: { id: string } }>("/:id", async (req, reply) => {
    const input = updateJournalSchema.parse(req.body);
    const journal = await prisma.journal.update({ where: { id: req.params.id }, data: input });
    return reply.send(journal);
  });
}
