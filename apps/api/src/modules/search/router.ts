import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../../lib/prisma";

const searchQuerySchema = z.object({ q: z.string().min(1).max(200) });

/**
 * Dev-mode implementation uses Postgres ILIKE. Production swaps this for
 * Elasticsearch (see architecture: "Elasticsearch 8 — Full-text + geo
 * search"), keeping the route contracts identical so the frontend never
 * needs to change.
 */
export default async function searchRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  // GET /search — combined results across resource types
  app.get("/", async (req, reply) => {
    const { q } = searchQuerySchema.parse(req.query);

    const [locations, memories] = await Promise.all([
      prisma.location.findMany({ where: { name: { contains: q, mode: "insensitive" } }, take: 10 }),
      prisma.memory.findMany({ where: { title: { contains: q, mode: "insensitive" } }, take: 10 }),
    ]);

    return reply.send({ data: { locations, memories } });
  });

  // GET /search/photos
  app.get("/photos", async (req, reply) => {
    const { q } = searchQuerySchema.parse(req.query);
    const photos = await prisma.photo.findMany({
      where: { caption: { contains: q, mode: "insensitive" } },
      take: 20,
    });
    return reply.send({ data: photos });
  });

  // GET /search/memories
  app.get("/memories", async (req, reply) => {
    const { q } = searchQuerySchema.parse(req.query);
    const memories = await prisma.memory.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 20,
    });
    return reply.send({ data: memories });
  });
}
