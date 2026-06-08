import { prisma } from "@curio/database";

const QIITA_API_URL = "https://qiita.com/api/v2";

async function searchArticles(
  keyword: string,
  token?: string
): Promise<Array<{ title: string; url: string; likesCount: number; publishedAt: Date; tags: string[] }>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(
    `${QIITA_API_URL}/items?query=${encodeURIComponent(keyword)}&per_page=10`,
    { headers }
  );

  if (!res.ok) throw new Error(`Qiita search failed: ${res.status}`);

  const data = (await res.json()) as Array<{
    title: string;
    url: string;
    likes_count: number;
    created_at: string;
    tags: Array<{ name: string }>;
  }>;

  return data.map((item) => ({
    title: item.title,
    url: item.url,
    likesCount: item.likes_count,
    publishedAt: new Date(item.created_at),
    tags: item.tags.map((t) => t.name),
  }));
}

export async function collectQiita(keywords: string[]): Promise<number> {
  const token = process.env.QIITA_TOKEN;
  if (!token) {
    console.warn("[Qiita] QIITA_TOKEN 未設定（レートリミット60req/h）");
  }

  const kwRecords = await prisma.keyword.findMany({
    where: { userId: "owner", keyword: { in: keywords } },
  });

  let saved = 0;

  for (const kwRecord of kwRecords) {
    try {
      const articles = await searchArticles(kwRecord.keyword, token);

      for (const item of articles) {
        const existing = await prisma.article.findUnique({ where: { url: item.url } });
        if (existing) continue;

        const article = await prisma.article.create({
          data: {
            title: item.title,
            url: item.url,
            summary: `👍 ${item.likesCount} likes | タグ: ${item.tags.join(", ")}`,
            sourceType: "QIITA",
            sourceName: "Qiita",
            publishedAt: item.publishedAt,
          },
        });

        await prisma.articleKeyword.create({
          data: { articleId: article.id, keywordId: kwRecord.id },
        });

        saved++;
      }

      await new Promise((r) => setTimeout(r, 500));
    } catch (err) {
      console.warn(`[Qiita] keyword="${kwRecord.keyword}" 収集失敗:`, (err as Error).message);
    }
  }

  return saved;
}
