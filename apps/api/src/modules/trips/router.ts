import type { FastifyInstance } from "fastify";
import { createTripSchema, updateTripSchema, listTripsQuerySchema } from "./schema";
import { listTrips, createTrip, getTripById, updateTrip, deleteTrip, TripError } from "./service";

export default async function tripsRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  // GET /trips
  app.get("/", async (req, reply) => {
    const query = listTripsQuerySchema.parse(req.query);
    const result = await listTrips(req.user.sub, query);
    return reply.send(result);
  });

  // POST /trips
  app.post("/", async (req, reply) => {
    const input = createTripSchema.parse(req.body);
    const trip = await createTrip(req.user.sub, input);
    return reply.code(201).send(trip);
  });

  // GET /trips/:id
  app.get<{ Params: { id: string } }>("/:id", async (req, reply) => {
    try {
      const trip = await getTripById(req.user.sub, req.params.id);
      return reply.send(trip);
    } catch (err) {
      if (err instanceof TripError) {
        return reply.code(err.statusCode).send({
          type: "https://wandr.app/errors/trip-not-found",
          title: "Trip not found",
          status: err.statusCode,
        });
      }
      throw err;
    }
  });

  // PATCH /trips/:id
  app.patch<{ Params: { id: string } }>("/:id", async (req, reply) => {
    const input = updateTripSchema.parse(req.body);
    try {
      const trip = await updateTrip(req.user.sub, req.params.id, input);
      return reply.send(trip);
    } catch (err) {
      if (err instanceof TripError) {
        return reply.code(err.statusCode).send({
          type: "https://wandr.app/errors/trip-not-found",
          title: "Trip not found",
          status: err.statusCode,
        });
      }
      throw err;
    }
  });

  // DELETE /trips/:id
  app.delete<{ Params: { id: string } }>("/:id", async (req, reply) => {
    try {
      await deleteTrip(req.user.sub, req.params.id);
      return reply.code(204).send();
    } catch (err) {
      if (err instanceof TripError) {
        return reply.code(err.statusCode).send({
          type: "https://wandr.app/errors/trip-not-found",
          title: "Trip not found",
          status: err.statusCode,
        });
      }
      throw err;
    }
  });
}
