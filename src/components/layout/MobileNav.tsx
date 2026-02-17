import { House, ForkKnife, ShoppingCart, Hamburger } from '@phosphor-icons/react'
import { useLocation, Link } from 'react-router-dom'
import { useCart } from '../../context'
import { useConfig } from '../../context'

/**
 * Mobile Bottom Navigation
 * Shows on mobile devices (<768px) with icons for primary navigation
 */
export function MobileNav() {
  const location = useLocation()
  const { cart } = useCart()
  const { config } = useConfig()

  // Get mobile nav configuration
  const mobileNavConfig = config.ui?.mobileNav || {
    position: 'bottom',
    items: ['home', 'menu', 'cart', 'tiffin'],
  }

  // Only show on mobile if position is bottom
  if (mobileNavConfig.position !== 'bottom') {
    return null
  }

  const cartItemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0)

  // Navigation items configuration
  const navItems = [
    {
      id: 'home',
      path: '/',
      icon: House,
      label: 'Home',
    },
    {
      id: 'menu',
      path: '/menu',
      icon: ForkKnife,
      label: 'Menu',
    },
    {
      id: 'cart',
      path: '/cart',
      icon: ShoppingCart,
      label: 'Cart',
      badge: cartItemCount > 0 ? cartItemCount : undefined,
    },
    {
      id: 'tiffin',
      path: '/tiffin',
      icon: Hamburger,
      label: 'Tiffin',
      hidden: !config.tiffin?.enabled,
    },
  ]

  // Filter items based on config
  const visibleItems = navItems.filter(
    (item) => !item.hidden && mobileNavConfig.items.includes(item.id)
  )

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-gray-200 bg-white shadow-lg"
      role="navigation"
      aria-label="Mobile navigation"
    >
      <div className="flex items-center justify-around px-2 py-2 safe-area-inset-bottom">
        {visibleItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path

          return (
            <Link
              key={item.id}
              to={item.path}
              className={`relative flex min-h-[3rem] min-w-[3rem] flex-col items-center justify-center gap-1 rounded-xl px-4 py-2 transition-all active:scale-95 ${
                isActive
                  ? 'bg-coral-50 text-coral-600'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <div className="relative">
                <Icon
                  size={24}
                  weight={isActive ? 'fill' : 'regular'}
                  className="transition-transform"
                />
                {item.badge && (
                  <span className="absolute -right-2 -top-2 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-coral-500 px-1 text-[10px] font-bold text-white shadow-sm">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  isActive ? 'text-coral-600' : 'text-gray-500'
                }`}
              >
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
