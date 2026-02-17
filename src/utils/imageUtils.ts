// Placeholder images map for when no image is available
// Using placeholder.com to avoid CORS issues with external images

export const categoryImages: Record<string, string> = {
  veg: 'https://via.placeholder.com/800x600/10b981/ffffff?text=Veg+Item',
  nonveg: 'https://via.placeholder.com/800x600/ef4444/ffffff?text=Non-Veg',
  vegan: 'https://via.placeholder.com/800x600/84cc16/ffffff?text=Vegan',
  dessert: 'https://via.placeholder.com/800x600/f59e0b/ffffff?text=Dessert',
  beverages: 'https://via.placeholder.com/800x600/3b82f6/ffffff?text=Beverage',
  rice: 'https://via.placeholder.com/800x600/84cc16/ffffff?text=Rice',
  curry: 'https://via.placeholder.com/800x600/f97316/ffffff?text=Curry',
  bread: 'https://via.placeholder.com/800x600/fbbf24/ffffff?text=Bread',
  default: 'https://via.placeholder.com/800x600/6b7280/ffffff?text=Food+Item',
}

export const keywordImages: Record<string, string> = {
  paneer: 'https://via.placeholder.com/800x600/10b981/ffffff?text=Paneer',
  chicken: 'https://via.placeholder.com/800x600/ef4444/ffffff?text=Chicken',
  biryani: 'https://via.placeholder.com/800x600/f59e0b/ffffff?text=Biryani',
  dal: 'https://via.placeholder.com/800x600/10b981/ffffff?text=Dal',
  salad: 'https://via.placeholder.com/800x600/84cc16/ffffff?text=Salad',
  cake: 'https://via.placeholder.com/800x600/ec4899/ffffff?text=Cake',
  pasta: 'https://via.placeholder.com/800x600/fbbf24/ffffff?text=Pasta',
  pizza: 'https://via.placeholder.com/800x600/f97316/ffffff?text=Pizza',
  burger: 'https://via.placeholder.com/800x600/ef4444/ffffff?text=Burger',
  thali: 'https://via.placeholder.com/800x600/8b5cf6/ffffff?text=Thali',
}

/**
 * Extract Google Drive file ID from various URL formats
 */
export function extractGoogleDriveId(url: string): string | null {
  if (!url) return null

  // Match: https://drive.google.com/file/d/FILE_ID/view?usp=...
  const viewMatch = url.match(/\/file\/d\/([^\/\?]+)/)
  if (viewMatch) return viewMatch[1]

  // Match: https://drive.google.com/uc?id=FILE_ID
  const ucMatch = url.match(/[?&]id=([^&]+)/)
  if (ucMatch) return ucMatch[1]

  // Match: https://drive.google.com/open?id=FILE_ID
  const openMatch = url.match(/open\?id=([^&]+)/)
  if (openMatch) return openMatch[1]

  return null
}

/**
 * Transform Google Drive URL to use the image proxy
 */
export function getProxiedImageUrl(url: string): string {
  if (!url) return ''

  // If it's already a proxied URL, return as is
  if (url.startsWith('/api/images/')) return url

  // If it's a Google Drive URL, proxy it
  if (url.includes('drive.google.com')) {
    const fileId = extractGoogleDriveId(url)
    if (fileId) {
      return `/api/images/drive?id=${fileId}`
    }
  }

  // For other URLs, return as is
  return url
}

/**
 * Get a fallback image URL based on item details
 */
export function getFallbackImage(name: string, category: string): string {
  const lowerName = name.toLowerCase()

  // Try to match keywords in name
  for (const [keyword, url] of Object.entries(keywordImages)) {
    if (lowerName.includes(keyword)) {
      return url
    }
  }

  // Fallback to category image
  if (category && categoryImages[category.toLowerCase()]) {
    return categoryImages[category.toLowerCase()]
  }

  return categoryImages.default
}
