import { vi } from "vitest";
import Fastify from "fastify";

// Exported env mock so tests can modify values per-case
export const envMock: any = {
  NODE_ENV: "test",
  DATABASE_URL: "http://localhost:5432/wandr_test",
  JWT_SECRET: "x".repeat(32),
  REFRESH_TOKEN_TTL_DAYS: 30,
  R2_PUBLIC_URL: undefined,
};
vi.mock("../lib/env", () => ({ env: envMock }));

// bcrypt mock (default export)
const bcryptHash = vi.fn(async (v: string) => `hashed:${v}`);
const bcryptCompare = vi.fn(async (v: string, h: string) => h === `hashed:${v}`);
vi.mock("bcryptjs", () => ({ default: { hash: bcryptHash, compare: bcryptCompare } }));

// Prisma mocks used by various tests
const userFindUnique = vi.fn();
const userCreate = vi.fn();
const refreshCreate = vi.fn();
const refreshFindFirst = vi.fn();
const refreshDelete = vi.fn();
const refreshDeleteMany = vi.fn();
const trx = vi.fn();

const coupleFindFirst = vi.fn();
const locationFindMany = vi.fn();

export type PrismaMocks = {
  userFindUnique: typeof userFindUnique;
  userCreate: typeof userCreate;
  refreshCreate: typeof refreshCreate;
  refreshFindFirst: typeof refreshFindFirst;
  refreshDelete: typeof refreshDelete;
  refreshDeleteMany: typeof refreshDeleteMany;
  trx: typeof trx;
  coupleFindFirst: typeof coupleFindFirst;
  locationFindMany: typeof locationFindMany;
};

export const prismaMocks: PrismaMocks = {
  userFindUnique,
  userCreate,
  refreshCreate,
  refreshFindFirst,
  refreshDelete,
  refreshDeleteMany,
  trx,
  coupleFindFirst,
  locationFindMany,
};

vi.mock("../lib/prisma", () => ({
  prisma: {
    user: { findUnique: userFindUnique, create: userCreate },
    refreshToken: {
      create: refreshCreate,
      findFirst: refreshFindFirst,
      delete: refreshDelete,
      deleteMany: refreshDeleteMany,
    },
    $transaction: trx,
    couple: { findFirst: coupleFindFirst },
    location: { findMany: locationFindMany },
  },
}));

export function clearPrismaMocks() {
  Object.values(prismaMocks).forEach((m) => {
    if (typeof m === "function" && (m as any).mockClear) (m as any).mockClear();
  });
}

export async function makeAppWithMap() {
  const app = Fastify({ logger: false });
  // @ts-ignore
  app.decorate("authenticate", async (req: any) => {
    req.user = { sub: "u1", email: "test@example.com" };
  });
  const module = await import("../modules/map/router.js");
  const mapRoutes = module.default as any;
  await app.register(mapRoutes, { prefix: "/api/v1/map" });
  return app;
}

export const bcryptMock = { hash: bcryptHash, compare: bcryptCompare };
