# 従業員図鑑

社員の顔写真・担当業務・スキル・趣味などを紹介する、社内向けのプロフィール図鑑（選手名鑑風）です。
`勉強会/design` の設計書（00〜06、画面設計書は第2版）に沿って実装しています。

## 技術スタック

Next.js 16 (App Router) / React 19 / TypeScript / Tailwind CSS 4 / Prisma 6 + SQLite / next-auth 4 (メール+パスワード) / zod / react-hook-form / vitest

## はじめかた

```bash
npm install
cp .env.example .env        # NEXTAUTH_SECRET は必ずランダムな値に変更する
npx prisma migrate dev      # DB作成 + シード投入（事業部5件・スキル10件・管理者・ダミー3名）
npm run dev                 # http://localhost:3000
```

初期管理者: `.env` の `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`（既定 `admin@example.com` / `ChangeMe123!`）

## 主な画面

| URL | 画面 |
|---|---|
| `/login`, `/register` | ログイン / アカウント登録 |
| `/members` | メンバー一覧（カード表示・12件ごとにページ送り） |
| `/search` | 事業部・担当業務キーワード・スキルで検索 |
| `/members/[id]` | メンバー詳細 |
| `/members/new`, `/members/[id]/edit` | プロフィール登録・編集（顔写真 jpg/png/webp 5MBまで） |
| `/admin/masters/divisions`, `/admin/masters/skills` | マスタ管理（管理者のみ） |

## 権限（環境変数 `EDIT_POLICY`）

| 値 | プロフィールの編集・削除 |
|---|---|
| `all`（既定） | ログイン済みなら誰でも |
| `owner_or_admin` | 紐付けられた本人と管理者 |
| `admin_only` | 管理者のみ |

新規登録はログイン済みなら誰でも、マスタ管理は常に管理者のみです。判定は `src/lib/authorization.ts` に集約しています。

## コマンド

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバー |
| `npm test` | 単体テスト（権限判定・検索ロジック） |
| `npm run lint` | 静的解析 |
| `npm run build` / `npm start` | 本番ビルド / 起動 |

## 設計書との差分

- `src/middleware.ts` は Next.js 16 で名称が変わったため `src/proxy.ts` にしています（処理内容は同じ）。
- 画面設計書 第2版で「対象範囲外・申し送り」とされていた `/register` 画面にも、ログイン画面と同じ送信対策（`method="post"`、ハイドレーション完了まで送信ボタン無効）を入れています。
