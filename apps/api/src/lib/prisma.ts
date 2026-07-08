import { PrismaClient } from "@prisma/client";
import { env } from "./env";

// Avoid exhausting DB connections from hot-reload in dev (tsx watch
// re-executes the module, each time would otherwise create a new client).
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma =
  global.__prisma ??
  new PrismaClient({
    log: env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (env.NODE_ENV !== "production") {
  global.__prisma = prisma;
}
