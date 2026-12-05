// Owner: P1. Builds the app without listening, so tests can use app.inject().
// Register lane routes from src/api/ here.

import Fastify, { type FastifyInstance } from "fastify";

export function buildServer(options: { logger?: boolean } = {}): FastifyInstance {
  const app = Fastify({ logger: options.logger ?? false });
  app.get("/api/health", async () => ({ ok: true }));
  return app;
}
