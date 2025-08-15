import type { ScrapeResult, ImageData, SelectedText } from '~/types/scrape'

/**
 * Utility functions for scraping operations
 */

/**
 * Generate unique ID for scrape results and content
 */
export function generateId(prefix: string = ''): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substr(2, 9)
  return prefix ? `${prefix}_${timestamp}_${random}` : `${timestamp}_${random}`
}

/**
 * Validate URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return url.startsWith('http://') || url.startsWith('https://')
  } catch {
    return false
  }
}

/**
 * Extract domain from URL
 */
export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return 'unknown'
  }
}

/**
 * Format file size in human readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Format timestamp for display
 */
export function formatTimestamp(date: Date): string {
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(date)
}

/**
 * Clean and truncate text content
 */
export function cleanText(text: string, maxLength: number = 200): string {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, maxLength) + (text.length > maxLength ? '...' : '')
}

/**
 * Group scrape results by domain
 */
export function groupResultsByDomain(results: ScrapeResult[]): Record<string, ScrapeResult[]> {
  return results.reduce((groups, result) => {
    const domain = extractDomain(result.url)
    if (!groups[domain]) {
      groups[domain] = []
    }
    groups[domain].push(result)
    return groups
  }, {} as Record<string, ScrapeResult[]>)
}

/**
 * Calculate total content count from results
 */
export function calculateContentStats(results: ScrapeResult[]) {
  return results.reduce((stats, result) => {
    stats.totalImages += result.images.length
    stats.totalHeadings += result.headings.length
    stats.totalLinks += result.links.length
    stats.totalPages += 1
    return stats
  }, {
    totalImages: 0,
    totalHeadings: 0,
    totalLinks: 0,
    totalPages: 0
  })
}

/**
 * Filter images by minimum dimensions
 */
export function filterImagesBySize(images: ImageData[], minWidth: number = 100, minHeight: number = 100): ImageData[] {
  return images.filter(image => {
    if (!image.dimensions) return true // Include images without dimension info
    return image.dimensions.width >= minWidth && image.dimensions.height >= minHeight
  })
}

/**
 * Sort selected texts by priority and type
 */
export function sortSelectedTexts(texts: SelectedText[]): SelectedText[] {
  const typeOrder = { title: 1, description: 2, heading: 3, custom: 4 }

  return [...texts].sort((a, b) => {
    // First sort by priority (higher priority first)
    if (a.priority !== b.priority) {
      return b.priority - a.priority
    }
    // Then sort by type
    return typeOrder[a.type] - typeOrder[b.type]
  })
}

/**
 * Create a safe filename from URL
 */
export function createSafeFilename(url: string, extension: string = 'json'): string {
  const domain = extractDomain(url)
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
  return `scrape_${domain}_${timestamp}.${extension}`
}

/**
 * Debounce function for input validation
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout

  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}
