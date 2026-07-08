import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { prisma } from "../../lib/prisma";
import { env } from "../../lib/env";
import type { RegisterInput, LoginInput } from "./schema";

const BCRYPT_ROUNDS = 12;

export class AuthError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 401) {
    super(message);
    this.statusCode = statusCode;
  }
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function generateRefreshToken(): string {
  return crypto.randomBytes(48).toString("hex");
}

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AuthError("An account with this email already exists.", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      passwordHash,
      authProvider: "LOCAL",
    },
  });

  return user;
}

export async function verifyCredentials(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !user.passwordHash) {
    throw new AuthError("Invalid email or password.");
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new AuthError("Invalid email or password.");
  }

  return user;
}

/**
 * Issues a new refresh token, storing only its SHA-256 hash (never the raw
 * value) — mirrors the refresh_tokens schema and the "rotating refresh
 * tokens stored in httpOnly cookies" decision from the architecture doc.
 */
export async function issueRefreshToken(userId: string, userAgent?: string) {
  const raw = generateRefreshToken();
  const expiresAt = new Date(
    Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
  );

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(raw),
      userAgent,
      expiresAt,
    },
  });

  return raw;
}

/**
 * Rotates a refresh token: validates the presented token, revokes it,
 * and issues a fresh one. Prevents replay of stolen tokens.
 */
export async function rotateRefreshToken(rawToken: string, userAgent?: string) {
  const tokenHash = hashToken(rawToken);

  const existing = await prisma.refreshToken.findFirst({
    where: { tokenHash },
    include: { user: true },
  });

  if (!existing || existing.expiresAt < new Date()) {
    throw new AuthError("Refresh token is invalid or expired.");
  }

  await prisma.$transaction([
    prisma.refreshToken.delete({ where: { id: existing.id } }),
    prisma.refreshToken.create({
      data: {
        userId: existing.userId,
        tokenHash: hashToken(generateRefreshToken()),
        userAgent,
        expiresAt: new Date(
          Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
        ),
      },
    }),
  ]);

  return existing.user;
}

export async function revokeRefreshToken(rawToken: string) {
  const tokenHash = hashToken(rawToken);
  await prisma.refreshToken.deleteMany({ where: { tokenHash } });
}
