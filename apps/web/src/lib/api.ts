const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const ADMIN_TOKEN = process.env.NEXT_PUBLIC_ADMIN_TOKEN ?? "";

export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ADMIN_TOKEN}`,
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ---- Articles ----
export type Article = {
  id: string;
  title: string;
  url: string;
  summary: string | null;
  publishedAt: string | null;
  fetchedAt: string;
  sourceType: "RSS" | "REDDIT" | "GITHUB" | "QIITA";
  sourceName: string;
  isRead: boolean;
  isFavorite: boolean;
  keywords: { articleId: string; keywordId: string; keyword: { id: string; keyword: string } }[];
};

export type PaginatedArticles = {
  articles: Article[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

export function getArticles(params?: {
  page?: number;
  keyword?: string;
  sourceType?: string;
  favorite?: boolean;
}) {
  const q = new URLSearchParams();
  if (params?.page) q.set("page", String(params.page));
  if (params?.keyword) q.set("keyword", params.keyword);
  if (params?.sourceType) q.set("sourceType", params.sourceType);
  if (params?.favorite) q.set("favorite", "true");
  return apiFetch<PaginatedArticles>(`/api/articles?${q}`);
}

export function searchArticles(query: string, page = 1) {
  return apiFetch<PaginatedArticles>("/api/articles/search", {
    method: "POST",
    body: JSON.stringify({ q: query, page }),
  });
}

export function patchArticle(id: string, data: { isRead?: boolean; isFavorite?: boolean }) {
  return apiFetch<Article>(`/api/articles/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// ---- Keywords ----
export type Keyword = { id: string; keyword: string; createdAt: string };

export function getKeywords() {
  return apiFetch<Keyword[]>("/api/keywords");
}

export function createKeyword(keyword: string) {
  return apiFetch<Keyword>("/api/keywords", {
    method: "POST",
    body: JSON.stringify({ keyword }),
  });
}

export function deleteKeyword(id: string) {
  return apiFetch<void>(`/api/keywords/${id}`, { method: "DELETE" });
}

// ---- Feeds ----
export type Feed = { id: string; name: string; url: string; createdAt: string };

export function getFeeds() {
  return apiFetch<Feed[]>("/api/feeds");
}

export function createFeed(name: string, url: string) {
  return apiFetch<Feed>("/api/feeds", {
    method: "POST",
    body: JSON.stringify({ name, url }),
  });
}

export function deleteFeed(id: string) {
  return apiFetch<void>(`/api/feeds/${id}`, { method: "DELETE" });
}

// ---- Batch ----
export function runBatch() {
  return apiFetch<{ ok: boolean; savedRss: number; savedReddit: number; savedGithub: number; savedQiita: number; total: number }>(
    "/api/batch/collect",
    { method: "POST" }
  );
}
