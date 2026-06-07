import { FastifyInstance } from "fastify";
import { prisma } from "@curio/database";

export async function articleRoutes(app: FastifyInstance) {
  app.addHook("onRequest", app.authenticate);

  app.get<{ Querystring: { page?: string; keyword?: string } }>(
    "/articles",
    async (req) => {
      const page = Math.max(1, parseInt(req.query.page ?? "1"));
      const take = 20;
      const skip = (page - 1) * take;

      const where = {
        deletedAt: null,
        ...(req.query.keyword
          ? {
              keywords: {
                some: {
                  keyword: {
                    contains: req.query.keyword,
                    mode: "insensitive" as const,
                  },
                },
              },
            }
          : {}),
      };

      const [articles, total] = await Promise.all([
        prisma.article.findMany({
          where,
          include: { sources: true, keywords: true },
          orderBy: { generatedAt: "desc" },
          take,
          skip,
        }),
        prisma.article.count({ where }),
      ]);

      return { articles, total, page, pages: Math.ceil(total / take) };
    }
  );

  app.get<{ Params: { id: string } }>("/articles/:id", async (req, reply) => {
    const article = await prisma.article.findUnique({
      where: { id: req.params.id, deletedAt: null },
      include: { sources: true, keywords: true },
    });
    if (!article) return reply.status(404).send({ error: "Not found" });
    return article;
  });
}
