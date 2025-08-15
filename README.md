# Webスクレイピング & 画像生成ツール

Nuxt 3で構築されたWebスクレイピングと画像生成機能を持つWebアプリケーションです。

## 機能

### Webスクレイピング
- URLを入力してWebページの情報を抽出
- タイトル、説明、見出し、リンク、画像を取得
- 相対URLの自動変換
- エラーハンドリングとタイムアウト処理

### 画像生成
- スクレイピングしたデータを使用した画像生成
  - スクレイピングしたタイトル・説明文を使用
  - スクレイピングした画像を背景として使用
  - カスタムテキストの入力も可能
- カスタマイズ可能な設定：
  - 画像サイズ（幅・高さ）
  - 背景画像とテキスト色
  - フォントサイズ
  - オーバーレイの透明度
- 生成された画像のダウンロード機能
- 長いテキストの自動改行処理

## 技術スタック

- **フレームワーク**: Nuxt 3
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS
- **スクレイピング**: Axios + Cheerio
- **画像生成**: Canvas API
- **テスト**: Vitest

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## API エンドポイント

### POST /api/scrape
Webページをスクレイピングします。

**リクエスト:**
```json
{
  "url": "https://example.com"
}
```

**レスポンス:**
```json
{
  "title": "ページタイトル",
  "description": "ページの説明",
  "headings": ["見出し1", "見出し2"],
  "links": [{"text": "リンクテキスト", "href": "URL"}],
  "images": [{"src": "画像URL", "alt": "代替テキスト"}]
}
```

### POST /api/generate-from-scrape
スクレイピング結果から画像を生成します。

**リクエスト:**
```json
{
  "title": "ページタイトル",
  "description": "ページの説明",
  "imageUrl": "https://example.com/background.jpg",
  "width": 800,
  "height": 400,
  "textColor": "#ffffff",
  "fontSize": 36,
  "overlayOpacity": 0.6
}
```

**レスポンス:**
```json
{
  "success": true,
  "image": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
  "width": 800,
  "height": 400,
  "title": "ページタイトル",
  "description": "ページの説明",
  "hasBackgroundImage": true
}
```

## テスト

テストを実行するには：

```bash
# テスト実行
npm run test

# テストUI
npm run test:ui
```

## 使用方法

### 基本的な流れ
1. 開発サーバーを起動
2. ブラウザで `http://localhost:3000` にアクセス

### Webスクレイピング
3. 「Webスクレイピング」タブでURLを入力してスクレイピング実行
4. 結果を確認し、「この結果で画像生成」ボタンをクリック

### 画像生成
5. 「画像生成」タブでスクレイピング結果を使用した画像生成
   - タイトルまたはカスタムテキストを選択
   - 背景画像を選択（スクレイピングした画像から選択可能）
   - 設定をカスタマイズして画像生成
