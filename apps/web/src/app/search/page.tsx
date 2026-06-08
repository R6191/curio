"use client";

import { useState } from "react";
import { searchArticles, Article, PaginatedArticles } from "@/lib/api";
import { ArticleCard } from "@/components/ArticleCard";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<PaginatedArticles | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);

  const doSearch = async (q: string, p = 1) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const res = await searchArticles(q, p);
      setResult(res);
      setPage(p);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = (updated: Article) => {
    setResult((prev) =>
      prev
        ? { ...prev, articles: prev.articles.map((a) => (a.id === updated.id ? updated : a)) }
        : prev
    );
  };

  return (
    <div className="mx-auto max-w-2xl">
      {/* ヘッダー */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-zinc-100 px-4 py-3">
        <h1 className="text-lg font-bold text-zinc-900 mb-3">検索</h1>
        <form
          onSubmit={(e) => { e.preventDefault(); doSearch(query); }}
          className="flex gap-2"
        >
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="キーワードで検索..."
            className="flex-1 rounded-full border border-zinc-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-300"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
          >
            {loading ? "検索中..." : "検索"}
          </button>
        </form>
      </div>

      {/* 結果 */}
      {result === null ? (
        <div className="flex flex-col items-center justify-center py-24 text-zinc-400">
          <svg className="mb-3 h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607z" />
          </svg>
          <p className="text-sm">キーワードを入力して検索</p>
        </div>
      ) : result.articles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-zinc-400">
          <p className="text-sm">「{query}」の検索結果はありません</p>
        </div>
      ) : (
        <>
          <p className="px-4 py-2 text-xs text-zinc-400">
            {result.pagination.total} 件の結果
          </p>
          {result.articles.map((article) => (
            <ArticleCard key={article.id} article={article} onUpdate={handleUpdate} />
          ))}
          {result.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 py-6">
              <button
                disabled={page === 1}
                onClick={() => doSearch(query, page - 1)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm disabled:opacity-40 hover:bg-zinc-50"
              >
                前へ
              </button>
              <span className="text-sm text-zinc-500">{page} / {result.pagination.totalPages}</span>
              <button
                disabled={page === result.pagination.totalPages}
                onClick={() => doSearch(query, page + 1)}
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
