---
name: project-curio
description: Curio プロジェクトの概要・構成・v1仕様の重要ポイント
metadata:
  type: project
---

AIキュレーションニュースアプリ「Curio」の初期セットアップ完了済み（2026-06-07）。

## 構成
pnpm モノレポ：
- `apps/web` — Next.js 16 (App Router, Tailwind CSS, SWR)
- `apps/api` — Fastify 4 + TypeScript
- `packages/database` — Prisma 5 + PostgreSQL (Supabase)

## v1 重要仕様
- **シングルユーザー設計**：認証は `ADMIN_TOKEN` 固定トークン（Bearer header）のみ
- ログイン・登録画面なし。v2でJWT/OAuth移行予定
- `InterestKeyword.userId` は固定値 `"owner"`
- `User` テーブルは v1 では存在しない（v2で追加予定）
- `ArticleKeyword` は keyword 文字列を直接保持（InterestKeyword への FK なし）
- 記事生成モデル: `claude-sonnet-4-5`

## 認証フロー（v1）
`ADMIN_TOKEN` 環境変数 → `apps/api/src/plugins/auth.ts` の `authenticate` デコレータ → 全APIルートで `onRequest` フック適用

**Why:** シングルユーザー前提のため複雑な認証不要。v2公開時にJWT移行。
**How to apply:** 新しいルートには必ず `app.addHook("onRequest", app.authenticate)` を追加。

## 次のステップ（Phase 1）
1. Supabaseプロジェクト作成 → `.env` 設定 → `pnpm --filter @curio/database db:push`
2. 情報収集バッチ（RSS + Reddit API）
3. Claude APIによる記事生成ロジック
4. フロントエンド実装（タイムライン・キーワード管理）
