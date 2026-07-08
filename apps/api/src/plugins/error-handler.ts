import fp from "fastify-plugin";
import type { FastifyInstance } from "fastify";
import { ZodError } from "zod";

/**
 * Normalizes all thrown errors into RFC 7807 Problem Details JSON,
 * matching the API convention documented in the architecture (see API conventions card).
 */
export default fp(async function errorHandlerPlugin(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ZodError) {
      return reply.code(400).send({
        type: "https://wandr.app/errors/validation",
        title: "Validation failed",
        status: 400,
        detail: error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
      });
    }

    const status = error.statusCode ?? 500;
    request.log.error({ err: error }, "request failed");

    return reply.code(status).send({
      type: `https://wandr.app/errors/${status}`,
      title: status === 500 ? "Internal server error" : error.message,
      status,
      detail: status === 500 ? "Something went wrong on our end." : undefined,
    });
  });

  app.setNotFoundHandler((request, reply) => {
    reply.code(404).send({
      type: "https://wandr.app/errors/not-found",
      title: "Not found",
      status: 404,
      detail: `Route ${request.method} ${request.url} does not exist.`,
    });
  });
});
