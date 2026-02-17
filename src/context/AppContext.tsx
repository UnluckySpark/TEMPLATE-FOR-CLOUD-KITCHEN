/**
 * App Context
 * Combines all contexts and provides unified provider
 */

import type { ReactNode } from 'react'
import { ConfigProvider } from './ConfigContext'
import { MenuProvider } from './MenuContext'
import { CartProvider } from './CartContext'
import { ToastProvider } from './ToastContext'
import { useConfig } from './ConfigContext'

interface AppProviderProps {
  children: ReactNode
}

/**
 * Inner provider that uses config to initialize menu
 */
function MenuWithConfigProvider({ children }: { children: ReactNode }) {
  const { config } = useConfig()

  return (
    <MenuProvider
      pollingInterval={config.polling?.menuInterval || 30}
      itemsPerPage={config.ui?.itemsPerPage || 12}
    >
      {children}
    </MenuProvider>
  )
}

/**
 * Root app provider
 * Wraps app with all context providers in correct order
 */
export function AppProvider({ children }: AppProviderProps) {
  return (
    <ConfigProvider>
      <MenuWithConfigProvider>
        <CartProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </CartProvider>
      </MenuWithConfigProvider>
    </ConfigProvider>
  )
}

// Re-export hooks for convenience
export { useConfig } from './ConfigContext'
export { useMenu } from './MenuContext'
export { useCart } from './CartContext'
