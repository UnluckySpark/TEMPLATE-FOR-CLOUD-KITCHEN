import { useEffect } from 'react'
import { useConfig } from '../context'
import { applyTheme, loadGoogleFonts } from '../utils/themeGenerator'

/**
 * Hook to apply dynamic theme from config
 * Automatically updates when config changes
 */
export function useTheme() {
  const { config } = useConfig()

  useEffect(() => {
    if (config) {
      // Apply theme CSS variables
      applyTheme(config)

      // Load Google Fonts
      loadGoogleFonts(config)
    }
  }, [config])

  return {
    colors: config.ui?.theme?.colors,
    fonts: config.ui?.theme?.fonts,
    borderRadius: config.ui?.theme?.borderRadius,
  }
}
