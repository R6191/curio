"use client";

import { useState } from "react";
import useSWR from "swr";
import { getArticles, getKeywords, Article, PaginatedArticles } from "@/lib/api";
import { ArticleCard } from "@/components/ArticleCard";

const SOURCE_TYPES = [
  { value: "", label: "すべて" },
  { value: "RSS", label: "RSS" },
  { value: "REDDIT", label: "Reddit" },
  { value: "GITHUB", label: "GitHub" },
  { value: "QIITA", label: "Qiita" },
];

export default function TimelinePage() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [sourceType, setSourceType] = useState("");

  const { data: keywords } = useSWR("keywords", getKeywords);
  const { data, mutate } = useSWR<PaginatedArticles>(
    ["articles", page, keyword, sourceType],
    () => getArticles({ page, keyword: keyword || undefined, sourceType: sourceType || undefined })
  );

  const handleUpdate = (updated: Article) => {
    mutate((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        articles: prev.articles.map((a) => (a.id === updated.id ? updated : a)),
      };
    }, false);
  };

  const articles = data?.articles ?? [];
  const pagination = data?.pagination;

  return (
    <div className="mx-auto max-w-2xl">
      {/* ヘッダー */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-zinc-100 px-4 py-3">
        <h1 className="text-lg font-bold text-zinc-900 mb-3">タイムライン</h1>

        {/* フィルター */}
        <div className="flex gap-2 flex-wrap">
          {/* キーワードフィルター */}
          <select
            value={keyword}
            onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
            className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-300"
          >
            <option value="">キーワード: すべて</option>
            {keywords?.map((kw) => (
              <option key={kw.id} value={kw.keyword}>{kw.keyword}</option>
            ))}
          </select>

          {/* ソースタイプフィルター */}
          <div className="flex gap-1">
            {SOURCE_TYPES.map((s) => (
              <button
                key={s.value}
                onClick={() => { setSourceType(s.value); setPage(1); }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  sourceType === s.value
                    ? "bg-zinc-900 text-white"
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 記事一覧 */}
      {articles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-zinc-400">
          <svg className="mb-3 h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
          </svg>
          <p className="text-sm">記事がまだありません</p>
          <p className="text-xs mt-1">設定からフィードを追加して取得してください</p>
        </div>
      ) : (
        <>
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} onUpdate={handleUpdate} />
          ))}

          {/* ページネーション */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 py-6">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm disabled:opacity-40 hover:bg-zinc-50"
              >
                前へ
              </button>
              <span className="text-sm text-zinc-500">
                {page} / {pagination.totalPages}
              </span>
              <button
                disabled={page === pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm disabled:opacity-40 hover:bg-zinc-50"
              >
                次へ
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
