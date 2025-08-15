# Design Document

## Overview

複数URLのスクレイピングと画像生成機能を持つNuxt3アプリケーションの設計書です。現在の単一URL対応システムを拡張し、Piniaによる状態管理を導入して、複数のWebページから同時にデータを収集し、それらを組み合わせた画像生成を可能にします。

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph "Frontend (Vue 3 + Nuxt 3)"
        A[Pages/index.vue] --> B[Components/MultiUrlScraper.vue]
        A --> C[Components/ScrapeResultsViewer.vue]
        A --> D[Components/ImageGenerator.vue]
        B --> E[Store/scrapeStore.ts]
        C --> E
        D --> E
    end

    subgraph "State Management (Pinia)"
        E --> F[Actions]
        E --> G[Getters]
        E --> H[State]
    end

    subgraph "Backend API (Nitro)"
        I[/api/scrape-multiple.post.ts] --> J[Scraping Service]
        K[/api/generate-from-multiple.post.ts] --> L[Image Generation Service]
        J --> M[External Websites]
        L --> N[Canvas API]
    end

    F --> I
    F --> K
```

### Data Flow

1. **Input Phase**: ユーザーが複数URLを入力
2. **Scraping Phase**: 並行してWebページをスクレイピング
3. **Storage Phase**: Piniaストアに結果を保存
4. **Selection Phase**: ユーザーが使用するコンテンツを選択
5. **Generation Phase**: 選択されたコンテンツから画像を生成
6. **Output Phase**: 生成された画像を表示・ダウンロード

## Components and Interfaces

### Frontend Components

#### 1. MultiUrlScraper.vue
複数URLの入力とスクレイピング実行を担当

**Props:**
- なし

**Emits:**
- `scraping-started`: スクレイピング開始時
- `scraping-completed`: スクレイピング完了時

**Key Features:**
- 動的URL入力フィールド（追加・削除可能）
- URL形式バリデーション
- 並行スクレイピング進捗表示
- エラーハンドリング

#### 2. ScrapeResultsViewer.vue
スクレイピング結果の表示と選択機能

**Props:**
- `results: ScrapeResult[]`

**Emits:**
- `content-selected`: コンテンツ選択時

**Key Features:**
- URL別結果表示
- 画像プレビューギャラリー
- テキストコンテンツ表示
- 選択可能なUI（チェックボックス）

#### 3. ImageGenerator.vue
選択されたコンテンツから画像生成

**Props:**
- `selectedContent: SelectedContent`

**Emits:**
- `image-generated`: 画像生成完了時

**Key Features:**
- 生成オプション設定
- プレビュー機能
- ダウンロード機能

### Backend APIs

#### 1. /api/scrape-multiple.post.ts
複数URLの並行スクレイピング

**Request Interface:**
```typescript
interface MultiScrapeRequest {
  urls: string[]
  options?: {
    timeout?: number
    maxConcurrent?: number
  }
}
```

**Response Interface:**
```typescript
interface MultiScrapeResponse {
  results: ScrapeResult[]
  errors: ScrapeError[]
  summary: {
    total: number
    successful: number
    failed: number
  }
}
```

#### 2. /api/generate-from-multiple.post.ts
複数ソースからの画像生成

**Request Interface:**
```typescript
interface MultiGenerationRequest {
  selectedTexts: string[]
  selectedImages: string[]
  layout: 'collage' | 'overlay' | 'sequence'
  dimensions: { width: number; height: number }
  styling: ImageStyling
}
```

### State Management (Pinia)

#### Store Structure

```typescript
interface ScrapeState {
  // URLs管理
  inputUrls: string[]

  // スクレイピング状態
  isScrapingActive: boolean
  scrapingProgress: Record<string, ScrapingStatus>

  // 結果データ
  scrapeResults: ScrapeResult[]
  scrapeErrors: ScrapeError[]

  // 選択状態
  selectedContent: {
    texts: SelectedText[]
    images: SelectedImage[]
  }

  // 画像生成
  generatedImages: GeneratedImage[]
  generationHistory: GenerationHistoryItem[]
}
```

## Data Models

### Core Data Types

```typescript
interface ScrapeResult {
  id: string
  url: string
  timestamp: Date
  title: string
  description: string
  headings: string[]
  links: LinkData[]
  images: ImageData[]
  metadata: {
    loadTime: number
    contentLength: number
    statusCode: number
  }
}

interface ImageData {
  id: string
  src: string
  alt: string
  dimensions?: { width: number; height: number }
  fileSize?: number
  selected: boolean
}

interface SelectedText {
  id: string
  sourceUrl: string
  content: string
  type: 'title' | 'description' | 'heading' | 'custom'
  priority: number
}

interface SelectedImage {
  id: string
  sourceUrl: string
  src: string
  alt: string
  role: 'background' | 'overlay' | 'element'
}

interface GeneratedImage {
  id: string
  timestamp: Date
  image: string // base64
  metadata: {
    width: number
    height: number
    sources: string[]
    layout: string
    styling: ImageStyling
  }
}
```

### Pinia Store Actions

```typescript
interface ScrapeStoreActions {
  // URL管理
  addUrl(url: string): void
  removeUrl(index: number): void
  clearUrls(): void

  // スクレイピング
  scrapeMultipleUrls(urls: string[]): Promise<void>
  retryScraping(url: string): Promise<void>

  // コンテンツ選択
  selectText(textId: string): void
  deselectText(textId: string): void
  selectImage(imageId: string, role: ImageRole): void
  deselectImage(imageId: string): void

  // 画像生成
  generateImage(options: GenerationOptions): Promise<GeneratedImage>
  saveGeneratedImage(image: GeneratedImage): void
  clearGenerationHistory(): void
}
```

## Error Handling

### Error Categories

1. **Network Errors**
   - Connection timeout
   - DNS resolution failure
   - HTTP errors (4xx, 5xx)

2. **Content Errors**
   - Invalid HTML structure
   - Missing required elements
   - Image loading failures

3. **Generation Errors**
   - Canvas rendering failures
   - Memory limitations
   - Invalid parameters

### Error Handling Strategy

```typescript
interface ErrorHandling {
  // 段階的フォールバック
  retryMechanism: {
    maxRetries: 3
    backoffStrategy: 'exponential'
    retryableErrors: string[]
  }

  // ユーザーフィードバック
  userNotification: {
    showProgress: boolean
    detailedErrors: boolean
    recoveryOptions: boolean
  }

  // ログ記録
  logging: {
    level: 'error' | 'warn' | 'info'
    includeStackTrace: boolean
    persistErrors: boolean
  }
}
```

## Testing Strategy

### Unit Testing

1. **Store Testing**
   - Pinia actions and getters
   - State mutations
   - Error handling

2. **Component Testing**
   - Props and emits
   - User interactions
   - Conditional rendering

3. **API Testing**
   - Request/response validation
   - Error scenarios
   - Performance benchmarks

### Integration Testing

1. **End-to-End Workflows**
   - Complete scraping flow
   - Image generation process
   - Error recovery scenarios

2. **Cross-Component Communication**
   - Store integration
   - Event handling
   - Data synchronization

### Test Structure

```typescript
// Example test structure
describe('ScrapeStore', () => {
  describe('scrapeMultipleUrls', () => {
    it('should handle successful scraping of multiple URLs')
    it('should handle partial failures gracefully')
    it('should update progress correctly')
    it('should store results in correct format')
  })

  describe('content selection', () => {
    it('should allow selecting and deselecting content')
    it('should maintain selection state across components')
    it('should validate selection constraints')
  })
})
```

## Performance Considerations

### Optimization Strategies

1. **Concurrent Processing**
   - 並行スクレイピング（最大5URL同時）
   - 非同期画像読み込み
   - バックグラウンド処理

2. **Memory Management**
   - 大きな画像の自動リサイズ
   - 不要なデータの自動削除
   - メモリ使用量監視

3. **Caching Strategy**
   - スクレイピング結果のセッションキャッシュ
   - 画像プレビューのキャッシュ
   - API レスポンスキャッシュ

4. **UI Responsiveness**
   - 仮想スクロール（大量画像表示）
   - 遅延読み込み
   - プログレッシブ表示

## Security Considerations

### Input Validation
- URL形式検証
- ドメイン制限オプション
- XSS防止

### Resource Protection
- レート制限
- タイムアウト設定
- メモリ使用量制限

### Data Privacy
- 一時的なデータ保存
- セッション終了時のクリーンアップ
- 外部リソースアクセス制御
