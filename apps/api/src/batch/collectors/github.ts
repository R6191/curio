import { prisma } from "@curio/database";

const GITHUB_API_URL = "https://api.github.com";

async function searchRepositories(
  keyword: string,
  token?: string
): Promise<Array<{ title: string; url: string; description: string; stars: number; updatedAt: Date }>> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(
    `${GITHUB_API_URL}/search/repositories?q=${encodeURIComponent(keyword)}&sort=stars&per_page=10`,
    { headers }
  );

  if (!res.ok) throw new Error(`GitHub search failed: ${res.status}`);

  const data = (await res.json()) as {
    items: Array<{
      full_name: string;
      html_url: string;
      description: string | null;
      stargazers_count: number;
      updated_at: string;
    }>;
  };

  return data.items.map((item) => ({
    title: item.full_name,
    url: item.html_url,
    description: item.description ?? "",
    stars: item.stargazers_count,
    updatedAt: new Date(item.updated_at),
  }));
}

export async function collectGithub(keywords: string[]): Promise<number> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.warn("[GitHub] GITHUB_TOKEN 未設定（レートリミット60req/h）");
  }

  const kwRecords = await prisma.keyword.findMany({
    where: { userId: "owner", keyword: { in: keywords } },
  });

  let saved = 0;

  for (const kwRecord of kwRecords) {
    try {
      const repos = await searchRepositories(kwRecord.keyword, token);

      for (const repo of repos) {
        const existing = await prisma.article.findUnique({ where: { url: repo.url } });
        if (existing) continue;

        const article = await prisma.article.create({
          data: {
            title: repo.title,
            url: repo.url,
            summary: repo.description ? `⭐ ${repo.stars} - ${repo.description}` : `⭐ ${repo.stars}`,
            sourceType: "GITHUB",
            sourceName: "GitHub",
            publishedAt: repo.updatedAt,
          },
        });

        await prisma.articleKeyword.create({
          data: { articleId: article.id, keywordId: kwRecord.id },
        });

        saved++;
      }

      await new Promise((r) => setTimeout(r, 500));
    } catch (err) {
      console.warn(`[GitHub] keyword="${kwRecord.keyword}" 収集失敗:`, (err as Error).message);
    }
  }

  return saved;
}
