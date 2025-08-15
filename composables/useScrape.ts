import { useScrapeStore } from '~/stores/scrapeStore'
import type { GenerationOptions } from '~/types/scrape'

/**
 * Composable for scraping functionality
 * Provides easy access to scrape store and common operations
 */
export const useScrape = () => {
  const store = useScrapeStore()

  // URL管理のヘルパー関数
  const urlHelpers = {
    add: (url: string) => store.addUrl(url),
    remove: (index: number) => store.removeUrl(index),
    clear: () => store.clearUrls(),
    update: (index: number, newUrl: string) => store.updateUrl(index, newUrl),
    validate: (url: string) => {
      try {
        new URL(url)
        return { valid: true, error: null }
      } catch (error) {
        return { valid: false, error: 'Invalid URL format' }
      }
    }
  }

  // スクレイピング操作のヘルパー関数
  const scrapingHelpers = {
    start: () => store.setScrapingActive(true),
    stop: () => store.setScrapingActive(false),
    updateProgress: (url: string, status: 'pending' | 'in-progress' | 'completed' | 'failed') =>
      store.updateScrapingProgress(url, status),
    initialize: (urls: string[]) => store.initializeScrapingProgress(urls)
  }

  // コンテンツ選択のヘルパー関数
  const selectionHelpers = {
    selectText: (textId: string, sourceUrl: string, content: string, type: 'title' | 'description' | 'heading' | 'custom', priority = 1) =>
      store.selectText(textId, sourceUrl, content, type, priority),
    deselectText: (textId: string) => store.deselectText(textId),
    selectImage: (imageId: string, sourceUrl: string, src: string, alt: string, role: 'background' | 'overlay' | 'element') =>
      store.selectImage(imageId, sourceUrl, src, alt, role),
    deselectImage: (imageId: string) => store.deselectImage(imageId),
    clear: () => store.clearSelectedContent(),
    isTextSelected: (textId: string) => store.selectedContent.texts.some(t => t.id === textId),
    isImageSelected: (imageId: string) => store.selectedContent.images.some(i => i.id === imageId)
  }

  // 画像生成のヘルパー関数
  const generationHelpers = {
    start: () => store.setGenerating(true),
    stop: () => store.setGenerating(false),
    save: (image: any, options: GenerationOptions) => {
      store.addGeneratedImage(image)
      store.saveToHistory(image, options)
    },
    remove: (imageId: string) => store.removeGeneratedImage(imageId),
    clearHistory: () => store.clearGenerationHistory()
  }

  return {
    // Store state (reactive)
    state: readonly(store.$state),

    // Getters (computed)
    urlCount: computed(() => store.urlCount),
    validUrls: computed(() => store.validUrls),
    invalidUrls: computed(() => store.invalidUrls),
    totalProgress: computed(() => store.totalProgress),
    completedScrapes: computed(() => store.completedScrapes),
    failedScrapes: computed(() => store.failedScrapes),
    successfulResults: computed(() => store.successfulResults),
    totalImages: computed(() => store.totalImages),
    totalTexts: computed(() => store.totalTexts),
    selectedTextCount: computed(() => store.selectedTextCount),
    selectedImageCount: computed(() => store.selectedImageCount),
    hasSelectedContent: computed(() => store.hasSelectedContent),
    latestGeneratedImage: computed(() => store.latestGeneratedImage),
    generationHistoryCount: computed(() => store.generationHistoryCount),

    // Helper functions
    urls: urlHelpers,
    scraping: scrapingHelpers,
    selection: selectionHelpers,
    generation: generationHelpers,

    // Direct store access for advanced usage
    store
  }
}
