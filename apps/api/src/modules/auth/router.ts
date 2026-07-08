import type { FastifyInstance } from "fastify";
import { registerSchema, loginSchema, refreshSchema } from "./schema";
import {
  registerUser,
  verifyCredentials,
  issueRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  AuthError,
} from "./service";

const REFRESH_COOKIE = "wandr_refresh";
const REFRESH_COOKIE_OPTS = {
  httpOnly: true,
  secure: true,
  sameSite: "strict" as const,
  path: "/api/v1/auth",
};

export default async function authRoutes(app: FastifyInstance) {
  // POST /auth/register
  app.post("/register", async (req, reply) => {
    const input = registerSchema.parse(req.body);
    const user = await registerUser(input);

    const accessToken = app.jwt.sign({ sub: user.id, email: user.email });
    const refreshToken = await issueRefreshToken(user.id, req.headers["user-agent"]);

    reply.setCookie(REFRESH_COOKIE, refreshToken, REFRESH_COOKIE_OPTS);
    return reply.code(201).send({
      user: { id: user.id, email: user.email, name: user.name },
      accessToken,
    });
  });

  // POST /auth/login
  app.post("/login", async (req, reply) => {
    const input = loginSchema.parse(req.body);

    try {
      const user = await verifyCredentials(input);
      const accessToken = app.jwt.sign({ sub: user.id, email: user.email });
      const refreshToken = await issueRefreshToken(user.id, req.headers["user-agent"]);

      reply.setCookie(REFRESH_COOKIE, refreshToken, REFRESH_COOKIE_OPTS);
      return reply.send({
        user: { id: user.id, email: user.email, name: user.name },
        accessToken,
      });
    } catch (err) {
      if (err instanceof AuthError) {
        return reply.code(err.statusCode).send({
          type: "https://wandr.app/errors/invalid-credentials",
          title: "Invalid credentials",
          status: err.statusCode,
          detail: err.message,
        });
      }
      throw err;
    }
  });

  // POST /auth/refresh
  app.post("/refresh", async (req, reply) => {
    const cookieToken = req.cookies[REFRESH_COOKIE];
    const bodyToken = refreshSchema.safeParse(req.body);
    const rawToken = cookieToken ?? (bodyToken.success ? bodyToken.data.refreshToken : undefined);

    if (!rawToken) {
      return reply.code(401).send({
        type: "https://wandr.app/errors/missing-refresh-token",
        title: "Missing refresh token",
        status: 401,
      });
    }

    try {
      const user = await rotateRefreshToken(rawToken, req.headers["user-agent"]);
      const accessToken = app.jwt.sign({ sub: user.id, email: user.email });
      return reply.send({ accessToken });
    } catch (err) {
      if (err instanceof AuthError) {
        return reply.code(err.statusCode).send({
          type: "https://wandr.app/errors/invalid-refresh-token",
          title: "Invalid refresh token",
          status: err.statusCode,
          detail: err.message,
        });
      }
      throw err;
    }
  });

  // POST /auth/logout
  app.post("/logout", async (req, reply) => {
    const rawToken = req.cookies[REFRESH_COOKIE];
    if (rawToken) {
      await revokeRefreshToken(rawToken);
    }
    reply.clearCookie(REFRESH_COOKIE, { path: "/api/v1/auth" });
    return reply.code(204).send();
  });

  // GET /auth/me
  app.get("/me", { preHandler: [app.authenticate] }, async (req, reply) => {
    return reply.send({ id: req.user.sub, email: req.user.email });
  });
}
