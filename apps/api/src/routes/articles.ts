import { FastifyInstance } from "fastify";
import { prisma } from "@curio/database";

export async function articleRoutes(app: FastifyInstance) {
  app.addHook("onRequest", app.authenticate);

  // GET /api/articles?page=1&limit=20&keyword=xxx&sourceType=RSS&favorite=true
  app.get<{
    Querystring: {
      page?: string;
      limit?: string;
      keyword?: string;
      sourceType?: string;
      favorite?: string;
    };
  }>("/articles", async (req) => {
    const page = Math.max(1, parseInt(req.query.page ?? "1"));
    const limit = Math.min(100, parseInt(req.query.limit ?? "20"));
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { deletedAt: null };

    if (req.query.favorite === "true") {
      where.isFavorite = true;
    }

    if (req.query.sourceType) {
      where.sourceType = req.query.sourceType.toUpperCase();
    }

    if (req.query.keyword) {
      const kw = await prisma.keyword.findFirst({
        where: { userId: "owner", keyword: req.query.keyword },
      });
      if (kw) {
        where.keywords = { some: { keywordId: kw.id } };
      }
    }

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        orderBy: { fetchedAt: "desc" },
        skip,
        take: limit,
        include: {
          keywords: { include: { keyword: true } },
        },
      }),
      prisma.article.count({ where }),
    ]);

    return {
      articles,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  });

  // GET /api/articles/:id
  app.get<{ Params: { id: string } }>("/articles/:id", async (req, reply) => {
    const article = await prisma.article.findFirst({
      where: { id: req.params.id, deletedAt: null },
      include: { keywords: { include: { keyword: true } } },
    });
    if (!article) return reply.status(404).send({ error: "Not found" });
    return article;
  });

  // PATCH /api/articles/:id — isRead / isFavorite の更新
  app.patch<{
    Params: { id: string };
    Body: { isRead?: boolean; isFavorite?: boolean };
  }>("/articles/:id", async (req, reply) => {
    const { isRead, isFavorite } = req.body;
    const updated = await prisma.article.update({
      where: { id: req.params.id },
      data: {
        ...(isRead !== undefined && { isRead }),
        ...(isFavorite !== undefined && { isFavorite }),
      },
    });
    return updated;
  });

  // DELETE /api/articles/:id — 論理削除
  app.delete<{ Params: { id: string } }>("/articles/:id", async (req, reply) => {
    await prisma.article.update({
      where: { id: req.params.id },
      data: { deletedAt: new Date() },
    });
    return reply.status(204).send();
  });

  // POST /api/articles/search — タイトル・概要の全文検索
  app.post<{ Body: { q: string; page?: number; limit?: number } }>(
    "/articles/search",
    async (req) => {
      const { q, page = 1, limit = 20 } = req.body;
      const skip = (page - 1) * limit;

      const [articles, total] = await Promise.all([
        prisma.article.findMany({
          where: {
            deletedAt: null,
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { summary: { contains: q, mode: "insensitive" } },
            ],
          },
          orderBy: { fetchedAt: "desc" },
          skip,
          take: Math.min(100, limit),
          include: { keywords: { include: { keyword: true } } },
        }),
        prisma.article.count({
          where: {
            deletedAt: null,
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { summary: { contains: q, mode: "insensitive" } },
            ],
          },
        }),
      ]);

      return {
        articles,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    }
  );
}
