/**
 * usePolling Hook
 * React hook for managing background polling with lifecycle
 */

import { useEffect, useCallback } from 'react'
import { pollingService } from '../services/pollingService'

interface UsePollingOptions {
  interval: number // Minutes
  enabled?: boolean // Enable/disable polling
  onUpdate?: () => void
  onError?: (error: Error) => void
}

/**
 * Hook to set up polling for a resource
 * Automatically starts on mount and stops on unmount
 */
export function usePolling(
  name: string,
  callback: () => Promise<void>,
  options: UsePollingOptions
) {
  const { interval, enabled = true, onUpdate, onError } = options

  const startPolling = useCallback(() => {
    if (enabled) {
      pollingService.start(name, callback, {
        interval,
        onUpdate,
        onError,
      })
    }
  }, [name, callback, interval, enabled, onUpdate, onError])

  const stopPolling = useCallback(() => {
    pollingService.stop(name)
  }, [name])

  // Start polling on mount, stop on unmount
  useEffect(() => {
    if (enabled) {
      startPolling()
    }

    return () => {
      stopPolling()
    }
  }, [enabled, startPolling, stopPolling])

  return {
    startPolling,
    stopPolling,
    isActive: pollingService.isActive(name),
  }
}
