import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../../lib/prisma";

/**
 * In production these read from materialized views refreshed nightly
 * (see "Analytics Engine" — precomputed for instant reads). This handler
 * computes them live via Prisma aggregates as the dev-mode equivalent;
 * swap the query bodies for `SELECT * FROM mv_user_statistics` once the
 * materialized views are created by a migration.
 */
async function getCoupleIdForUser(userId: string) {
  const couple = await prisma.couple.findFirst({
    where: { OR: [{ ownerId: userId }, { partnerId: userId }] },
  });
  return couple?.id ?? null;
}

export default async function statisticsRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  // GET /statistics — all-time aggregate
  app.get("/", async (req, reply) => {
    const coupleId = await getCoupleIdForUser(req.user.sub);
    if (!coupleId) return reply.send({ data: null });

    const trips = await prisma.trip.findMany({
      where: { coupleId, status: "COMPLETED" },
      include: { locations: true, hikingTrails: true, expenses: true },
    });

    interface TripWithStats {
      distance: number | null;
      startDate: Date | null;
      endDate: Date | null;
      locations: Array<{ country: string; city: string | null }>;
      hikingTrails: Array<{ distance: number; highestPoint: number | null }>;
      expenses: Array<{ amount: unknown }>;
    }
    const typedTrips = trips as unknown as TripWithStats[];

    const countries = new Set(
      typedTrips.flatMap((t) => t.locations.map((l) => l.country))
    );
    const cities = new Set(
      typedTrips.flatMap((t) => t.locations.map((l) => l.city).filter(Boolean))
    );
    const totalHikingKm = typedTrips
      .flatMap((t) => t.hikingTrails)
      .reduce((s, h) => s + h.distance, 0);
    const highestAltitude = Math.max(
      0,
      ...typedTrips.flatMap((t) => t.hikingTrails.map((h) => h.highestPoint ?? 0))
    );
    const totalSpend = typedTrips
      .flatMap((t) => t.expenses)
      .reduce((s, e) => s + Number(e.amount), 0);
    const photoCount = await prisma.photo.count({ where: { trip: { coupleId } } });
    const daysTravelled = typedTrips.reduce((sum, t) => {
      if (!t.startDate || !t.endDate) return sum;
      const days = Math.round(
        (t.endDate.getTime() - t.startDate.getTime()) / (1000 * 60 * 60 * 24)
      ) + 1;
      return sum + days;
    }, 0);

    return reply.send({
      data: {
        countriesVisited: countries.size,
        citiesVisited: cities.size,
        tripsCompleted: trips.length,
        totalHikingDistanceKm: Math.round(totalHikingKm * 10) / 10,
        highestAltitudeM: highestAltitude,
        totalDistanceKm: typedTrips.reduce((s, t) => s + (t.distance ?? 0), 0),
        photosCount: photoCount,
        totalSpend: Math.round(totalSpend),
        daysTravelled,
      },
    });
  });

  // GET /statistics/year?year=2024
  app.get("/year", async (req, reply) => {
    const { year } = z.object({ year: z.coerce.number() }).parse(req.query);
    const coupleId = await getCoupleIdForUser(req.user.sub);
    if (!coupleId) return reply.send({ data: null });

    const trips = await prisma.trip.findMany({
      where: {
        coupleId,
        startDate: { gte: new Date(`${year}-01-01`), lt: new Date(`${year + 1}-01-01`) },
      },
    });

    const typedYearTrips = trips as unknown as Array<{ startDate: Date | null }>;
    const tripsPerMonth = Array.from({ length: 12 }, (_, i) => {
      return typedYearTrips.filter((t) => t.startDate?.getMonth() === i).length;
    });

    return reply.send({ data: { year, tripCount: trips.length, tripsPerMonth } });
  });

  // GET /statistics/trips — per-trip rollups (for the trip list cards)
  app.get("/trips", async (req, reply) => {
    const coupleId = await getCoupleIdForUser(req.user.sub);
    if (!coupleId) return reply.send({ data: [] });

    const trips = await prisma.trip.findMany({
      where: { coupleId },
      select: {
        id: true,
        title: true,
        _count: { select: { locations: true } },
      },
    });

    return reply.send({ data: trips });
  });
}
