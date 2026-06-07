import { FastifyInstance } from "fastify";
import { prisma } from "@curio/database";

const OWNER = "owner";

export async function keywordRoutes(app: FastifyInstance) {
  app.addHook("onRequest", app.authenticate);

  app.get("/keywords", async () => {
    return prisma.interestKeyword.findMany({
      where: { userId: OWNER },
      orderBy: { createdAt: "desc" },
    });
  });

  app.post<{ Body: { keyword: string } }>("/keywords", async (req, reply) => {
    const { keyword } = req.body;
    if (!keyword?.trim()) {
      return reply.status(400).send({ error: "keyword is required" });
    }

    const existing = await prisma.interestKeyword.findUnique({
      where: { userId_keyword: { userId: OWNER, keyword: keyword.trim() } },
    });
    if (existing) return reply.status(409).send({ error: "Keyword already exists" });

    return prisma.interestKeyword.create({
      data: { userId: OWNER, keyword: keyword.trim() },
    });
  });

  app.patch<{ Params: { id: string }; Body: { threshold?: number } }>(
    "/keywords/:id",
    async (req, reply) => {
      const kw = await prisma.interestKeyword.findUnique({ where: { id: req.params.id } });
      if (!kw || kw.userId !== OWNER) return reply.status(404).send({ error: "Not found" });

      return prisma.interestKeyword.update({
        where: { id: req.params.id },
        data: { threshold: req.body.threshold },
      });
    }
  );

  app.delete<{ Params: { id: string } }>("/keywords/:id", async (req, reply) => {
    const kw = await prisma.interestKeyword.findUnique({ where: { id: req.params.id } });
    if (!kw || kw.userId !== OWNER) return reply.status(404).send({ error: "Not found" });

    await prisma.interestKeyword.delete({ where: { id: req.params.id } });
    return { success: true };
  });
}
