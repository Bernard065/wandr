// Augments Fastify's request/reply types for plugins that don't ship
// their own types cleanly in this combination, plus our own decorations.

import "@fastify/cookie";

declare module "fastify" {
  interface FastifyRequest {
    cookies: Record<string, string | undefined>;
  }
  interface FastifyReply {
    setCookie(name: string, value: string, options?: Record<string, unknown>): FastifyReply;
    clearCookie(name: string, options?: Record<string, unknown>): FastifyReply;
  }
}
