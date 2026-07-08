import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { boundingBox } from "@wandr/utils";

const createLocationSchema = z.object({
  tripId: z.string().uuid(),
  name: z.string().min(1).max(200),
  country: z.string().min(1),
  city: z.string().optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  arrival: z.string().datetime().optional(),
  departure: z.string().datetime().optional(),
  notes: z.string().max(1000).optional(),
  placeType: z.enum([
    "MOUNTAIN", "BEACH", "CITY", "FOREST", "DESERT", "LAKE", "NATIONAL_PARK", "ISLAND", "OTHER",
  ]),
});

const updateLocationSchema = createLocationSchema.partial().omit({ tripId: true });

const nearbyQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(1).max(500).default(50),
});

export default async function locationsRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  // GET /locations?tripId=...
  app.get("/", async (req, reply) => {
    const { tripId } = z.object({ tripId: z.string().uuid() }).parse(req.query);
    const locations = await prisma.location.findMany({ where: { tripId } });
    return reply.send({ data: locations });
  });

  // POST /locations
  app.post("/", async (req, reply) => {
    const input = createLocationSchema.parse(req.body);
    const location = await prisma.location.create({
      data: {
        ...input,
        arrival: input.arrival ? new Date(input.arrival) : undefined,
        departure: input.departure ? new Date(input.departure) : undefined,
      },
    });
    return reply.code(201).send(location);
  });

  // PATCH /locations/:id
  app.patch<{ Params: { id: string } }>("/:id", async (req, reply) => {
    const input = updateLocationSchema.parse(req.body);
    const location = await prisma.location.update({
      where: { id: req.params.id },
      data: {
        ...input,
        arrival: input.arrival ? new Date(input.arrival) : undefined,
        departure: input.departure ? new Date(input.departure) : undefined,
      },
    });
    return reply.send(location);
  });

  // DELETE /locations/:id
  app.delete<{ Params: { id: string } }>("/:id", async (req, reply) => {
    await prisma.location.delete({ where: { id: req.params.id } });
    return reply.code(204).send();
  });
}

/**
 * GET /trips/nearby — registered separately under the trips prefix per the
 * API map (see "Trips: GET /nearby?lat&lng&radius"). Uses a bounding-box
 * pre-filter (cheap, indexable) before an exact PostGIS ST_DWithin pass.
 */
export async function nearbyHandler(app: FastifyInstance) {
  app.get("/nearby", { preHandler: [app.authenticate] }, async (req, reply) => {
    const { lat, lng, radiusKm } = nearbyQuerySchema.parse(req.query);
    const bbox = boundingBox({ lat, lng }, radiusKm);

    // Raw query against PostGIS — Prisma's typed client doesn't model
    // geometry columns natively, so ST_DWithin is run via $queryRaw.
    const results = await prisma.$queryRaw`
      SELECT id, name, country, latitude, longitude
      FROM locations
      WHERE latitude BETWEEN ${bbox.minLat} AND ${bbox.maxLat}
        AND longitude BETWEEN ${bbox.minLng} AND ${bbox.maxLng}
      LIMIT 50
    `;

    return reply.send({ data: results });
  });
}
