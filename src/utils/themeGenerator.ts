import type { AppConfig } from '../types/config'

/**
 * Generates CSS variables from config theme
 */
export function generateThemeVariables(config: AppConfig): string {
  const theme = config.ui?.theme || {}
  const colors = theme.colors || {
    primary: '#ef4444',
    secondary: '#10b981',
    accent: '#3b82f6',
    background: '#ffffff',
    text: '#1f2937',
  }

  const fonts = theme.fonts || {
    display: 'Poppins',
    heading: 'Poppins',
    body: 'Inter',
    mono: 'JetBrains Mono',
  }

  const borderRadius = theme.borderRadius || {
    small: '0.5rem',
    medium: '1rem',
    large: '2rem',
    card: '1.5rem',
  }

  return `
    :root {
      /* Colors */
      --color-primary: ${colors.primary};
      --color-secondary: ${colors.secondary};
      --color-accent: ${colors.accent};
      --color-background: ${colors.background};
      --color-text: ${colors.text};

      /* Fonts */
      --font-display: ${fonts.display}, serif;
      --font-heading: ${fonts.heading}, sans-serif;
      --font-body: ${fonts.body}, sans-serif;
      --font-mono: ${fonts.mono}, monospace;

      /* Border Radius */
      --radius-small: ${borderRadius.small};
      --radius-medium: ${borderRadius.medium};
      --radius-large: ${borderRadius.large};
      --radius-card: ${borderRadius.card};
    }
  `
}

/**
 * Applies theme to document
 */
export function applyTheme(config: AppConfig): void {
  const themeCSS = generateThemeVariables(config)

  // Remove existing theme style tag if it exists
  const existingStyle = document.getElementById('dynamic-theme')
  if (existingStyle) {
    existingStyle.remove()
  }

  // Create and inject new style tag
  const styleTag = document.createElement('style')
  styleTag.id = 'dynamic-theme'
  styleTag.textContent = themeCSS
  document.head.appendChild(styleTag)
}

/**
 * Loads Google Fonts dynamically
 */
export function loadGoogleFonts(config: AppConfig): void {
  const fonts = config.ui?.theme?.fonts
  if (!fonts) return

  const uniqueFonts = new Set([
    fonts.display,
    fonts.heading,
    fonts.body,
    fonts.mono,
  ])

  // Remove existing font link if it exists
  const existingLink = document.getElementById('google-fonts')
  if (existingLink) {
    existingLink.remove()
  }

  // Build Google Fonts URL
  const fontFamilies = Array.from(uniqueFonts)
    .filter(font => font !== 'Inter' && font !== 'JetBrains Mono') // Skip default fonts
    .map(font => `family=${font.replace(/ /g, '+')}:wght@400;500;600;700;800;900`)
    .join('&')

  if (fontFamilies) {
    const link = document.createElement('link')
    link.id = 'google-fonts'
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?${fontFamilies}&display=swap`
    document.head.appendChild(link)
  }
}
