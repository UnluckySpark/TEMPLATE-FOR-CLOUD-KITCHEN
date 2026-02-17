/**
 * Prefetch Service
 * Smart prefetching for images and data with debouncing
 */

import { preloadImages, preloadImagesWithDelay } from '../utils/imagePreloader'
import type { MenuItem, MenuFilters } from '../types'
import { menuHelpers } from '../utils/csvParser'

// Debounce map to track pending prefetches
const prefetchTimeouts = new Map<string, NodeJS.Timeout>()

/**
 * Debounce prefetch calls to prevent excessive network requests
 */
function debouncePrefetch(key: string, callback: () => void, delayMs: number = 300): void {
  // Clear existing timeout for this key
  const existingTimeout = prefetchTimeouts.get(key)
  if (existingTimeout) {
    clearTimeout(existingTimeout)
  }

  // Set new timeout
  const timeout = setTimeout(() => {
    callback()
    prefetchTimeouts.delete(key)
  }, delayMs)

  prefetchTimeouts.set(key, timeout)
}

/**
 * Cancel prefetch by key
 * @param key - The prefetch key ('next-page', 'prev-page', 'filtered-items', etc.)
 */
export function cancelPrefetch(key: string): void {
  const timeout = prefetchTimeouts.get(key)
  if (timeout) {
    clearTimeout(timeout)
    prefetchTimeouts.delete(key)
  }
}

/**
 * Extract image URLs from menu items
 */
function getImageUrls(items: MenuItem[]): string[] {
  return items.map(item => item.imageUrl).filter(url => url && url.trim() !== '')
}

/**
 * Prefetch images for paginated items
 * @param allItems - All menu items
 * @param currentPage - Current page number (0-indexed)
 * @param itemsPerPage - Items per page
 * @param pagesToPrefetch - Number of pages to prefetch ahead
 */
export async function prefetchPaginatedImages(
  allItems: MenuItem[],
  currentPage: number,
  itemsPerPage: number,
  pagesToPrefetch: number = 1
): Promise<void> {
  const startIndex = currentPage * itemsPerPage
  const endIndex = startIndex + pagesToPrefetch * itemsPerPage

  const itemsToPreload = allItems.slice(startIndex, endIndex)
  const imageUrls = getImageUrls(itemsToPreload)

  if (imageUrls.length > 0) {
    console.log(`Prefetching ${imageUrls.length} images for next ${pagesToPrefetch} page(s)`)
    await preloadImagesWithDelay(imageUrls, 100) // Stagger by 100ms to avoid overwhelming network
  }
}

/**
 * Prefetch images for filtered items
 * @param allItems - All menu items
 * @param filters - Active filters
 * @param searchQuery - Search query
 * @param limit - Maximum items to prefetch
 */
export async function prefetchFilteredImages(
  allItems: MenuItem[],
  filters: MenuFilters,
  searchQuery: string,
  limit: number = 20
): Promise<void> {
  let filteredItems = [...allItems]

  // Apply filters (same logic as MenuContext)
  if (filters.category) {
    filteredItems = menuHelpers.filterByCategory(filteredItems, filters.category)
  }
  if (filters.dietaryTag) {
    filteredItems = menuHelpers.filterByDietaryTag(filteredItems, filters.dietaryTag)
  }
  if (filters.showOnlyPopular) {
    filteredItems = menuHelpers.filterPopular(filteredItems)
  }
  if (filters.showOnlyAvailable) {
    filteredItems = menuHelpers.filterAvailable(filteredItems)
  }
  if (searchQuery.trim()) {
    filteredItems = menuHelpers.search(filteredItems, searchQuery)
  }

  // Prefetch first N items
  const itemsToPreload = filteredItems.slice(0, limit)
  const imageUrls = getImageUrls(itemsToPreload)

  if (imageUrls.length > 0) {
    console.log(`Prefetching ${imageUrls.length} filtered images`)
    await preloadImagesWithDelay(imageUrls, 100)
  }
}

/**
 * Prefetch next page (debounced)
 * Use this for hover-triggered prefetching
 */
export function prefetchNextPageDebounced(
  allItems: MenuItem[],
  currentPage: number,
  itemsPerPage: number,
  delayMs: number = 300
): void {
  debouncePrefetch(
    'next-page',
    () => {
      prefetchPaginatedImages(allItems, currentPage, itemsPerPage, 1)
    },
    delayMs
  )
}

/**
 * Prefetch previous page (debounced)
 * Use this for hover-triggered prefetching
 */
export function prefetchPreviousPageDebounced(
  allItems: MenuItem[],
  currentPage: number,
  itemsPerPage: number,
  delayMs: number = 300
): void {
  if (currentPage < 2) return // No previous page to prefetch

  debouncePrefetch(
    'prev-page',
    () => {
      prefetchPaginatedImages(allItems, currentPage - 2, itemsPerPage, 1)
    },
    delayMs
  )
}

/**
 * Prefetch filtered items (debounced)
 * Use this when user hovers over "Apply Filter" button
 */
export function prefetchFilteredDebounced(
  allItems: MenuItem[],
  filters: MenuFilters,
  searchQuery: string,
  delayMs: number = 300
): void {
  debouncePrefetch(
    'filtered-items',
    () => {
      prefetchFilteredImages(allItems, filters, searchQuery)
    },
    delayMs
  )
}

/**
 * Cancel all pending prefetches
 * Useful when component unmounts or user navigates away
 */
export function cancelAllPrefetches(): void {
  prefetchTimeouts.forEach(timeout => clearTimeout(timeout))
  prefetchTimeouts.clear()
}

/**
 * Prefetch popular items (for homepage)
 * @param allItems - All menu items
 * @param limit - Number of popular items to prefetch
 */
export async function prefetchPopularItems(
  allItems: MenuItem[],
  limit: number = 10
): Promise<void> {
  const popularItems = menuHelpers.filterPopular(allItems).slice(0, limit)
  const imageUrls = getImageUrls(popularItems)

  if (imageUrls.length > 0) {
    console.log(`Prefetching ${imageUrls.length} popular item images`)
    await preloadImages(imageUrls) // No delay for popular items (immediate load)
  }
}

/**
 * Prefetch by category (for category pages)
 * @param allItems - All menu items
 * @param category - Category to prefetch
 * @param limit - Maximum items to prefetch
 */
export async function prefetchCategoryImages(
  allItems: MenuItem[],
  category: string,
  limit: number = 20
): Promise<void> {
  const categoryItems = menuHelpers.filterByCategory(allItems, category).slice(0, limit)
  const imageUrls = getImageUrls(categoryItems)

  if (imageUrls.length > 0) {
    console.log(`Prefetching ${imageUrls.length} images for category: ${category}`)
    await preloadImagesWithDelay(imageUrls, 100)
  }
}

/**
 * Prefetch images for specific items
 * @param items - Items to prefetch
 */
export async function prefetchItemImages(items: MenuItem[]): Promise<void> {
  const imageUrls = getImageUrls(items)
  if (imageUrls.length > 0) {
    await preloadImages(imageUrls)
  }
}

/**
 * Get prefetch statistics
 */
export function getPrefetchStats() {
  return {
    pendingPrefetches: prefetchTimeouts.size,
  }
}
