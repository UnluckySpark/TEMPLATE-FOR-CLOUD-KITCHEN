/**
 * Cache Service
 * Hash-based cache invalidation system
 */

import { generateHash, compareHashes } from '../utils/hashGenerator'
import { hashStorage } from './storageService'
import type { MenuItem } from '../types/menu'
import type { AppConfig } from '../types/config'

/**
 * Menu Cache
 */
export const menuCache = {
  /**
   * Check if menu data has changed
   * @param newData - New menu data from server
   * @returns True if data changed (cache invalid)
   */
  async hasChanged(newData: MenuItem[]): Promise<boolean> {
    const newHash = await generateHash(newData)
    const oldHash = hashStorage.getMenuHash()

    if (!oldHash) {
      // No cache exists
      return true
    }

    return !compareHashes(newHash, oldHash)
  },

  /**
   * Update cache hash
   * @param data - Menu data to cache
   */
  async updateHash(data: MenuItem[]): Promise<void> {
    const hash = await generateHash(data)
    hashStorage.setMenuHash(hash)
    hashStorage.setLastMenuFetch(Date.now())
  },

  /**
   * Get last fetch timestamp
   */
  getLastFetch(): number {
    return hashStorage.getLastMenuFetch()
  },

  /**
   * Check if cache should be refreshed based on interval
   * @param intervalMinutes - Polling interval in minutes
   */
  shouldRefresh(intervalMinutes: number): boolean {
    const lastFetch = this.getLastFetch()
    if (!lastFetch) return true

    const now = Date.now()
    const intervalMs = intervalMinutes * 60 * 1000
    return now - lastFetch >= intervalMs
  },
}

/**
 * Config Cache
 */
export const configCache = {
  /**
   * Check if config data has changed
   * @param newData - New config data from server
   * @returns True if data changed (cache invalid)
   */
  async hasChanged(newData: AppConfig): Promise<boolean> {
    const newHash = await generateHash(newData)
    const oldHash = hashStorage.getConfigHash()

    if (!oldHash) {
      return true
    }

    return !compareHashes(newHash, oldHash)
  },

  /**
   * Update cache hash
   * @param data - Config data to cache
   */
  async updateHash(data: AppConfig): Promise<void> {
    const hash = await generateHash(data)
    hashStorage.setConfigHash(hash)
    hashStorage.setLastConfigFetch(Date.now())
  },

  /**
   * Get last fetch timestamp
   */
  getLastFetch(): number {
    return hashStorage.getLastConfigFetch()
  },

  /**
   * Check if cache should be refreshed based on interval
   * @param intervalMinutes - Polling interval in minutes
   */
  shouldRefresh(intervalMinutes: number): boolean {
    const lastFetch = this.getLastFetch()
    if (!lastFetch) return true

    const now = Date.now()
    const intervalMs = intervalMinutes * 60 * 1000
    return now - lastFetch >= intervalMs
  },
}

/**
 * Clear all caches
 */
export function clearAllCaches(): void {
  localStorage.removeItem('menu_hash')
  localStorage.removeItem('config_hash')
  localStorage.removeItem('last_menu_fetch')
  localStorage.removeItem('last_config_fetch')
}
