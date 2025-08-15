// test/image-generation.test.js
import { describe, it, expect } from 'vitest'

describe('Scrape-based Image Generation API', () => {
  const baseURL = 'http://localhost:3000'

  it('should generate image from scrape data', async () => {
    const response = await fetch(`${baseURL}/api/generate-from-scrape`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: 'Test Website Title',
        description: 'This is a test description',
        width: 600,
        height: 300,
        textColor: '#ffffff',
        fontSize: 28
      })
    })

    expect(response.ok).toBe(true)

    const data = await response.json()
    expect(data.success).toBe(true)
    expect(data.image).toMatch(/^data:image\/png;base64,/)
    expect(data.width).toBe(600)
    expect(data.height).toBe(300)
    expect(data.title).toBe('Test Website Title')
    expect(data.hasBackgroundImage).toBe(false)
  })

  it('should generate image with background image URL', async () => {
    const response = await fetch(`${baseURL}/api/generate-from-scrape`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: 'Test with Background',
        imageUrl: 'https://via.placeholder.com/400x200/0066cc/ffffff?text=Test+Background',
        width: 400,
        height: 200
      })
    })

    expect(response.ok).toBe(true)

    const data = await response.json()
    expect(data.success).toBe(true)
    expect(data.image).toMatch(/^data:image\/png;base64,/)
    expect(data.title).toBe('Test with Background')
  })

  it('should return error for missing title', async () => {
    const response = await fetch(`${baseURL}/api/generate-from-scrape`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        description: 'Description without title'
      })
    })

    expect(response.ok).toBe(false)
    expect(response.status).toBe(400)
  })
})
