import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../../lib/prisma";

const wishlistInputSchema = z.object({
  destination: z.string().min(1).max(200),
  notes: z.string().max(1000).optional(),
  priority: z.enum(["HIGH", "MEDIUM", "LOW"]).default("MEDIUM"),
});

export default async function wishlistRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  app.get("/", async (req, reply) => {
    const items = await prisma.wishlistItem.findMany({
      where: { userId: req.user.sub },
      orderBy: { priority: "asc" },
    });
    return reply.send({ data: items });
  });

  app.post("/", async (req, reply) => {
    const input = wishlistInputSchema.parse(req.body);
    const item = await prisma.wishlistItem.create({
      data: { ...input, userId: req.user.sub },
    });
    return reply.code(201).send(item);
  });

  app.patch<{ Params: { id: string } }>("/:id", async (req, reply) => {
    const input = wishlistInputSchema.partial().parse(req.body);
    const item = await prisma.wishlistItem.update({
      where: { id: req.params.id },
      data: input,
    });
    return reply.send(item);
  });

  app.delete<{ Params: { id: string } }>("/:id", async (req, reply) => {
    await prisma.wishlistItem.delete({ where: { id: req.params.id } });
    return reply.code(204).send();
  });
}
