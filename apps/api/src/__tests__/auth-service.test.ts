import { describe, it, expect, vi, beforeEach } from "vitest";
import crypto from "node:crypto";
import { prismaMocks, clearPrismaMocks } from "../tests/test-utils";

import {
  registerUser,
  verifyCredentials,
  issueRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  AuthError,
} from "../modules/auth/service";

describe("auth service", () => {
  beforeEach(() => {
    clearPrismaMocks();
    vi.clearAllMocks();
  });

  it("throws when registering an existing user", async () => {
    prismaMocks.userFindUnique.mockResolvedValue({ id: "u1", email: "a@b" });
    await expect(registerUser({ email: "a@b", password: "pw12345", name: "N" })).rejects.toBeInstanceOf(AuthError);
    expect(prismaMocks.userFindUnique).toHaveBeenCalled();
  });

  it("creates a new user when none exists", async () => {
    prismaMocks.userFindUnique.mockResolvedValue(null);
    const fakeUser = { id: "u2", email: "b@c", name: "B" };
    prismaMocks.userCreate.mockResolvedValue(fakeUser);
    const user = await registerUser({ email: "b@c", password: "password123", name: "B" });
    expect(user).toBe(fakeUser);
    expect(prismaMocks.userCreate).toHaveBeenCalled();
  });

  it("verifyCredentials throws when user missing or wrong password", async () => {
    prismaMocks.userFindUnique.mockResolvedValue(null);
    await expect(verifyCredentials({ email: "no@one", password: "x" })).rejects.toBeInstanceOf(AuthError);
    prismaMocks.userFindUnique.mockResolvedValue({ id: "u3", email: "a@b", passwordHash: "notmatching" });
    await expect(verifyCredentials({ email: "a@b", password: "pw" })).rejects.toBeInstanceOf(AuthError);
  });

  it("verifyCredentials returns user when password matches", async () => {
    prismaMocks.userFindUnique.mockResolvedValue({ id: "u4", email: "ok@ok", passwordHash: "hashed:good" });
    const user = await verifyCredentials({ email: "ok@ok", password: "good" });
    expect(user).toEqual({ id: "u4", email: "ok@ok", passwordHash: "hashed:good" });
  });

  it("issueRefreshToken stores hashed token and returns raw", async () => {
    prismaMocks.refreshCreate.mockResolvedValue({});
    const raw = await issueRefreshToken("u1", "ua");
    expect(typeof raw).toBe("string");
    // ensure create called with tokenHash (sha256 hex)
    const called = prismaMocks.refreshCreate.mock.calls[0]?.[0];
    expect(called).toBeDefined();
    expect((called as any).data.tokenHash).toHaveLength(64);
  });

  it("rotateRefreshToken validates and rotates token", async () => {
    const rawExisting = crypto.randomBytes(48).toString("hex");
    const hash = crypto.createHash("sha256").update(rawExisting).digest("hex");
    const existing = { id: "rt1", tokenHash: hash, expiresAt: new Date(Date.now() + 10000), userId: "u5", user: { id: "u5" } };
    prismaMocks.refreshFindFirst.mockResolvedValue(existing);
    prismaMocks.trx.mockResolvedValue([{}, {}]);
    const user = await rotateRefreshToken(rawExisting, "ua");
    expect(user).toEqual(existing.user);
    expect(prismaMocks.trx).toHaveBeenCalled();
  });

  it("rotateRefreshToken throws for expired or invalid token", async () => {
    prismaMocks.refreshFindFirst.mockResolvedValue(null);
    await expect(rotateRefreshToken("nope")).rejects.toBeInstanceOf(AuthError);
  });

  it("revokeRefreshToken calls deleteMany with hashed token", async () => {
    const raw = "sometoken";
    await revokeRefreshToken(raw);
    const called = prismaMocks.refreshDeleteMany.mock.calls[0]?.[0];
    expect(called).toBeDefined();
    // ensure tokenHash property provided
    expect((called as any).where.tokenHash).toBeDefined();
  });
});
