import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { getUploadUrl, buildKey, deleteObject } from "../../lib/storage";
import { mediaQueue } from "../../queues/media-queue";

const presignSchema = z.object({
  tripId: z.string().uuid(),
  locationId: z.string().uuid().optional(),
  filename: z.string().min(1),
  contentType: z.string().regex(/^image\/(jpeg|png|webp|heic)$/),
});

const confirmSchema = z.object({
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

export default async function photosRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  // GET /photos?tripId=...
  app.get("/", async (req, reply) => {
    const { tripId } = z.object({ tripId: z.string().uuid() }).parse(req.query);
    const photos = await prisma.photo.findMany({
      where: { tripId },
      orderBy: { sortOrder: "asc" },
    });
    return reply.send({ data: photos });
  });

  /**
   * POST /photos/presign — step 1 of the client upload flow (see
   * "Upload flow (client)" in the architecture). Returns a 15-min
   * presigned PUT URL; the client uploads the binary directly to R2.
   */
  app.post("/presign", async (req, reply) => {
    const input = presignSchema.parse(req.body);
    const key = buildKey({
      scope: "trips",
      scopeId: input.tripId,
      category: "photos",
      filename: `${Date.now()}-${input.filename}`,
    });

    const { url, expiresIn } = await getUploadUrl(key, input.contentType);

    const photo = await prisma.photo.create({
      data: {
        tripId: input.tripId,
        locationId: input.locationId,
        uploadedById: req.user.sub,
        url: key,
      },
    });

    return reply.send({ uploadUrl: url, expiresIn, mediaId: photo.id, key });
  });

  /**
   * POST /photos/:mediaId/confirm — step 2: client confirms the R2 PUT
   * succeeded, API enqueues the background job (thumbnail, WebP/AVIF,
   * EXIF extraction, reverse geocode) per the job queue list.
   */
  app.post<{ Params: { mediaId: string } }>("/:mediaId/confirm", async (req, reply) => {
    const input = confirmSchema.parse(req.body);

    const photo = await prisma.photo.update({
      where: { id: req.params.mediaId },
      data: { width: input.width, height: input.height },
    });

    await mediaQueue.add("process-photo", { photoId: photo.id, key: photo.url });

    return reply.send({ status: "processing", photoId: photo.id });
  });

  // PATCH /photos/favorite
  app.patch("/favorite", async (req, reply) => {
    const { photoId, favorite } = z
      .object({ photoId: z.string().uuid(), favorite: z.boolean() })
      .parse(req.body);

    const photo = await prisma.photo.update({ where: { id: photoId }, data: { favorite } });
    return reply.send(photo);
  });

  // DELETE /photos/:id
  app.delete<{ Params: { id: string } }>("/:id", async (req, reply) => {
    const photo = await prisma.photo.findUnique({ where: { id: req.params.id } });
    if (!photo) {
      return reply.code(404).send({
        type: "https://wandr.app/errors/photo-not-found",
        title: "Photo not found",
        status: 404,
      });
    }

    await deleteObject(photo.url);
    if (photo.thumbnail) await deleteObject(photo.thumbnail);
    await prisma.photo.delete({ where: { id: req.params.id } });

    return reply.code(204).send();
  });
}
