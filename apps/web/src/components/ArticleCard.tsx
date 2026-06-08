"use client";

import { useState } from "react";
import { Article, patchArticle } from "@/lib/api";
import { SourceBadge } from "./SourceBadge";

function timeAgo(dateStr: string | null): string {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 60) return `${min}分前`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}時間前`;
  return `${Math.floor(h / 24)}日前`;
}

export function ArticleCard({
  article,
  onUpdate,
}: {
  article: Article;
  onUpdate?: (updated: Article) => void;
}) {
  const [isFavorite, setIsFavorite] = useState(article.isFavorite);
  const [isRead, setIsRead] = useState(article.isRead);

  const handleOpen = async () => {
    window.open(article.url, "_blank", "noopener,noreferrer");
    if (!isRead) {
      setIsRead(true);
      const updated = await patchArticle(article.id, { isRead: true });
      onUpdate?.(updated);
    }
  };

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !isFavorite;
    setIsFavorite(next);
    const updated = await patchArticle(article.id, { isFavorite: next });
    onUpdate?.(updated);
  };

  return (
    <div
      className={`group flex gap-3 border-b border-zinc-100 px-4 py-3 hover:bg-zinc-50 cursor-pointer transition-colors ${
        isRead ? "opacity-60" : ""
      }`}
      onClick={handleOpen}
    >
      {/* 左：未読ドット */}
      <div className="mt-2 w-2 shrink-0">
        {!isRead && (
          <span className="block h-2 w-2 rounded-full bg-blue-500" />
        )}
      </div>

      {/* 中：本文 */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <SourceBadge type={article.sourceType} />
          <span className="text-xs text-zinc-400 truncate">{article.sourceName}</span>
          <span className="text-xs text-zinc-300 ml-auto shrink-0">
            {timeAgo(article.publishedAt ?? article.fetchedAt)}
          </span>
        </div>
        <p className="text-sm font-medium text-zinc-900 leading-snug line-clamp-2">
          {article.title}
        </p>
        {article.summary && (
          <p className="mt-0.5 text-xs text-zinc-500 line-clamp-2 leading-relaxed">
            {article.summary}
          </p>
        )}
        {article.keywords.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {article.keywords.map((ak) => (
              <span
                key={ak.keywordId}
                className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500"
              >
                {ak.keyword.keyword}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 右：お気に入りボタン */}
      <button
        onClick={toggleFavorite}
        className="mt-1 shrink-0 text-zinc-300 hover:text-yellow-400 transition-colors"
        aria-label={isFavorite ? "お気に入り解除" : "お気に入り追加"}
      >
        {isFavorite ? (
          <svg className="h-4 w-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.955a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.955c.3.921-.755 1.688-1.538 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.783.57-1.838-.197-1.538-1.118l1.287-3.955a1 1 0 00-.364-1.118L2.063 9.382c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.955z" />
          </svg>
        ) : (
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
          </svg>
        )}
      </button>
    </div>
  );
}
