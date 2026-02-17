/**
 * Menu Service
 * Fetches and manages menu data from Google Sheets
 */

import { parseMenuCSV } from '../utils/csvParser'
import { menuCache } from './cacheService'
import type { MenuItem } from '../types/menu'

let cachedMenu: MenuItem[] | null = null

/**
 * Fetch menu data from Google Sheets CSV export
 * @param csvUrl - Google Sheets CSV export URL
 * @returns Menu items and source information
 */
export async function fetchMenuFromGoogleSheets(
  csvUrl: string
): Promise<{ items: MenuItem[]; source?: string }> {
  try {
    const response = await fetch(csvUrl, {
      cache: 'default', // Respect ISR caching
      headers: {
        'Content-Type': 'text/csv',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch menu: ${response.status} ${response.statusText}`)
    }

    const csvText = await response.text()

    if (!csvText || csvText.trim() === '') {
      throw new Error('Empty CSV response from Google Sheets')
    }

    const menuItems = parseMenuCSV(csvText)

    if (menuItems.length === 0) {
      console.warn('No valid menu items found in CSV')
    }

    // Capture source from response header
    const source = response.headers.get('X-Menu-Source') || undefined

    return {
      items: menuItems,
      source,
    }
  } catch (error) {
    console.error('Failed to fetch menu from Google Sheets:', error)
    throw error
  }
}

/**
 * Get menu with caching
 * @param csvUrl - Google Sheets CSV export URL
 * @param forceRefresh - Force fetch even if cached (default: true for always fresh data)
 * @returns Menu items, cache status, and source information
 */
export async function getMenu(
  csvUrl: string,
  forceRefresh = true // Changed to true for force refresh on page load
): Promise<{
  items: MenuItem[]
  fromCache: boolean
  hasChanged: boolean
  source?: string
}> {
  // Return cached menu if available and not forcing refresh
  if (cachedMenu && !forceRefresh) {
    return {
      items: cachedMenu,
      fromCache: true,
      hasChanged: false,
    }
  }

  // Fetch fresh menu
  const { items: freshMenu, source } = await fetchMenuFromGoogleSheets(csvUrl)

  // Check if menu changed
  const hasChanged = await menuCache.hasChanged(freshMenu)

  // Update cache
  if (hasChanged) {
    await menuCache.updateHash(freshMenu)
    cachedMenu = freshMenu
  }

  return {
    items: freshMenu,
    fromCache: false,
    hasChanged,
    source,
  }
}

/**
 * Get cached menu (in-memory only)
 */
export function getCachedMenu(): MenuItem[] | null {
  return cachedMenu
}

/**
 * Clear menu cache
 */
export function clearMenuCache(): void {
  cachedMenu = null
}

/**
 * Check if menu should be refreshed based on polling interval
 * @param intervalMinutes - Polling interval in minutes (from config)
 */
export function shouldRefreshMenu(intervalMinutes: number): boolean {
  return menuCache.shouldRefresh(intervalMinutes)
}
