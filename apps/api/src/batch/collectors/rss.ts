import Parser from "rss-parser";
import { prisma } from "@curio/database";

const parser = new Parser({ timeout: 10000 });

/**
 * 登録済みフィードからRSS記事を取得してDBに保存する
 * @returns 新規保存した記事数
 */
export async function collectRss(): Promise<number> {
  const feeds = await prisma.feed.findMany();

  if (feeds.length === 0) {
    console.log("[RSS] フィード未登録のためスキップ");
    return 0;
  }

  const keywords = await prisma.keyword.findMany({
    where: { userId: "owner" },
  });

  let totalSaved = 0;

  for (const feed of feeds) {
    try {
      console.log(`[RSS] フェッチ中: ${feed.name} (${feed.url})`);
      const parsed = await parser.parseURL(feed.url);

      for (const item of parsed.items) {
        if (!item.link || !item.title) continue;

        // 重複チェック
        const existing = await prisma.article.findUnique({
          where: { url: item.link },
        });
        if (existing) continue;

        // マッチするキーワードを探す
        const titleLower = item.title.toLowerCase();
        const summaryLower = (item.contentSnippet ?? item.summary ?? "").toLowerCase();
        const matchedKeywords = keywords.filter(
          (kw) =>
            titleLower.includes(kw.keyword.toLowerCase()) ||
            summaryLower.includes(kw.keyword.toLowerCase())
        );

        const article = await prisma.article.create({
          data: {
            title: item.title,
            url: item.link,
            summary: item.contentSnippet ?? item.summary ?? null,
            publishedAt: item.pubDate ? new Date(item.pubDate) : null,
            sourceType: "RSS",
            sourceName: feed.name,
            feedId: feed.id,
          },
        });

        if (matchedKeywords.length > 0) {
          await prisma.articleKeyword.createMany({
            data: matchedKeywords.map((kw) => ({
              articleId: article.id,
              keywordId: kw.id,
            })),
            skipDuplicates: true,
          });
        }

        totalSaved++;
      }

      console.log(`[RSS] ${feed.name}: 処理完了`);
    } catch (err) {
      console.error(`[RSS] ${feed.name} の取得に失敗:`, (err as Error).message);
    }
  }

  return totalSaved;
}
