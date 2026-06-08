import { FastifyInstance } from "fastify";
import { prisma } from "@curio/database";

export async function feedRoutes(app: FastifyInstance) {
  app.addHook("onRequest", app.authenticate);

  // GET /api/feeds
  app.get("/feeds", async () => {
    return prisma.feed.findMany({ orderBy: { createdAt: "desc" } });
  });

  // POST /api/feeds
  app.post<{ Body: { url: string; name: string } }>("/feeds", async (req, reply) => {
    const { url, name } = req.body;
    if (!url?.trim() || !name?.trim()) {
      return reply.status(400).send({ error: "url and name are required" });
    }

    const created = await prisma.feed.upsert({
      where: { url: url.trim() },
      create: { url: url.trim(), name: name.trim() },
      update: { name: name.trim() },
    });

    return reply.status(201).send(created);
  });

  // DELETE /api/feeds/:id
  app.delete<{ Params: { id: string } }>("/feeds/:id", async (req, reply) => {
    await prisma.feed.delete({ where: { id: req.params.id } });
    return reply.status(204).send();
  });
}
