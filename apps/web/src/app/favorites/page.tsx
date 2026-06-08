"use client";

import useSWR from "swr";
import { getArticles, Article, PaginatedArticles } from "@/lib/api";
import { ArticleCard } from "@/components/ArticleCard";
import { useState } from "react";

export default function FavoritesPage() {
  const [page, setPage] = useState(1);
  const { data, mutate } = useSWR<PaginatedArticles>(
    ["articles", "favorites", page],
    () => getArticles({ favorite: true, page })
  );

  const handleUpdate = (updated: Article) => {
    mutate((prev) => {
      if (!prev) return prev;
      // お気に入り解除したら一覧から除外
      if (!updated.isFavorite) {
        return {
          ...prev,
          articles: prev.articles.filter((a) => a.id !== updated.id),
        };
      }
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
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-zinc-100 px-4 py-3">
        <h1 className="text-lg font-bold text-zinc-900">お気に入り</h1>
      </div>

      {articles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-zinc-400">
          <svg className="mb-3 h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
          </svg>
          <p className="text-sm">お気に入りはまだありません</p>
          <p className="text-xs mt-1">記事右側の☆をタップして追加できます</p>
        </div>
      ) : (
        <>
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} onUpdate={handleUpdate} />
          ))}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 py-6">
              <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-zinc-200 px-4 py-2 text-sm disabled:opacity-40 hover:bg-zinc-50">前へ</button>
              <span className="text-sm text-zinc-500">{page} / {pagination.totalPages}</span>
              <button disabled={page === pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-zinc-200 px-4 py-2 text-sm disabled:opacity-40 hover:bg-zinc-50">次へ</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
