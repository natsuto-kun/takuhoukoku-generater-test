// server/api/generate-from-scrape.post.ts
import { createCanvas, loadImage } from 'canvas'
import axios from 'axios'

interface ScrapeBasedImageRequest {
  title: string
  description?: string
  imageUrl?: string
  width?: number
  height?: number
  textColor?: string
  fontSize?: number
  overlayOpacity?: number
}

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const {
      title,
      description = '',
      imageUrl,
      width = 800,
      height = 400,
      textColor = '#ffffff',
      fontSize = 32,
      overlayOpacity = 0.6
    }: ScrapeBasedImageRequest = body

    if (!title) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Title is required'
      })
    }

    // Canvasを作成
    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext('2d')

    // 背景画像がある場合は読み込んで描画
    if (imageUrl) {
      try {
        // 画像をダウンロード
        const response = await axios.get(imageUrl, {
          responseType: 'arraybuffer',
          timeout: 10000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        })

        const imageBuffer = Buffer.from(response.data)
        const backgroundImage = await loadImage(imageBuffer)

        // 背景画像をキャンバスサイズに合わせて描画
        ctx.drawImage(backgroundImage, 0, 0, width, height)

        // 暗いオーバーレイを追加（テキストを読みやすくするため）
        ctx.fillStyle = `rgba(0, 0, 0, ${1 - overlayOpacity})`
        ctx.fillRect(0, 0, width, height)
      } catch (imageError) {
        console.warn('Background image loading failed, using gradient:', imageError)
        // 背景画像の読み込みに失敗した場合はグラデーション背景
        const gradient = ctx.createLinearGradient(0, 0, 0, height)
        gradient.addColorStop(0, '#667eea')
        gradient.addColorStop(1, '#764ba2')
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, width, height)
      }
    } else {
      // 背景画像がない場合はグラデーション背景
      const gradient = ctx.createLinearGradient(0, 0, 0, height)
      gradient.addColorStop(0, '#667eea')
      gradient.addColorStop(1, '#764ba2')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)
    }

    // テキストスタイルを設定
    ctx.fillStyle = textColor
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // タイトルを描画
    ctx.font = `bold ${fontSize}px Arial`
    const titleLines = wrapText(ctx, title, width - 60)

    // 説明文を描画（ある場合）
    const descriptionLines = description ? wrapText(ctx, description, width - 60, Math.floor(fontSize * 0.7)) : []

    // 全体の高さを計算
    const titleHeight = titleLines.length * fontSize * 1.2
    const descriptionHeight = descriptionLines.length * Math.floor(fontSize * 0.7) * 1.2
    const totalTextHeight = titleHeight + (descriptionLines.length > 0 ? 20 + descriptionHeight : 0)

    let currentY = (height - totalTextHeight) / 2

    // タイトルを描画
    ctx.font = `bold ${fontSize}px Arial`
    titleLines.forEach((line) => {
      ctx.fillText(line, width / 2, currentY + fontSize / 2)
      currentY += fontSize * 1.2
    })

    // 説明文を描画
    if (descriptionLines.length > 0) {
      currentY += 20 // タイトルと説明文の間隔
      ctx.font = `${Math.floor(fontSize * 0.7)}px Arial`
      ctx.fillStyle = `rgba(255, 255, 255, 0.9)` // 少し透明にする

      descriptionLines.forEach((line) => {
        ctx.fillText(line, width / 2, currentY + Math.floor(fontSize * 0.7) / 2)
        currentY += Math.floor(fontSize * 0.7) * 1.2
      })
    }

    // 画像をBase64形式で返す
    const buffer = canvas.toBuffer('image/png')
    const base64Image = buffer.toString('base64')

    return {
      success: true,
      image: `data:image/png;base64,${base64Image}`,
      width,
      height,
      title,
      description,
      hasBackgroundImage: !!imageUrl
    }

  } catch (error: any) {
    console.error('Scrape-based image generation error:', error)

    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Scrape-based image generation failed'
    })
  }
})

// テキストを指定幅で折り返す関数
function wrapText(ctx: any, text: string, maxWidth: number, fontSize?: number): string[] {
  if (fontSize) {
    ctx.font = `${fontSize}px Arial`
  }

  // 空文字列の場合は空配列を返す
  if (!text || text.trim() === '') {
    return []
  }

  const words = text.split(' ').filter((word): word is string => Boolean(word && word.length > 0))
  const lines: string[] = []

  // 単語がない場合は元のテキストをそのまま返す
  if (words.length === 0) {
    return [text.trim()]
  }

  // 最初の単語が存在することを保証
  const firstWord = words[0]
  if (!firstWord) {
    return [text.trim()]
  }

  let currentLine: string = firstWord

  for (let i = 1; i < words.length; i++) {
    const word = words[i]
    if (!word) continue // undefinedまたは空文字列の場合はスキップ
    const testLine = currentLine + ' ' + word
    const metrics = ctx.measureText(testLine)
    const testWidth = metrics.width

    if (testWidth > maxWidth && currentLine.length > 0) {
      lines.push(currentLine)
      currentLine = word
    } else {
      currentLine = testLine
    }
  }

  if (currentLine && currentLine.length > 0) {
    lines.push(currentLine)
  }

  return lines
}
