/**
 * usePrefetch Hook
 * General-purpose hook for data and image prefetching
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { prefetchPopularItems, prefetchCategoryImages } from '../services/prefetchService'
import type { MenuItem } from '../types/menu'

export interface UsePrefetchOptions {
  /**
   * Whether to prefetch immediately on mount
   * @default false
   */
  prefetchOnMount?: boolean

  /**
   * Whether prefetching is enabled
   * @default true
   */
  enabled?: boolean

  /**
   * Dependencies that trigger re-prefetch when changed
   * @default []
   */
  dependencies?: unknown[]

  /**
   * Callback when prefetch starts
   */
  onStart?: () => void

  /**
   * Callback when prefetch completes successfully
   */
  onSuccess?: () => void

  /**
   * Callback when prefetch fails
   */
  onError?: (error: Error) => void
}

export interface UsePrefetchResult {
  /**
   * Whether prefetch is currently running
   */
  isPrefetching: boolean

  /**
   * Error if prefetch failed
   */
  error: Error | null

  /**
   * Whether prefetch has completed at least once
   */
  hasPrefetched: boolean

  /**
   * Manually trigger prefetch
   */
  prefetch: () => Promise<void>

  /**
   * Reset state
   */
  reset: () => void
}

/**
 * Hook for data and image prefetching with state management
 *
 * @example
 * ```tsx
 * // Prefetch popular items on mount
 * const { isPrefetching } = usePrefetch(
 *   () => prefetchPopularItems(menuItems, 10),
 *   { prefetchOnMount: true }
 * )
 *
 * // Prefetch when filters change
 * const { prefetch } = usePrefetch(
 *   () => prefetchFilteredImages(items, filters, searchQuery),
 *   { dependencies: [filters, searchQuery] }
 * )
 * ```
 */
export function usePrefetch(
  prefetchFn: () => void | Promise<void>,
  options: UsePrefetchOptions = {}
): UsePrefetchResult {
  const {
    prefetchOnMount = false,
    enabled = true,
    dependencies = [],
    onStart,
    onSuccess,
    onError,
  } = options

  const [isPrefetching, setIsPrefetching] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [hasPrefetched, setHasPrefetched] = useState(false)

  const isMountedRef = useRef(true)
  const abortControllerRef = useRef<AbortController | null>(null)

  /**
   * Execute prefetch
   */
  const prefetch = useCallback(async () => {
    if (!enabled) return

    // Abort any ongoing prefetch
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()

    try {
      setIsPrefetching(true)
      setError(null)
      onStart?.()

      await prefetchFn()

      if (isMountedRef.current) {
        setHasPrefetched(true)
        onSuccess?.()
      }
    } catch (err) {
      if (isMountedRef.current) {
        const error = err instanceof Error ? err : new Error('Prefetch failed')
        setError(error)
        onError?.(error)
      }
    } finally {
      if (isMountedRef.current) {
        setIsPrefetching(false)
      }
      abortControllerRef.current = null
    }
  }, [enabled, prefetchFn, onStart, onSuccess, onError])

  /**
   * Reset state
   */
  const reset = useCallback(() => {
    setIsPrefetching(false)
    setError(null)
    setHasPrefetched(false)
  }, [])

  /**
   * Prefetch on mount if enabled
   */
  useEffect(() => {
    if (prefetchOnMount && enabled) {
      prefetch()
    }
  }, []) // Only on mount

  /**
   * Prefetch when dependencies change
   */
  useEffect(() => {
    if (dependencies.length > 0 && enabled && !prefetchOnMount) {
      prefetch()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies)

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      isMountedRef.current = false
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  return {
    isPrefetching,
    error,
    hasPrefetched,
    prefetch,
    reset,
  }
}

/**
 * Hook for prefetching popular items
 */
export function usePrefetchPopularItems(
  menuItems: MenuItem[],
  limit: number = 10,
  enabled: boolean = true
) {
  return usePrefetch(() => prefetchPopularItems(menuItems, limit), {
    prefetchOnMount: true,
    enabled,
    dependencies: [menuItems, limit],
  })
}

/**
 * Hook for prefetching category items
 */
export function usePrefetchCategory(
  menuItems: MenuItem[],
  category: string,
  limit: number = 20,
  enabled: boolean = true
) {
  return usePrefetch(() => prefetchCategoryImages(menuItems, category, limit), {
    prefetchOnMount: true,
    enabled: enabled && !!category,
    dependencies: [menuItems, category, limit],
  })
}
