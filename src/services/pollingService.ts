/**
 * Polling Service
 * Background data refresh with configurable intervals
 */

type PollingCallback = () => Promise<void>

interface PollingConfig {
  interval: number // Minutes
  onUpdate?: () => void
  onError?: (error: Error) => void
}

class PollingService {
  private timers: Map<string, NodeJS.Timeout> = new Map()

  /**
   * Start polling for a resource
   * @param name - Unique name for this polling instance
   * @param callback - Function to call on each poll
   * @param config - Polling configuration
   */
  start(name: string, callback: PollingCallback, config: PollingConfig): void {
    // Stop existing timer if any
    this.stop(name)

    const intervalMs = config.interval * 60 * 1000

    // Execute immediately on start
    this.executePoll(name, callback, config)

    // Set up interval
    const timer = setInterval(() => {
      this.executePoll(name, callback, config)
    }, intervalMs)

    this.timers.set(name, timer)

    console.log(`Polling started for ${name} (every ${config.interval} minutes)`)
  }

  /**
   * Execute a single poll
   */
  private async executePoll(
    name: string,
    callback: PollingCallback,
    config: PollingConfig
  ): Promise<void> {
    try {
      await callback()

      if (config.onUpdate) {
        config.onUpdate()
      }
    } catch (error) {
      console.error(`Polling error for ${name}:`, error)

      if (config.onError) {
        config.onError(error as Error)
      }
    }
  }

  /**
   * Stop polling for a resource
   * @param name - Polling instance name
   */
  stop(name: string): void {
    const timer = this.timers.get(name)

    if (timer) {
      clearInterval(timer)
      this.timers.delete(name)
      console.log(`Polling stopped for ${name}`)
    }
  }

  /**
   * Stop all polling
   */
  stopAll(): void {
    this.timers.forEach((timer, name) => {
      clearInterval(timer)
      console.log(`Polling stopped for ${name}`)
    })

    this.timers.clear()
  }

  /**
   * Check if polling is active for a resource
   */
  isActive(name: string): boolean {
    return this.timers.has(name)
  }

  /**
   * Get all active polling names
   */
  getActivePolls(): string[] {
    return Array.from(this.timers.keys())
  }
}

// Singleton instance
export const pollingService = new PollingService()

// Named exports for convenience
export const startPolling = (name: string, callback: PollingCallback, config: PollingConfig) =>
  pollingService.start(name, callback, config)

export const stopPolling = (name: string) => pollingService.stop(name)

export const stopAllPolling = () => pollingService.stopAll()
