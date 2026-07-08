import type { FastifyInstance } from "fastify";
import { prisma } from "../../lib/prisma";

async function getCoupleIdForUser(userId: string) {
  const couple = await prisma.couple.findFirst({
    where: { OR: [{ ownerId: userId }, { partnerId: userId }] },
  });
  return couple?.id ?? null;
}

export default async function mapRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  // GET /map/pins — every visited location as a lightweight pin
  app.get("/pins", async (req, reply) => {
    const coupleId = await getCoupleIdForUser(req.user.sub);
    if (!coupleId) return reply.send({ data: [] });

    const locations = await prisma.location.findMany({
      where: { trip: { coupleId } },
      select: {
        id: true,
        name: true,
        country: true,
        latitude: true,
        longitude: true,
        placeType: true,
        tripId: true,
      },
    });

    return reply.send({ data: locations });
  });

  // GET /map/countries — distinct visited countries
  app.get("/countries", async (req, reply) => {
    const coupleId = await getCoupleIdForUser(req.user.sub);
    if (!coupleId) return reply.send({ data: [] });

    const locations = await prisma.location.findMany({
      where: { trip: { coupleId } },
      select: { country: true },
      distinct: ["country"],
    });

    return reply.send({ data: locations.map((l: { country: string }) => l.country) });
  });

  // GET /map/routes?tripId=... — ordered waypoints for route line rendering
  app.get("/routes", async (req, reply) => {
    const { tripId } = req.query as { tripId?: string };
    if (!tripId) {
      return reply.code(400).send({
        type: "https://wandr.app/errors/missing-trip-id",
        title: "tripId query param is required",
        status: 400,
      });
    }

    const locations = await prisma.location.findMany({
      where: { tripId },
      orderBy: { arrival: "asc" },
      select: { id: true, name: true, latitude: true, longitude: true, arrival: true },
    });

    return reply.send({ data: locations });
  });
}
