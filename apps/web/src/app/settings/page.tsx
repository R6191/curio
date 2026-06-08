"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  getFeeds, createFeed, deleteFeed, Feed,
  getKeywords, createKeyword, deleteKeyword, Keyword,
  runBatch,
} from "@/lib/api";

function FeedSection() {
  const { data: feeds, mutate } = useSWR<Feed[]>("feeds", getFeeds);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    setLoading(true);
    try {
      const created = await createFeed(name.trim(), url.trim());
      mutate((prev) => (prev ? [...prev, created] : [created]), false);
      setName("");
      setUrl("");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteFeed(id);
    mutate((prev) => prev?.filter((f) => f.id !== id), false);
  };

  return (
    <section>
      <h2 className="text-sm font-semibold text-zinc-900 mb-3">RSSフィード</h2>

      {/* 追加フォーム */}
      <form onSubmit={handleAdd} className="mb-4 space-y-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="フィード名（例: TechCrunch）"
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-300"
        />
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="フィードURL（例: https://techcrunch.com/feed/）"
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-300"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
        >
          {loading ? "追加中..." : "フィードを追加"}
        </button>
      </form>

      {/* フィード一覧 */}
      <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-100">
        {feeds?.length === 0 && (
          <li className="px-3 py-3 text-xs text-zinc-400">フィードが未登録です</li>
        )}
        {feeds?.map((feed) => (
          <li key={feed.id} className="flex items-center justify-between px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-sm font-medium text-zinc-800 truncate">{feed.name}</p>
              <p className="text-xs text-zinc-400 truncate">{feed.url}</p>
            </div>
            <button
              onClick={() => handleDelete(feed.id)}
              className="ml-3 shrink-0 text-zinc-300 hover:text-red-500 transition-colors"
              aria-label="削除"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function KeywordSection() {
  const { data: keywords, mutate } = useSWR<Keyword[]>("keywords", getKeywords);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    try {
      const created = await createKeyword(input.trim());
      mutate((prev) => (prev ? [created, ...prev] : [created]), false);
      setInput("");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteKeyword(id);
    mutate((prev) => prev?.filter((k) => k.id !== id), false);
  };

  return (
    <section>
      <h2 className="text-sm font-semibold text-zinc-900 mb-3">興味キーワード</h2>

      <form onSubmit={handleAdd} className="mb-4 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="例: TypeScript"
          className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-300"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
        >
          追加
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {keywords?.length === 0 && (
          <p className="text-xs text-zinc-400">キーワードが未登録です</p>
        )}
        {keywords?.map((kw) => (
          <span
            key={kw.id}
            className="flex items-center gap-1.5 rounded-full bg-zinc-100 pl-3 pr-2 py-1 text-sm text-zinc-700"
          >
            {kw.keyword}
            <button
              onClick={() => handleDelete(kw.id)}
              className="text-zinc-400 hover:text-red-500 transition-colors"
              aria-label={`${kw.keyword}を削除`}
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
        ))}
      </div>
    </section>
  );
}

function BatchSection() {
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = async () => {
    setLoading(true);
    setStatus(null);
    try {
      const result = await runBatch();
      setStatus(
        `取得完了！ RSS: ${result.savedRss}件 Reddit: ${result.savedReddit}件 GitHub: ${result.savedGithub}件 Qiita: ${result.savedQiita}件（合計 ${result.total}件）`
      );
    } catch (err) {
      setStatus(`エラー: ${(err as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h2 className="text-sm font-semibold text-zinc-900 mb-3">手動取得</h2>
      <p className="text-xs text-zinc-500 mb-3">
        登録したフィード・キーワードから今すぐ情報を取得します（通常は1日1回自動実行）
      </p>
      <button
        onClick={handleRun}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
      >
        {loading ? (
          <>
            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            取得中...（1〜2分かかることがあります）
          </>
        ) : (
          <>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            今すぐ取得
          </>
        )}
      </button>
      {status && (
        <p className={`mt-3 text-xs ${status.startsWith("エラー") ? "text-red-500" : "text-green-600"}`}>
          {status}
        </p>
      )}
    </section>
  );
}

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-zinc-100 px-4 py-3">
        <h1 className="text-lg font-bold text-zinc-900">設定</h1>
      </div>

      <div className="divide-y divide-zinc-100 px-4">
        <div className="py-6"><FeedSection /></div>
        <div className="py-6"><KeywordSection /></div>
        <div className="py-6"><BatchSection /></div>
      </div>
    </div>
  );
}
