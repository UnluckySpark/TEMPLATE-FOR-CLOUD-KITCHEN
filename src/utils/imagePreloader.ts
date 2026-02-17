/**
 * Image Preloader Utility
 * Preloads images in the background for faster page loads
 */

// Track preloaded images to avoid duplicates
const preloadedImages = new Set<string>()

// Track in-progress preloads
const preloadingImages = new Map<string, Promise<void>>()

/**
 * Preload a single image
 * @param url - Image URL to preload
 * @returns Promise that resolves when image is loaded
 */
export function preloadImage(url: string): Promise<void> {
  // Already preloaded
  if (preloadedImages.has(url)) {
    return Promise.resolve()
  }

  // Already preloading
  if (preloadingImages.has(url)) {
    return preloadingImages.get(url)!
  }

  // Start preloading
  const promise = new Promise<void>(resolve => {
    const img = new Image()

    img.onload = () => {
      preloadedImages.add(url)
      preloadingImages.delete(url)
      resolve()
    }

    img.onerror = () => {
      preloadingImages.delete(url)
      console.warn(`Failed to preload image: ${url}`)
      // Resolve anyway to not block other preloads
      resolve()
    }

    img.src = url
  })

  preloadingImages.set(url, promise)
  return promise
}

/**
 * Preload multiple images
 * @param urls - Array of image URLs
 * @returns Promise that resolves when all images are loaded
 */
export async function preloadImages(urls: string[]): Promise<void> {
  const uniqueUrls = [...new Set(urls)] // Remove duplicates
  const promises = uniqueUrls.map(url => preloadImage(url))

  try {
    await Promise.all(promises)
  } catch (error) {
    console.error('Error preloading images:', error)
  }
}

/**
 * Preload images with delay between each
 * Useful to avoid overwhelming the network
 * @param urls - Array of image URLs
 * @param delayMs - Delay between each preload in milliseconds
 */
export async function preloadImagesWithDelay(urls: string[], delayMs: number = 100): Promise<void> {
  const uniqueUrls = [...new Set(urls)]

  for (const url of uniqueUrls) {
    await preloadImage(url)
    if (delayMs > 0) {
      await new Promise(resolve => setTimeout(resolve, delayMs))
    }
  }
}

/**
 * Check if image is preloaded
 */
export function isImagePreloaded(url: string): boolean {
  return preloadedImages.has(url)
}

/**
 * Clear preload cache (for testing)
 */
export function clearPreloadCache(): void {
  preloadedImages.clear()
  preloadingImages.clear()
}

/**
 * Get preload statistics
 */
export function getPreloadStats() {
  return {
    preloaded: preloadedImages.size,
    preloading: preloadingImages.size,
  }
}
