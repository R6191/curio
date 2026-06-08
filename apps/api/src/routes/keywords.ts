import { FastifyInstance } from "fastify";
import { prisma } from "@curio/database";

export async function keywordRoutes(app: FastifyInstance) {
  app.addHook("onRequest", app.authenticate);

  // GET /api/keywords
  app.get("/keywords", async () => {
    return prisma.keyword.findMany({
      where: { userId: "owner" },
      orderBy: { createdAt: "desc" },
    });
  });

  // POST /api/keywords
  app.post<{ Body: { keyword: string } }>("/keywords", async (req, reply) => {
    const { keyword } = req.body;
    if (!keyword?.trim()) {
      return reply.status(400).send({ error: "keyword is required" });
    }

    const created = await prisma.keyword.upsert({
      where: { userId_keyword: { userId: "owner", keyword: keyword.trim() } },
      create: { keyword: keyword.trim(), userId: "owner" },
      update: {},
    });

    return reply.status(201).send(created);
  });

  // DELETE /api/keywords/:id
  app.delete<{ Params: { id: string } }>("/keywords/:id", async (req, reply) => {
    await prisma.keyword.delete({ where: { id: req.params.id } });
    return reply.status(204).send();
  });
}
