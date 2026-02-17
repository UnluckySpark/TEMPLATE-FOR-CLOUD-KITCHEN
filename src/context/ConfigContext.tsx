/**
 * Config Context
 * Manages app configuration from Google Drive
 */

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import { getConfig, getDefaultConfig } from '../services/configService'
import { usePolling } from '../hooks/usePolling'
import type { AppConfig } from '../types/config'

interface ConfigContextValue {
  config: AppConfig
  isLoading: boolean
  error: string | null
  refreshConfig: () => Promise<void>
}

const ConfigContext = createContext<ConfigContextValue | undefined>(undefined)

interface ConfigProviderProps {
  children: ReactNode
}

export function ConfigProvider({ children }: ConfigProviderProps) {
  const [config, setConfig] = useState<AppConfig>(getDefaultConfig())
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  /**
   * Fetch config via API proxy (handles both dev and production)
   */
  const fetchConfig = useCallback(async () => {
    // Always use API endpoint - works in both dev (via Vercel Dev) and production
    const configUrl = '/api/config'

    try {
      setIsLoading(true)
      setError(null)

      const { config: freshConfig, hasChanged } = await getConfig(configUrl)

      setConfig(freshConfig)

      if (hasChanged) {
        console.log('Config loaded (cached by ISR)')
      }

      // Store in sessionStorage
      sessionStorage.setItem('app_config', JSON.stringify(freshConfig))
      sessionStorage.setItem('config_last_fetch', Date.now().toString())
    } catch (err) {
      console.error('Failed to fetch config:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch config')

      // Try to load from sessionStorage as fallback
      const cached = sessionStorage.getItem('app_config')
      if (cached) {
        setConfig(JSON.parse(cached))
        console.log('Loaded config from sessionStorage cache')
      } else {
        // Use default config as last resort
        setConfig(getDefaultConfig())
        console.log('Using default config')
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Refresh config (force fetch)
   */
  const refreshConfig = useCallback(async () => {
    await fetchConfig()
  }, [fetchConfig])

  // Fetch config on mount
  useEffect(() => {
    fetchConfig()
  }, [fetchConfig])

  // Polling disabled - relying on ISR caching from API routes (15 min cache)
  usePolling('config', fetchConfig, {
    interval: config.polling?.configInterval || 15,
    enabled: false, // Disabled: ISR handles caching efficiently
  })

  // Memoize context value to prevent unnecessary re-renders
  const value: ConfigContextValue = useMemo(
    () => ({
      config,
      isLoading,
      error,
      refreshConfig,
    }),
    [config, isLoading, error, refreshConfig]
  )

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>
}

/**
 * Hook to use config context
 */
export function useConfig() {
  const context = useContext(ConfigContext)
  if (!context) {
    throw new Error('useConfig must be used within ConfigProvider')
  }
  return context
}
