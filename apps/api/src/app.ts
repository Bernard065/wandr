import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import cookie from "@fastify/cookie";
import { env } from "./lib/env";

import authPlugin from "./plugins/auth";
import errorHandlerPlugin from "./plugins/error-handler";

import authRoutes from "./modules/auth/router";
import tripsRoutes from "./modules/trips/router";
import locationsRoutes, { nearbyHandler } from "./modules/locations/router";
import photosRoutes from "./modules/photos/router";
import journalsRoutes from "./modules/journals/router";
import statisticsRoutes from "./modules/statistics/router";
import mapRoutes from "./modules/map/router";
import searchRoutes from "./modules/search/router";
import wishlistRoutes from "./modules/wishlist/router";
import aiRoutes from "./modules/ai/router";

export async function buildApp() {
  const app = Fastify({
    logger:
      env.NODE_ENV === "development"
        ? { transport: { target: "pino-pretty" } }
        : true,
  });

  // ── Security + infra plugins ──────────────────────────────
  await app.register(helmet);
  await app.register(cors, { origin: env.CORS_ORIGIN, credentials: true });
  await app.register(rateLimit, { max: env.RATE_LIMIT_MAX, timeWindow: "1 minute" });
  await app.register(cookie);
  await app.register(authPlugin);
  await app.register(errorHandlerPlugin);

  // ── Health check ───────────────────────────────────────────
  app.get("/api/v1/health", async () => ({ status: "ok", timestamp: new Date().toISOString() }));

  // ── Domain routes, versioned under /api/v1 ─────────────────
  await app.register(authRoutes, { prefix: "/api/v1/auth" });
  await app.register(tripsRoutes, { prefix: "/api/v1/trips" });
  await app.register(nearbyHandler, { prefix: "/api/v1/trips" });
  await app.register(locationsRoutes, { prefix: "/api/v1/locations" });
  await app.register(photosRoutes, { prefix: "/api/v1/photos" });
  await app.register(journalsRoutes, { prefix: "/api/v1/journals" });
  await app.register(statisticsRoutes, { prefix: "/api/v1/statistics" });
  await app.register(mapRoutes, { prefix: "/api/v1/map" });
  await app.register(searchRoutes, { prefix: "/api/v1/search" });
  await app.register(wishlistRoutes, { prefix: "/api/v1/wishlist" });
  await app.register(aiRoutes, { prefix: "/api/v1/ai" });

  return app;
}
