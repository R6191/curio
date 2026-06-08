import { FastifyInstance } from "fastify";
import { runCollectionBatch } from "../batch/index.js";

export async function batchRoutes(app: FastifyInstance) {
  app.addHook("onRequest", app.authenticate);

  // POST /api/batch/collect — 収集バッチを手動トリガー
  app.post("/batch/collect", async (req, reply) => {
    try {
      const result = await runCollectionBatch();
      return { ok: true, ...result };
    } catch (err) {
      app.log.error(err);
      return reply.status(500).send({ ok: false, error: (err as Error).message });
    }
  });
}
