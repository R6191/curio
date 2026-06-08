import { prisma } from "@curio/database";
import { collectRss } from "./collectors/rss.js";
import { collectReddit } from "./collectors/reddit.js";
import { collectGithub } from "./collectors/github.js";
import { collectQiita } from "./collectors/qiita.js";

export type BatchResult = {
  savedRss: number;
  savedReddit: number;
  savedGithub: number;
  savedQiita: number;
  total: number;
};

/**
 * 情報収集バッチのメイン処理
 * RSS / Reddit / GitHub / Qiita から記事を取得してDBに保存する
 */
export async function runCollectionBatch(): Promise<BatchResult> {
  console.log("[Batch] 収集バッチ開始");

  const keywords = await prisma.keyword.findMany({
    where: { userId: "owner" },
    select: { keyword: true },
  });

  const kwList = keywords.map((k) => k.keyword);
  console.log(`[Batch] 対象キーワード: ${kwList.length > 0 ? kwList.join(", ") : "（なし）"}`);

  // Phase 1: RSS（キーワード不要でフィードから全取得）
  const savedRss = await collectRss();

  // Phase 2: Reddit / GitHub / Qiita（キーワードがあれば実行）
  let savedReddit = 0;
  let savedGithub = 0;
  let savedQiita = 0;

  if (kwList.length > 0) {
    [savedReddit, savedGithub, savedQiita] = await Promise.all([
      collectReddit(kwList),
      collectGithub(kwList),
      collectQiita(kwList),
    ]);
  }

  const total = savedRss + savedReddit + savedGithub + savedQiita;
  console.log(
    `[Batch] 収集完了 RSS=${savedRss} Reddit=${savedReddit} GitHub=${savedGithub} Qiita=${savedQiita} 合計=${total}`
  );

  return { savedRss, savedReddit, savedGithub, savedQiita, total };
}
