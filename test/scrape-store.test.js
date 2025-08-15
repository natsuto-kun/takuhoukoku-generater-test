import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useScrapeStore } from '../stores/scrapeStore'

describe('ScrapeStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('URL Management', () => {
    it('should add valid URLs', () => {
      const store = useScrapeStore()

      store.addUrl('https://example.com')
      store.addUrl('https://test.com')

      expect(store.inputUrls).toHaveLength(2)
      expect(store.inputUrls).toContain('https://example.com')
      expect(store.inputUrls).toContain('https://test.com')
    })

    it('should not add duplicate URLs', () => {
      const store = useScrapeStore()

      store.addUrl('https://example.com')
      store.addUrl('https://example.com')

      expect(store.inputUrls).toHaveLength(1)
    })

    it('should remove URLs by index', () => {
      const store = useScrapeStore()

      store.addUrl('https://example.com')
      store.addUrl('https://test.com')
      store.removeUrl(0)

      expect(store.inputUrls).toHaveLength(1)
      expect(store.inputUrls[0]).toBe('https://test.com')
    })

    it('should clear all URLs', () => {
      const store = useScrapeStore()

      store.addUrl('https://example.com')
      store.addUrl('https://test.com')
      store.clearUrls()

      expect(store.inputUrls).toHaveLength(0)
    })

    it('should update URL at specific index', () => {
      const store = useScrapeStore()

      store.addUrl('https://example.com')
      store.updateUrl(0, 'https://updated.com')

      expect(store.inputUrls[0]).toBe('https://updated.com')
    })
  })

  describe('Getters', () => {
    it('should count URLs correctly', () => {
      const store = useScrapeStore()

      expect(store.urlCount).toBe(0)

      store.addUrl('https://example.com')
      expect(store.urlCount).toBe(1)

      store.addUrl('https://test.com')
      expect(store.urlCount).toBe(2)
    })

    it('should identify valid and invalid URLs', () => {
      const store = useScrapeStore()

      store.addUrl('https://example.com')
      store.addUrl('invalid-url')
      store.addUrl('https://test.com')

      expect(store.validUrls).toHaveLength(2)
      expect(store.invalidUrls).toHaveLength(1)
      expect(store.invalidUrls[0]).toBe('invalid-url')
    })

    it('should calculate scraping progress correctly', () => {
      const store = useScrapeStore()

      store.scrapingProgress = {
        'https://example.com': 'completed',
        'https://test.com': 'in-progress',
        'https://another.com': 'failed'
      }

      expect(store.totalProgress).toBe(67) // 2 out of 3 completed (including failed)
      expect(store.completedScrapes).toBe(1)
      expect(store.failedScrapes).toBe(1)
    })

    it('should track selected content counts', () => {
      const store = useScrapeStore()

      store.selectText('text1', 'https://example.com', 'Sample text', 'title', 1)
      store.selectImage('img1', 'https://example.com', 'image.jpg', 'Alt text', 'background')

      expect(store.selectedTextCount).toBe(1)
      expect(store.selectedImageCount).toBe(1)
      expect(store.hasSelectedContent).toBe(true)
    })
  })

  describe('Content Selection', () => {
    it('should select and deselect text content', () => {
      const store = useScrapeStore()

      store.selectText('text1', 'https://example.com', 'Sample text', 'title', 1)
      expect(store.selectedContent.texts).toHaveLength(1)
      expect(store.selectedContent.texts[0].content).toBe('Sample text')

      store.deselectText('text1')
      expect(store.selectedContent.texts).toHaveLength(0)
    })

    it('should select and deselect image content', () => {
      const store = useScrapeStore()

      store.selectImage('img1', 'https://example.com', 'image.jpg', 'Alt text', 'background')
      expect(store.selectedContent.images).toHaveLength(1)
      expect(store.selectedContent.images[0].src).toBe('image.jpg')

      store.deselectImage('img1')
      expect(store.selectedContent.images).toHaveLength(0)
    })

    it('should update existing selections', () => {
      const store = useScrapeStore()

      store.selectText('text1', 'https://example.com', 'Original text', 'title', 1)
      store.selectText('text1', 'https://example.com', 'Updated text', 'title', 2)

      expect(store.selectedContent.texts).toHaveLength(1)
      expect(store.selectedContent.texts[0].content).toBe('Updated text')
      expect(store.selectedContent.texts[0].priority).toBe(2)
    })

    it('should clear all selected content', () => {
      const store = useScrapeStore()

      store.selectText('text1', 'https://example.com', 'Sample text', 'title', 1)
      store.selectImage('img1', 'https://example.com', 'image.jpg', 'Alt text', 'background')

      store.clearSelectedContent()

      expect(store.selectedContent.texts).toHaveLength(0)
      expect(store.selectedContent.images).toHaveLength(0)
    })
  })

  describe('Scraping Progress Management', () => {
    it('should initialize scraping progress for multiple URLs', () => {
      const store = useScrapeStore()
      const urls = ['https://example.com', 'https://test.com']

      store.initializeScrapingProgress(urls)

      expect(Object.keys(store.scrapingProgress)).toHaveLength(2)
      expect(store.scrapingProgress['https://example.com']).toBe('pending')
      expect(store.scrapingProgress['https://test.com']).toBe('pending')
    })

    it('should update individual URL scraping status', () => {
      const store = useScrapeStore()

      store.updateScrapingProgress('https://example.com', 'in-progress')
      expect(store.scrapingProgress['https://example.com']).toBe('in-progress')

      store.updateScrapingProgress('https://example.com', 'completed')
      expect(store.scrapingProgress['https://example.com']).toBe('completed')
    })

    it('should manage scraping active state', () => {
      const store = useScrapeStore()

      expect(store.isScrapingActive).toBe(false)

      store.setScrapingActive(true)
      expect(store.isScrapingActive).toBe(true)

      store.setScrapingActive(false)
      expect(store.isScrapingActive).toBe(false)
    })
  })

  describe('Results Management', () => {
    it('should add scrape results', () => {
      const store = useScrapeStore()
      const result = {
        id: 'test1',
        url: 'https://example.com',
        timestamp: new Date(),
        title: 'Test Page',
        description: 'Test description',
        headings: ['Heading 1'],
        links: [],
        images: [],
        metadata: {
          loadTime: 1000,
          contentLength: 5000,
          statusCode: 200
        }
      }

      store.addScrapeResult(result)

      expect(store.scrapeResults).toHaveLength(1)
      expect(store.scrapeResults[0].title).toBe('Test Page')
    })

    it('should update existing results for same URL', () => {
      const store = useScrapeStore()
      const result1 = {
        id: 'test1',
        url: 'https://example.com',
        timestamp: new Date(),
        title: 'Original Title',
        description: 'Original description',
        headings: [],
        links: [],
        images: [],
        metadata: { loadTime: 1000, contentLength: 5000, statusCode: 200 }
      }

      const result2 = {
        id: 'test2',
        url: 'https://example.com',
        timestamp: new Date(),
        title: 'Updated Title',
        description: 'Updated description',
        headings: [],
        links: [],
        images: [],
        metadata: { loadTime: 1200, contentLength: 6000, statusCode: 200 }
      }

      store.addScrapeResult(result1)
      store.addScrapeResult(result2)

      expect(store.scrapeResults).toHaveLength(1)
      expect(store.scrapeResults[0].title).toBe('Updated Title')
    })

    it('should clear all results', () => {
      const store = useScrapeStore()
      const result = {
        id: 'test1',
        url: 'https://example.com',
        timestamp: new Date(),
        title: 'Test Page',
        description: 'Test description',
        headings: [],
        links: [],
        images: [],
        metadata: { loadTime: 1000, contentLength: 5000, statusCode: 200 }
      }

      store.addScrapeResult(result)
      store.selectText('text1', 'https://example.com', 'Sample text', 'title', 1)

      store.clearResults()

      expect(store.scrapeResults).toHaveLength(0)
      expect(store.selectedContent.texts).toHaveLength(0)
    })
  })
})
