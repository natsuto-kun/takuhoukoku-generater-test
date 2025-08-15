// Core data models for scraping and image generation

export interface ScrapeResult {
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

export interface LinkData {
  href: string
  text: string
  title?: string
}

export interface ImageData {
  id: string
  src: string
  alt: string
  dimensions?: { width: number; height: number }
  fileSize?: number
  selected: boolean
}

export interface SelectedText {
  id: string
  sourceUrl: string
  content: string
  type: 'title' | 'description' | 'heading' | 'custom'
  priority: number
}

export interface SelectedImage {
  id: string
  sourceUrl: string
  src: string
  alt: string
  role: 'background' | 'overlay' | 'element'
}

export interface GeneratedImage {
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

export interface ImageStyling {
  backgroundColor?: string
  textColor?: string
  fontSize?: number
  fontFamily?: string
  padding?: number
  borderRadius?: number
  opacity?: number
}

export interface GenerationHistoryItem {
  id: string
  timestamp: Date
  generatedImage: GeneratedImage
  selectedContent: {
    texts: SelectedText[]
    images: SelectedImage[]
  }
  options: GenerationOptions
}

export interface GenerationOptions {
  layout: 'collage' | 'overlay' | 'sequence'
  dimensions: { width: number; height: number }
  styling: ImageStyling
}

export interface ScrapeError {
  id: string
  url: string
  timestamp: Date
  error: string
  statusCode?: number
  retryCount: number
}

export type ScrapingStatus = 'pending' | 'in-progress' | 'completed' | 'failed'

export interface MultiScrapeRequest {
  urls: string[]
  options?: {
    timeout?: number
    maxConcurrent?: number
  }
}

export interface MultiScrapeResponse {
  results: ScrapeResult[]
  errors: ScrapeError[]
  summary: {
    total: number
    successful: number
    failed: number
  }
}

export interface MultiGenerationRequest {
  selectedTexts: string[]
  selectedImages: string[]
  layout: 'collage' | 'overlay' | 'sequence'
  dimensions: { width: number; height: number }
  styling: ImageStyling
}
