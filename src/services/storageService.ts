/**
 * Storage Service
 * Encrypted localStorage wrapper using Web Crypto API
 */

import DataEncryption from '../utils/encryption'
import type { Cart } from '../types/cart'
import type { OrderDetails } from '../types/order'

// Storage keys
const STORAGE_KEYS = {
  CART: 'enc_cart',
  ORDER_HISTORY: 'enc_order_history',
  MENU_HASH: 'menu_hash', // Unencrypted - just a hash
  CONFIG_HASH: 'config_hash', // Unencrypted - just a hash
  LAST_MENU_FETCH: 'last_menu_fetch',
  LAST_CONFIG_FETCH: 'last_config_fetch',
} as const

/**
 * Initialize storage service
 * Must be called before using encrypted storage
 */
export async function initStorage(): Promise<void> {
  await DataEncryption.init()
}

/**
 * Cart Storage (Encrypted)
 */
export const cartStorage = {
  async get(): Promise<Cart | null> {
    try {
      const encrypted = localStorage.getItem(STORAGE_KEYS.CART)
      if (!encrypted) return null

      return await DataEncryption.decrypt<Cart>(encrypted)
    } catch (error) {
      console.error('Failed to get cart from storage:', error)
      // If decryption fails, clear corrupted data
      this.clear()
      return null
    }
  },

  async set(cart: Cart): Promise<void> {
    try {
      const encrypted = await DataEncryption.encrypt(cart)
      localStorage.setItem(STORAGE_KEYS.CART, encrypted)
    } catch (error) {
      console.error('Failed to save cart to storage:', error)
      throw error
    }
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEYS.CART)
  },
}

/**
 * Order History Storage (Encrypted)
 * Stores last 10 orders
 */
export const orderHistoryStorage = {
  async get(): Promise<OrderDetails[]> {
    try {
      const encrypted = localStorage.getItem(STORAGE_KEYS.ORDER_HISTORY)
      if (!encrypted) return []

      return await DataEncryption.decrypt<OrderDetails[]>(encrypted)
    } catch (error) {
      console.error('Failed to get order history from storage:', error)
      this.clear()
      return []
    }
  },

  async add(order: OrderDetails): Promise<void> {
    try {
      const history = await this.get()

      // Add new order at the beginning
      history.unshift(order)

      // Keep only last 10 orders
      const limitedHistory = history.slice(0, 10)

      const encrypted = await DataEncryption.encrypt(limitedHistory)
      localStorage.setItem(STORAGE_KEYS.ORDER_HISTORY, encrypted)
    } catch (error) {
      console.error('Failed to save order to history:', error)
      throw error
    }
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEYS.ORDER_HISTORY)
  },
}

/**
 * Hash Storage (Unencrypted - just hashes for cache invalidation)
 */
export const hashStorage = {
  getMenuHash(): string | null {
    return localStorage.getItem(STORAGE_KEYS.MENU_HASH)
  },

  setMenuHash(hash: string): void {
    localStorage.setItem(STORAGE_KEYS.MENU_HASH, hash)
  },

  getConfigHash(): string | null {
    return localStorage.getItem(STORAGE_KEYS.CONFIG_HASH)
  },

  setConfigHash(hash: string): void {
    localStorage.setItem(STORAGE_KEYS.CONFIG_HASH, hash)
  },

  getLastMenuFetch(): number {
    const timestamp = localStorage.getItem(STORAGE_KEYS.LAST_MENU_FETCH)
    return timestamp ? parseInt(timestamp, 10) : 0
  },

  setLastMenuFetch(timestamp: number): void {
    localStorage.setItem(STORAGE_KEYS.LAST_MENU_FETCH, timestamp.toString())
  },

  getLastConfigFetch(): number {
    const timestamp = localStorage.getItem(STORAGE_KEYS.LAST_CONFIG_FETCH)
    return timestamp ? parseInt(timestamp, 10) : 0
  },

  setLastConfigFetch(timestamp: number): void {
    localStorage.setItem(STORAGE_KEYS.LAST_CONFIG_FETCH, timestamp.toString())
  },
}

/**
 * Clear all storage (useful for testing or logout)
 */
export function clearAllStorage(): void {
  cartStorage.clear()
  orderHistoryStorage.clear()
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key)
  })
}

/**
 * Check if storage is available
 */
export function isStorageAvailable(): boolean {
  try {
    const test = '__storage_test__'
    localStorage.setItem(test, test)
    localStorage.removeItem(test)
    return true
  } catch {
    return false
  }
}
