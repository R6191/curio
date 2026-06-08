import { prisma } from "@curio/database";

const REDDIT_TOKEN_URL = "https://www.reddit.com/api/v1/access_token";
const REDDIT_API_URL = "https://oauth.reddit.com";

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const clientId = process.env.REDDIT_CLIENT_ID;
  const clientSecret = process.env.REDDIT_CLIENT_SECRET;
  const userAgent = process.env.REDDIT_USER_AGENT ?? "curio/0.1";

  if (!clientId || !clientSecret) {
    throw new Error("REDDIT_CLIENT_ID / REDDIT_CLIENT_SECRET が未設定です");
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch(REDDIT_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": userAgent,
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) throw new Error(`Reddit auth failed: ${res.status}`);

  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };

  return cachedToken.token;
}

async function fetchRedditPosts(
  keyword: string,
  token: string
): Promise<Array<{ title: string; url: string; score: number; numComments: number; subreddit: string; createdAt: Date }>> {
  const userAgent = process.env.REDDIT_USER_AGENT ?? "curio/0.1";
  const searchUrl = `${REDDIT_API_URL}/search.json?q=${encodeURIComponent(keyword)}&sort=hot&limit=10&type=link`;

  const res = await fetch(searchUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
      "User-Agent": userAgent,
    },
  });

  if (!res.ok) throw new Error(`Reddit search failed: ${res.status}`);

  const data = (await res.json()) as {
    data: {
      children: Array<{
        data: {
          title: string;
          url: string;
          score: number;
          num_comments: number;
          permalink: string;
          subreddit: string;
          created_utc: number;
        };
      }>;
    };
  };

  return data.data.children.map((c) => ({
    title: c.data.title,
    url: `https://www.reddit.com${c.data.permalink}`,
    score: c.data.score,
    numComments: c.data.num_comments,
    subreddit: c.data.subreddit,
    createdAt: new Date(c.data.created_utc * 1000),
  }));
}

export async function collectReddit(keywords: string[]): Promise<number> {
  let token: string;
  try {
    token = await getAccessToken();
  } catch (err) {
    console.warn("[Reddit] 認証スキップ:", (err as Error).message);
    return 0;
  }

  const kwRecords = await prisma.keyword.findMany({
    where: { userId: "owner", keyword: { in: keywords } },
  });

  let saved = 0;

  for (const kwRecord of kwRecords) {
    try {
      const posts = await fetchRedditPosts(kwRecord.keyword, token);

      for (const post of posts) {
        const existing = await prisma.article.findUnique({ where: { url: post.url } });
        if (existing) continue;

        const article = await prisma.article.create({
          data: {
            title: post.title,
            url: post.url,
            sourceType: "REDDIT",
            sourceName: `r/${post.subreddit}`,
            publishedAt: post.createdAt,
          },
        });

        await prisma.articleKeyword.create({
          data: { articleId: article.id, keywordId: kwRecord.id },
        });

        saved++;
      }

      await new Promise((r) => setTimeout(r, 1000));
    } catch (err) {
      console.warn(`[Reddit] keyword="${kwRecord.keyword}" 収集失敗:`, (err as Error).message);
    }
  }

  return saved;
}
