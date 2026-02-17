/**
 * Vercel Serverless Function: Google Drive Image Proxy
 * Proxies Google Drive images with CDN caching
 */

export const config = {
  runtime: 'nodejs',
  maxDuration: 10, // 10 seconds max
}

export default async function handler(req, res) {
  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // Get image URL from query params
  const { id, url } = req.query

  // Build Google Drive URL from ID or use provided URL
  let driveUrl

  if (id) {
    // Use file ID to construct Google Drive URL
    driveUrl = `https://drive.google.com/uc?export=view&id=${id}`
  } else if (url) {
    // Use provided URL
    driveUrl = url
  } else {
    return res.status(400).json({
      error: 'Missing parameter',
      message: 'Please provide either "id" or "url" parameter',
    })
  }

  // Validate URL is from Google Drive
  if (!driveUrl.includes('drive.google.com') && !driveUrl.includes('googleusercontent.com')) {
    return res.status(400).json({
      error: 'Invalid URL',
      message: 'URL must be from Google Drive',
    })
  }

  try {
    // Fetch image from Google Drive
    const response = await fetch(driveUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Vercel/1.0)',
      },
    })

    if (!response.ok) {
      throw new Error(`Google Drive returned ${response.status}: ${response.statusText}`)
    }

    // Get content type from response
    const contentType = response.headers.get('content-type') || 'image/jpeg'

    // Validate it's an image
    if (!contentType.startsWith('image/')) {
      return res.status(400).json({
        error: 'Invalid content type',
        message: 'The provided URL does not point to an image',
      })
    }

    // Get image buffer
    const imageBuffer = await response.arrayBuffer()

    // Set cache headers (1 day cache, 2 days stale-while-revalidate)
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=172800')
    res.setHeader('Content-Type', contentType)
    res.setHeader('X-Content-Source', 'google-drive')
    res.setHeader('Access-Control-Allow-Origin', '*')

    // Send image
    return res.status(200).send(Buffer.from(imageBuffer))
  } catch (error) {
    console.error('Drive proxy error:', error)
    return res.status(500).json({
      error: 'Failed to fetch image',
      message: error.message || 'An error occurred while fetching the image from Google Drive',
    })
  }
}
