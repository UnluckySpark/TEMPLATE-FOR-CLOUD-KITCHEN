/**
 * useHoverPrefetch Hook
 * Trigger prefetch on hover with configurable delay
 */

import { useCallback, useRef, useEffect } from 'react'

export interface UseHoverPrefetchOptions {
  /**
   * Delay in milliseconds before triggering prefetch
   * @default 200
   */
  delay?: number

  /**
   * Whether prefetching is enabled
   * @default true
   */
  enabled?: boolean

  /**
   * Cancel prefetch if user leaves before delay completes
   * @default true
   */
  cancelOnLeave?: boolean
}

export interface UseHoverPrefetchResult {
  /**
   * Attach to element's onMouseEnter event
   */
  onMouseEnter: () => void

  /**
   * Attach to element's onMouseLeave event
   */
  onMouseLeave: () => void

  /**
   * Manually trigger prefetch
   */
  trigger: () => void

  /**
   * Manually cancel pending prefetch
   */
  cancel: () => void
}

/**
 * Hook for hover-triggered prefetching
 *
 * @example
 * ```tsx
 * const { onMouseEnter, onMouseLeave } = useHoverPrefetch(() => {
 *   prefetchNextPageDebounced(allItems, currentPage + 1, itemsPerPage)
 * })
 *
 * return (
 *   <button onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
 *     Next Page
 *   </button>
 * )
 * ```
 */
export function useHoverPrefetch(
  prefetchFn: () => void | Promise<void>,
  options: UseHoverPrefetchOptions = {}
): UseHoverPrefetchResult {
  const { delay = 200, enabled = true, cancelOnLeave = true } = options

  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isHoveringRef = useRef(false)

  /**
   * Clear pending timeout
   */
  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  /**
   * Trigger prefetch immediately or after delay
   */
  const trigger = useCallback(() => {
    if (!enabled) return

    cancel() // Clear any existing timeout

    if (delay === 0) {
      // Trigger immediately
      prefetchFn()
    } else {
      // Trigger after delay
      timeoutRef.current = setTimeout(() => {
        prefetchFn()
        timeoutRef.current = null
      }, delay)
    }
  }, [enabled, delay, cancel, prefetchFn])

  /**
   * Handle mouse enter event
   */
  const onMouseEnter = useCallback(() => {
    isHoveringRef.current = true
    trigger()
  }, [trigger])

  /**
   * Handle mouse leave event
   */
  const onMouseLeave = useCallback(() => {
    isHoveringRef.current = false
    if (cancelOnLeave) {
      cancel()
    }
  }, [cancelOnLeave, cancel])

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      cancel()
    }
  }, [cancel])

  return {
    onMouseEnter,
    onMouseLeave,
    trigger,
    cancel,
  }
}

/**
 * Simplified version for common use case (prefetch on hover, cancel on leave)
 *
 * @example
 * ```tsx
 * const hoverHandlers = useSimpleHoverPrefetch(() => {
 *   prefetchNextPageDebounced(items, page, perPage)
 * })
 *
 * return <button {...hoverHandlers}>Next</button>
 * ```
 */
export function useSimpleHoverPrefetch(
  prefetchFn: () => void | Promise<void>,
  delay: number = 200
): { onMouseEnter: () => void; onMouseLeave: () => void } {
  const { onMouseEnter, onMouseLeave } = useHoverPrefetch(prefetchFn, {
    delay,
    enabled: true,
    cancelOnLeave: true,
  })

  return { onMouseEnter, onMouseLeave }
}
