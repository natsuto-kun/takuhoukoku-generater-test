import { defineStore } from 'pinia'
import type {
  ScrapeResult,
  ScrapeError,
  SelectedText,
  SelectedImage,
  GeneratedImage,
  GenerationHistoryItem,
  ScrapingStatus,
  GenerationOptions,
  ImageData
} from '~/types/scrape'

export interface ScrapeState {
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
  isGenerating: boolean
}

export const useScrapeStore = defineStore('scrape', {
  state: (): ScrapeState => ({
    // URLs管理
    inputUrls: [],

    // スクレイピング状態
    isScrapingActive: false,
    scrapingProgress: {},

    // 結果データ
    scrapeResults: [],
    scrapeErrors: [],

    // 選択状態
    selectedContent: {
      texts: [],
      images: []
    },

    // 画像生成
    generatedImages: [],
    generationHistory: [],
    isGenerating: false
  }),

  getters: {
    // URL管理関連
    urlCount: (state) => state.inputUrls.length,
    validUrls: (state) => state.inputUrls.filter(url => isValidUrl(url)),
    invalidUrls: (state) => state.inputUrls.filter(url => !isValidUrl(url)),

    // スクレイピング進捗関連
    totalProgress: (state) => {
      const total = Object.keys(state.scrapingProgress).length
      if (total === 0) return 0
      const completed = Object.values(state.scrapingProgress).filter(
        status => status === 'completed' || status === 'failed'
      ).length
      return Math.round((completed / total) * 100)
    },

    completedScrapes: (state) =>
      Object.values(state.scrapingProgress).filter(status => status === 'completed').length,

    failedScrapes: (state) =>
      Object.values(state.scrapingProgress).filter(status => status === 'failed').length,

    // 結果関連
    successfulResults: (state) => state.scrapeResults.filter(result => result.metadata.statusCode === 200),
    totalImages: (state) => state.scrapeResults.reduce((total, result) => total + result.images.length, 0),
    totalTexts: (state) => state.scrapeResults.reduce((total, result) =>
      total + result.headings.length + (result.title ? 1 : 0) + (result.description ? 1 : 0), 0),

    // 選択関連
    selectedTextCount: (state) => state.selectedContent.texts.length,
    selectedImageCount: (state) => state.selectedContent.images.length,
    hasSelectedContent: (state) =>
      state.selectedContent.texts.length > 0 || state.selectedContent.images.length > 0,

    // 画像生成関連
    latestGeneratedImage: (state) =>
      state.generatedImages.length > 0 ? state.generatedImages[state.generatedImages.length - 1] : null,

    generationHistoryCount: (state) => state.generationHistory.length
  },

  actions: {
    // URL管理
    addUrl(url: string) {
      if (url.trim() && !this.inputUrls.includes(url.trim())) {
        this.inputUrls.push(url.trim())
      }
    },

    removeUrl(index: number) {
      if (index >= 0 && index < this.inputUrls.length) {
        this.inputUrls.splice(index, 1)
      }
    },

    clearUrls() {
      this.inputUrls = []
      this.scrapingProgress = {}
    },

    updateUrl(index: number, newUrl: string) {
      if (index >= 0 && index < this.inputUrls.length) {
        this.inputUrls[index] = newUrl.trim()
      }
    },

    // スクレイピング状態管理
    setScrapingActive(active: boolean) {
      this.isScrapingActive = active
    },

    updateScrapingProgress(url: string, status: ScrapingStatus) {
      this.scrapingProgress[url] = status
    },

    initializeScrapingProgress(urls: string[]) {
      this.scrapingProgress = {}
      urls.forEach(url => {
        this.scrapingProgress[url] = 'pending'
      })
    },

    // 結果管理
    addScrapeResult(result: ScrapeResult) {
      // 既存の結果を更新または新規追加
      const existingIndex = this.scrapeResults.findIndex(r => r.url === result.url)
      if (existingIndex >= 0) {
        this.scrapeResults[existingIndex] = result
      } else {
        this.scrapeResults.push(result)
      }
    },

    addScrapeError(error: ScrapeError) {
      this.scrapeErrors.push(error)
    },

    clearResults() {
      this.scrapeResults = []
      this.scrapeErrors = []
      this.selectedContent = { texts: [], images: [] }
    },

    // コンテンツ選択管理
    selectText(textId: string, sourceUrl: string, content: string, type: SelectedText['type'], priority: number = 1) {
      const existingIndex = this.selectedContent.texts.findIndex(t => t.id === textId)
      if (existingIndex >= 0) {
        // 既存の選択を更新
        this.selectedContent.texts[existingIndex] = {
          id: textId,
          sourceUrl,
          content,
          type,
          priority
        }
      } else {
        // 新規選択を追加
        this.selectedContent.texts.push({
          id: textId,
          sourceUrl,
          content,
          type,
          priority
        })
      }
    },

    deselectText(textId: string) {
      const index = this.selectedContent.texts.findIndex(t => t.id === textId)
      if (index >= 0) {
        this.selectedContent.texts.splice(index, 1)
      }
    },

    selectImage(imageId: string, sourceUrl: string, src: string, alt: string, role: SelectedImage['role']) {
      const existingIndex = this.selectedContent.images.findIndex(i => i.id === imageId)
      if (existingIndex >= 0) {
        // 既存の選択を更新
        this.selectedContent.images[existingIndex] = {
          id: imageId,
          sourceUrl,
          src,
          alt,
          role
        }
      } else {
        // 新規選択を追加
        this.selectedContent.images.push({
          id: imageId,
          sourceUrl,
          src,
          alt,
          role
        })
      }
    },

    deselectImage(imageId: string) {
      const index = this.selectedContent.images.findIndex(i => i.id === imageId)
      if (index >= 0) {
        this.selectedContent.images.splice(index, 1)
      }
    },

    clearSelectedContent() {
      this.selectedContent = { texts: [], images: [] }
    },

    // 画像生成管理
    setGenerating(generating: boolean) {
      this.isGenerating = generating
    },

    addGeneratedImage(image: GeneratedImage) {
      this.generatedImages.push(image)
    },

    saveToHistory(image: GeneratedImage, options: GenerationOptions) {
      const historyItem: GenerationHistoryItem = {
        id: `history_${Date.now()}`,
        timestamp: new Date(),
        generatedImage: image,
        selectedContent: {
          texts: [...this.selectedContent.texts],
          images: [...this.selectedContent.images]
        },
        options
      }
      this.generationHistory.push(historyItem)
    },

    clearGenerationHistory() {
      this.generationHistory = []
    },

    removeGeneratedImage(imageId: string) {
      const index = this.generatedImages.findIndex(img => img.id === imageId)
      if (index >= 0) {
        this.generatedImages.splice(index, 1)
      }
    }
  }
})

// ヘルパー関数
function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}
